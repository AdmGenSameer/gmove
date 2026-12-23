package safety

import (
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
	"syscall"

	"github.com/AdmGenSameer/gmove/internal/constants"
	"github.com/AdmGenSameer/gmove/internal/logger"
)

var (
	ErrUnsafeSourceDir      = errors.New("source directory is unsafe (e.g. root or home dir)")
	ErrPathOutsideSource    = errors.New("target path is outside configured source directory")
	ErrFileModifiedOnDisk   = errors.New("local file was modified on disk after discovery")
	ErrInvalidDeleteToken   = errors.New("invalid confirmation token (must be exact uppercase 'DELETE')")
	ErrSymlinkEscape        = errors.New("symlink escapes source directory")
	ErrFileNotFound         = errors.New("target file does not exist on disk")
)

// Validator enforces filesystem safety and identity verification.
type Validator struct {
	sourceDir string
}

func NewValidator(sourceDir string) (*Validator, error) {
	cleanSource := filepath.Clean(sourceDir)
	if !filepath.IsAbs(cleanSource) {
		err := fmt.Errorf("source directory must be an absolute path: %s", sourceDir)
		logger.Errorf("safety", "%v", err)
		return nil, err
	}

	// Reject root directory
	if cleanSource == "/" {
		err := fmt.Errorf("%w: root directory '/' is forbidden as source", ErrUnsafeSourceDir)
		logger.Errorf("safety", "%v", err)
		return nil, err
	}

	// Reject user home directory root (e.g. /home/username)
	home, err := os.UserHomeDir()
	if err == nil && cleanSource == filepath.Clean(home) {
		err := fmt.Errorf("%w: user home directory '%s' is forbidden as source", ErrUnsafeSourceDir, home)
		logger.Errorf("safety", "%v", err)
		return nil, err
	}

	logger.Infof("safety", "Safety validator active for source: %s", cleanSource)
	return &Validator{sourceDir: cleanSource}, nil
}

// ValidatePathSafety verifies that targetPath is strictly inside the configured source directory.
func (v *Validator) ValidatePathSafety(targetPath string) (string, error) {
	cleanTarget := filepath.Clean(targetPath)
	if !filepath.IsAbs(cleanTarget) {
		cleanTarget = filepath.Clean(filepath.Join(v.sourceDir, targetPath))
	}

	rel, err := filepath.Rel(v.sourceDir, cleanTarget)
	if err != nil {
		logger.Errorf("safety", "Path calculation failed for %s: %v", cleanTarget, err)
		return "", fmt.Errorf("%w: %v", ErrPathOutsideSource, err)
	}

	if rel == "." || strings.HasPrefix(rel, "..") || strings.HasPrefix(rel, string(filepath.Separator)) {
		logger.Warnf("safety", "Path escape rejected: '%s' is not strictly inside '%s'", cleanTarget, v.sourceDir)
		return "", fmt.Errorf("%w: path '%s' is not strictly within '%s'", ErrPathOutsideSource, cleanTarget, v.sourceDir)
	}

	// Verify symlink target if path is or traverses a symlink
	realTarget, err := filepath.EvalSymlinks(cleanTarget)
	if err == nil {
		realSource := v.sourceDir
		if rs, rsErr := filepath.EvalSymlinks(v.sourceDir); rsErr == nil {
			realSource = rs
		}
		realRel, err := filepath.Rel(realSource, realTarget)
		if err != nil || realRel == "." || strings.HasPrefix(realRel, "..") || strings.HasPrefix(realRel, string(filepath.Separator)) {
			logger.Errorf("safety", "Symlink escape detected: '%s' resolves outside source to '%s'", cleanTarget, realTarget)
			return "", fmt.Errorf("%w: symlink target '%s' escapes source root '%s'", ErrSymlinkEscape, realTarget, realSource)
		}
	}

	return cleanTarget, nil
}

// ValidateFileUnchanged checks that the file on disk still matches the recorded size, mtime, and inode.
func (v *Validator) ValidateFileUnchanged(targetPath string, expectedSize int64, expectedMtime int64, expectedInode uint64, expectedDev uint64) error {
	fi, err := os.Stat(targetPath)
	if err != nil {
		if os.IsNotExist(err) {
			logger.Errorf("safety", "Target file vanished before deletion: %s", targetPath)
			return fmt.Errorf("%w: %s", ErrFileNotFound, targetPath)
		}
		logger.Errorf("safety", "Failed to stat file %s: %v", targetPath, err)
		return fmt.Errorf("failed to stat file %s: %w", targetPath, err)
	}

	// 1. Check size
	if fi.Size() != expectedSize {
		logger.Errorf("safety", "File size drifted on disk: %s (expected %d, got %d)", targetPath, expectedSize, fi.Size())
		return fmt.Errorf("%w: size changed from %d to %d bytes for %s", ErrFileModifiedOnDisk, expectedSize, fi.Size(), targetPath)
	}

	// 2. Check mtime
	if fi.ModTime().Unix() != expectedMtime {
		logger.Errorf("safety", "File mtime drifted on disk: %s (expected %d, got %d)", targetPath, expectedMtime, fi.ModTime().Unix())
		return fmt.Errorf("%w: mtime changed from %d to %d for %s", ErrFileModifiedOnDisk, expectedMtime, fi.ModTime().Unix(), targetPath)
	}

	// 3. Check inode / dev ID (on Linux and Unix systems)
	if stat, ok := fi.Sys().(*syscall.Stat_t); ok {
		if expectedInode > 0 && uint64(stat.Ino) != expectedInode {
			logger.Errorf("safety", "File inode changed: %s (expected %d, got %d)", targetPath, expectedInode, stat.Ino)
			return fmt.Errorf("%w: inode changed from %d to %d for %s", ErrFileModifiedOnDisk, expectedInode, stat.Ino, targetPath)
		}
		if expectedDev > 0 && uint64(stat.Dev) != expectedDev {
			logger.Errorf("safety", "File device ID changed: %s (expected %d, got %d)", targetPath, expectedDev, stat.Dev)
			return fmt.Errorf("%w: device ID changed from %d to %d for %s", ErrFileModifiedOnDisk, expectedDev, stat.Dev, targetPath)
		}
	}

	return nil
}

// ValidateDirectoryUnchanged checks that a media directory bundle still matches
// its recorded identity (inode, device), cumulative media/sidecar size, and latest file mtime.
func (v *Validator) ValidateDirectoryUnchanged(targetPath string, expectedSize int64, expectedLatestMtime int64, expectedInode uint64, expectedDev uint64) error {
	fi, err := os.Stat(targetPath)
	if err != nil {
		if os.IsNotExist(err) {
			logger.Errorf("safety", "Target directory vanished before deletion: %s", targetPath)
			return fmt.Errorf("%w: %s", ErrFileNotFound, targetPath)
		}
		logger.Errorf("safety", "Failed to stat directory %s: %v", targetPath, err)
		return fmt.Errorf("failed to stat directory %s: %w", targetPath, err)
	}

	if !fi.IsDir() {
		logger.Errorf("safety", "Expected directory bundle but found non-directory: %s", targetPath)
		return fmt.Errorf("%w: expected directory at %s", ErrFileModifiedOnDisk, targetPath)
	}

	if stat, ok := fi.Sys().(*syscall.Stat_t); ok {
		if expectedInode > 0 && uint64(stat.Ino) != expectedInode {
			logger.Errorf("safety", "Directory inode changed: %s (expected %d, got %d)", targetPath, expectedInode, stat.Ino)
			return fmt.Errorf("%w: directory inode changed from %d to %d for %s", ErrFileModifiedOnDisk, expectedInode, stat.Ino, targetPath)
		}
		if expectedDev > 0 && uint64(stat.Dev) != expectedDev {
			logger.Errorf("safety", "Directory device ID changed: %s (expected %d, got %d)", targetPath, expectedDev, stat.Dev)
			return fmt.Errorf("%w: directory device ID changed from %d to %d for %s", ErrFileModifiedOnDisk, expectedDev, stat.Dev, targetPath)
		}
	}

	var totalSize int64
	var latestMtime int64

	walkErr := filepath.WalkDir(targetPath, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			if strings.HasPrefix(d.Name(), ".") && path != targetPath {
				return filepath.SkipDir
			}
			return nil
		}
		if strings.HasPrefix(d.Name(), ".") {
			return nil
		}

		ext := strings.ToLower(filepath.Ext(d.Name()))
		if constants.IncompleteExtensions[ext] {
			return nil
		}
		if !constants.MediaExtensions[ext] && !constants.SidecarExtensions[ext] {
			return nil
		}

		// Ensure no contained symlink escapes the source root
		if d.Type()&os.ModeSymlink != 0 {
			if _, err := v.ValidatePathSafety(path); err != nil {
				return err
			}
		}

		info, err := d.Info()
		if err != nil {
			return err
		}
		totalSize += info.Size()
		if info.ModTime().Unix() > latestMtime {
			latestMtime = info.ModTime().Unix()
		}
		return nil
	})
	if walkErr != nil {
		return fmt.Errorf("failed to verify directory bundle %s: %w", targetPath, walkErr)
	}

	if totalSize != expectedSize {
		logger.Errorf("safety", "Directory bundle size drifted on disk: %s (expected %d, got %d)", targetPath, expectedSize, totalSize)
		return fmt.Errorf("%w: directory size changed from %d to %d bytes for %s", ErrFileModifiedOnDisk, expectedSize, totalSize, targetPath)
	}

	if expectedLatestMtime > 0 && latestMtime != expectedLatestMtime {
		logger.Errorf("safety", "Directory bundle mtime drifted on disk: %s (expected %d, got %d)", targetPath, expectedLatestMtime, latestMtime)
		return fmt.Errorf("%w: directory latest mtime changed from %d to %d for %s", ErrFileModifiedOnDisk, expectedLatestMtime, latestMtime, targetPath)
	}

	return nil
}

// ValidateConfirmationToken checks for exact token "DELETE".
func (v *Validator) ValidateConfirmationToken(token string) error {
	trimmed := strings.TrimSpace(token)
	if trimmed != constants.RequiredDeleteToken {
		logger.Warnf("safety", "Rejected deletion confirmation token: %q", token)
		return fmt.Errorf("%w: received '%s'", ErrInvalidDeleteToken, trimmed)
	}
	logger.Infof("safety", "Accepted explicit confirmation token 'DELETE'")
	return nil
}

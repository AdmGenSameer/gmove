package dedup

import (
	"context"
	"path/filepath"
	"strings"

	"github.com/AdmGenSameer/gmove/internal/rclone"
	"github.com/AdmGenSameer/gmove/internal/scanner"
)

// Status classifies how a local media item compares against existing remote files.
type Status string

const (
	StatusNew                Status = "NEW"
	StatusExactMatch         Status = "EXACT_MATCH"
	StatusSizeConflict       Status = "SIZE_CONFLICT"
	StatusDuplicateOtherPath Status = "DUPLICATE_OTHER_PATH"
)

// MinDuplicateSizeBytes avoids flagging tiny sidecars (RARBG.txt, .srt, .nfo)
// as duplicates when matching by file size across different remote paths.
const MinDuplicateSizeBytes int64 = 100 * 1024 * 1024 // 100 MiB

// CheckResult reports the remote comparison result for one local MediaItem.
type CheckResult struct {
	RelativePath string `json:"relative_path"`
	Status       Status `json:"status"`
	MatchedPath  string `json:"matched_path,omitempty"`
	RemoteSize   int64  `json:"remote_size,omitempty"`
	LocalSize    int64  `json:"local_size"`
	Message      string `json:"message,omitempty"`
}

// Checker compares local media items against Google Drive contents before upload.
type Checker struct {
	rcloneClient rclone.RcloneClient
}

func NewChecker(client rclone.RcloneClient) *Checker {
	return &Checker{rcloneClient: client}
}

// primaryFile returns the largest contained media file for a MediaItem.
func primaryFile(item *scanner.MediaItem) (relPath string, size int64) {
	if !item.IsDirectory {
		return filepath.ToSlash(item.RelativePath), item.SizeBytes
	}
	var best *scanner.FileDetail
	for _, f := range item.Files {
		if f.IsMedia && (best == nil || f.SizeBytes > best.SizeBytes) {
			best = f
		}
	}
	if best != nil {
		return filepath.ToSlash(best.RelativePath), best.SizeBytes
	}
	return filepath.ToSlash(item.RelativePath), item.SizeBytes
}

// Analyze inspects remoteDest and classifies each selected item.
func (c *Checker) Analyze(ctx context.Context, remoteDest string, items []*scanner.MediaItem) ([]CheckResult, error) {
	remoteFiles, err := c.rcloneClient.ListJSON(ctx, remoteDest)
	if err != nil {
		return nil, err
	}

	byPath := make(map[string]*rclone.RemoteFileItem, len(remoteFiles))
	bySize := make(map[int64][]*rclone.RemoteFileItem)

	for _, rf := range remoteFiles {
		norm := strings.TrimPrefix(filepath.ToSlash(rf.Path), "/")
		byPath[norm] = rf
		if rf.Size >= MinDuplicateSizeBytes {
			bySize[rf.Size] = append(bySize[rf.Size], rf)
		}
	}

	results := make([]CheckResult, 0, len(items))
	for _, item := range items {
		pRel, pSize := primaryFile(item)
		pRel = strings.TrimPrefix(pRel, "/")

		// 1. Exact same relative path exists on remote
		if rf, ok := byPath[pRel]; ok {
			if rf.Size == pSize {
				results = append(results, CheckResult{
					RelativePath: item.RelativePath,
					Status:       StatusExactMatch,
					MatchedPath:  rf.Path,
					RemoteSize:   rf.Size,
					LocalSize:    pSize,
					Message:      "Already on remote at exact path & size (copy will skip, check will verify)",
				})
			} else {
				results = append(results, CheckResult{
					RelativePath: item.RelativePath,
					Status:       StatusSizeConflict,
					MatchedPath:  rf.Path,
					RemoteSize:   rf.Size,
					LocalSize:    pSize,
					Message:      "Same path exists on remote with different size (upload will overwrite)",
				})
			}
			continue
		}

		// 2. Different path, but exact same primary media file size on remote
		if pSize >= MinDuplicateSizeBytes {
			if matches := bySize[pSize]; len(matches) > 0 {
				results = append(results, CheckResult{
					RelativePath: item.RelativePath,
					Status:       StatusDuplicateOtherPath,
					MatchedPath:  matches[0].Path,
					RemoteSize:   matches[0].Size,
					LocalSize:    pSize,
					Message:      "Identical file size already exists on remote at another path",
				})
				continue
			}
		}

		// 3. Brand new item
		results = append(results, CheckResult{
			RelativePath: item.RelativePath,
			Status:       StatusNew,
			LocalSize:    pSize,
		})
	}

	return results, nil
}

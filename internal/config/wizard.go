package config

import (
	"bufio"
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"

	"github.com/AdmGenSameer/gmove/internal/constants"
	"github.com/charmbracelet/huh"
)

func detectRcloneRemotes() []string {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	cmd := exec.CommandContext(ctx, "rclone", "listremotes")
	out, err := cmd.Output()
	if err != nil {
		return nil
	}

	var remotes []string
	sc := bufio.NewScanner(strings.NewReader(string(out)))
	for sc.Scan() {
		name := strings.TrimSpace(sc.Text())
		if name != "" {
			remotes = append(remotes, strings.TrimSuffix(name, ":"))
		}
	}
	return remotes
}

func expandHome(p string) string {
	p = strings.TrimSpace(p)
	if strings.HasPrefix(p, "~/") || p == "~" {
		if home, err := os.UserHomeDir(); err == nil {
			return filepath.Join(home, p[1:])
		}
	}
	return p
}

// RunWizard prompts the user interactively for source dir, remote name, and remote path.
// It auto-detects configured rclone remotes when available.
func RunWizard(configPath string) (*Config, error) {
	if configPath == "" {
		configPath = constants.DefaultConfigPath()
	}

	cfg := DefaultConfig()
	remotes := detectRcloneRemotes()

	var sourceDir string
	var remoteName string
	var remotePath string

	sourceInput := huh.NewInput().
		Title("Local Media Directory").
		Description("Path to your local movies/shows folder on this machine (supports ~)").
		Placeholder("/mnt/media/Movies").
		Value(&sourceDir).
		Validate(func(str string) error {
			s := expandHome(str)
			if s == "" {
				return fmt.Errorf("source directory cannot be empty")
			}
			if !filepath.IsAbs(s) {
				return fmt.Errorf("path must be absolute (e.g. /mnt/media/Movies or ~/Videos)")
			}
			return nil
		})

	pathInput := huh.NewInput().
		Title("Remote Destination Folder").
		Description("Folder path inside your rclone remote (e.g. 'Movies' or 'Media/Movies')").
		Placeholder("Movies").
		Value(&remotePath)

	var fields []huh.Field
	if len(remotes) > 0 {
		opts := make([]huh.Option[string], 0, len(remotes))
		for _, r := range remotes {
			opts = append(opts, huh.NewOption(r+":", r))
		}
		remoteName = remotes[0]
		remoteSelect := huh.NewSelect[string]().
			Title("Select rclone Remote").
			Description("Detected from your local rclone configuration").
			Options(opts...).
			Value(&remoteName)
		fields = []huh.Field{sourceInput, remoteSelect, pathInput}
	} else {
		fmt.Println("Tip: No configured rclone remotes detected yet.")
		fmt.Println("     Run 'rclone config' anytime to connect Google Drive, S3, B2, OneDrive, Dropbox, etc.")
		fmt.Println()
		remoteInput := huh.NewInput().
			Title("rclone Remote Name").
			Description("Name of your rclone remote (run 'rclone config' if you haven't created one yet)").
			Placeholder("gdrive").
			Value(&remoteName).
			Validate(func(str string) error {
				if strings.TrimSpace(str) == "" {
					return fmt.Errorf("remote name cannot be empty")
				}
				return nil
			})
		fields = []huh.Field{sourceInput, remoteInput, pathInput}
	}

	form := huh.NewForm(huh.NewGroup(fields...))
	if err := form.Run(); err != nil {
		return nil, fmt.Errorf("wizard cancelled: %w", err)
	}

	cfg.Source = expandHome(sourceDir)
	cfg.Remote = strings.TrimSuffix(strings.TrimSpace(remoteName), ":")
	cfg.RemotePath = strings.TrimPrefix(strings.TrimSpace(remotePath), "/")

	if _, err := os.Stat(cfg.Source); os.IsNotExist(err) {
		_ = os.MkdirAll(cfg.Source, 0755)
	}

	if err := cfg.Save(configPath); err != nil {
		return nil, fmt.Errorf("failed to save configuration: %w", err)
	}

	return cfg, nil
}

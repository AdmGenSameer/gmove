# GMOVE

**Move your movies and TV shows to Google Drive safely — without risking lost files, accidental deletes, or duplicate uploads.**

GMOVE is a terminal app built for people running home media servers (Plex, Jellyfin, Emby) or managing large video folders on Linux and macOS. It gives you a clean, visual checklist to pick what to offload, checks Google Drive first for duplicates, uploads with `rclone`, verifies every file matches before touching your hard drive, and lets you safely detach long uploads to the background even if you close your terminal or lose SSH.

![License](https://img.shields.io/badge/license-MIT-blue)
![Go](https://img.shields.io/badge/Go-1.27+-00ADD8?logo=go&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Platform](https://img.shields.io/badge/platform-Linux%20%7C%20macOS-lightgrey)

---

## Why GMOVE?

Moving huge media files with raw commands is stressful. One typo can delete the wrong folder, overwrite a file, or leave you wondering if an upload actually finished.

GMOVE fixes that with a strict **4-stage safety pipeline**:

```text
1. SELECT  ──►  2. PLAN & DUPLICATE CHECK  ──►  3. COPY & VERIFY  ──►  4. EXPLICIT CLEANUP
```

- **Nothing is deleted automatically.** GMOVE only removes local originals after:
  1. `rclone copy` completes,
  2. `rclone check` confirms the remote copy matches,
  3. every file passes size, mtime, inode, and path-safety checks, **and**
  4. you manually type exact uppercase `DELETE`.
- **Smart duplicate detection.** Before uploading a single byte, GMOVE checks your remote folder and flags:
  - `NEW` — not on Drive yet, safe to upload.
  - `EXISTS` — same path and exact size already on Drive (skips re-uploading and verifies).
  - `CONFLICT` — same path exists with a different size (warns before overwriting).
  - `DUPLICATE` — same exact media file size (≥ 100 MiB) already exists under a *different* folder or filename, showing the matching remote path.
- **Unlimited custom media libraries.** Manage Movies, TV Shows, Anime, Documentaries, or any other library right inside the TUI (press `l`). Libraries are saved to `config.toml` and also work via `--profile <name>`.
- **Survives SSH disconnects.** Press `d` during an upload to detach it into an independent background worker (`setsid`), close your laptop, and check progress later with `gmove status`.
- **Full history in SQLite.** Every operation, verified item, error, and log line is saved locally in `~/.local/share/gmove/gmove.db`.
- **Premium responsive Ink TUI.** Built with React + Ink, adapts live to any terminal resize, and includes a safe `--demo` mode to explore without touching real files.

---

## Tech Stack

- **Interactive TUI (default):** [Bubble Tea](https://github.com/charmbracelet/bubbletea) + [Lip Gloss](https://github.com/charmbracelet/lipgloss) (flicker-free single Go binary, Obsidian & Champagne theme)
- **Setup Wizard:** [Huh](https://github.com/charmbracelet/huh) with automatic `rclone listremotes` detection
- **Core Backend & CLI:** Go 1.27+
- **Cloud Transfer & Verification:** [rclone](https://rclone.org/) subprocess wrapper (works with Google Drive, S3, B2, R2, OneDrive, Dropbox, SFTP, WebDAV, etc.)
- **Local State & Audit Logs:** SQLite (`modernc.org/sqlite`, pure Go — no CGO required)
- **CI/CD & Releases:** GitHub Actions (auto-versioning, changelog generation, 4-platform builds)

---

## Prerequisites

| Requirement | Why it's needed |
| --- | --- |
| **[rclone](https://rclone.org/downloads/)** | Handles the actual upload and checksum verification to any cloud remote. |
| **Go 1.27+** *(only if building from source)* | Compiles the single `gmove` binary. |

> **First time using `rclone`?** Install it and run `rclone config` once to connect any cloud storage provider. `gmove` will automatically detect your configured remotes during first-time setup.

---

## Quick Install

### Option 1: One-Line Installer (Recommended)

```bash
curl -fsSL https://raw.githubusercontent.com/AdmGenSameer/gmove/main/install.sh | bash
```

Need Go installed too? Add `--install-go`:

```bash
curl -fsSL https://raw.githubusercontent.com/AdmGenSameer/gmove/main/install.sh | bash -s -- --install-go
```

### Option 2: Build from Source

```bash
git clone https://github.com/AdmGenSameer/gmove.git
cd gmove
make install
```

This compiles the Go binary, builds the React/Ink TUI, and installs:
- Binary: `~/.local/bin/gmove`
- Ink TUI: `~/.local/share/gmove/tui/`

---

## First-Time Setup (No Technical Knowledge Required)

1. Run `gmove` in your terminal.
2. If you don't have a config yet, a guided setup wizard asks for:
   - Your local media folder (where your movies/shows live)
   - Your `rclone` remote name (for example, `gdrive`)
   - The destination folder on Drive (for example, `Movies`)
3. Pick movies with **`Space`**, press **`Enter`** to review the transfer plan and duplicate check, then press **`y`** to start uploading.
4. Once verification passes, GMOVE shows how much disk space you can free. Type **`DELETE`** to remove the verified local originals, or press **`Esc`** to keep everything.

### Try It Safely First (Demo Mode)

Want to see how the interface feels without connecting Google Drive or touching any files?

```bash
cd tui && npm run demo
```

---

## Keyboard Shortcuts

### Library Selection Screen

| Key | Action |
| --- | --- |
| `↑` / `↓` (or `k` / `j`) | Move up and down the list |
| `Space` | Check or uncheck the highlighted movie/folder |
| `a` | Select all visible items |
| `n` | Deselect all items |
| `/` | Search/filter by title |
| `s` | Cycle sort order (Name → Size → Date) |
| `l` | Open **Media Libraries** manager (switch, add, or delete custom libraries) |
| `v` | View live progress & logs for a background upload, or resume an interrupted one |
| `x` | Stop an active background upload |
| `r` | Rescan the local folder |
| `Enter` | Open the **Plan Review** & run the remote duplicate check |
| `q` | Quit |

### Libraries Manager (`l`)

| Key | Action |
| --- | --- |
| `↑` / `↓` | Move between libraries |
| `Enter` | Switch to selected library and rescan |
| `a` / `+` | Add a new custom library (Name, Source Path, Remote, Remote Path) |
| `d` / `x` | Delete a custom library (`default` is protected) |
| `Esc` | Return to Selection screen |

### During Transfer

| Key | Action |
| --- | --- |
| `d` | Detach transfer to a background worker (run `gmove` and press `v` anytime to return) |
| `Esc` | Go back to library browser (keeps background upload running) |
| `x` | Stop a watched background upload |
| `q` | Cancel transfer safely (no local files are deleted) |

---

## CLI Commands

GMOVE also includes non-interactive commands for checking status, resuming, and maintenance:

| Command | Description |
| --- | --- |
| `gmove` | Launch the interactive React/Ink TUI |
| `gmove scan` | Scan your local library and print available items |
| `gmove status` | Show local vs remote status and any active background migration |
| `gmove history [id]` | List past migrations or inspect a specific operation |
| `gmove resume [id] [-d]` | Resume a migration (`-d` / `--detach` runs in the background) |
| `gmove stop [id]` | Gracefully stop an active background migration |
| `gmove retry [id]` | Retry failed files from an operation |
| `gmove verify [id]` | Re-verify transferred files against Google Drive |
| `gmove logs` | Inspect audit logs and error history stored in SQLite |
| `gmove config [show\|check]` | View config or verify `rclone` connectivity |
| `gmove update` | Check GitHub and upgrade to the latest release (`--check` to check only) |
| `gmove uninstall` | Remove GMOVE (optionally purge config, DB, and logs) |
| `gmove version` | Print the installed version |

### Useful Flags

```bash
gmove --profile shows              # Launch using a saved custom library
gmove --source /path/to/movies     # Override local source directory
gmove --remote gdrive              # Override rclone remote name
gmove --destination Media/4K       # Override remote destination folder
gmove --config /path/config.toml   # Use a custom config file
gmove --dry-run                    # Simulate without transferring or deleting
```

---

## Configuration

Your config lives at `~/.config/gmove/config.toml`. See [config.example.toml](config.example.toml) for a full template:

```toml
source = "/mnt/nextcloud-hdd/movies"
remote = "gdrive"
remote_path = "Movies"

database = "~/.local/share/gmove/gmove.db"
log_file = "~/.local/state/gmove/gmove.log"
minimum_free_space_warning_gb = 100

# Rclone tuning
transfers = 4
checkers = 8
retries = 3
low_level_retries = 10
drive_chunk_size = "64M"
delete_after_verify = false

ignore_dirs = ["Cloudbackup", "Music", "incomplete", "prowlarr", "sonarr", "radarr"]

[profiles.shows]
source = "/mnt/nextcloud-hdd/downloads/torrents/shows"
remote = "gdrive"
remote_path = "Shows"
```

> **Using mergerfs (union mount)?** Always point `source` at the **underlying physical local disk** (e.g., `/mnt/nextcloud-hdd/movies`), not the merged mount point. That way GMOVE only scans and cleans up local files while Plex/Jellyfin keep streaming seamlessly.

---

## Updating

To upgrade whenever a new release is published on GitHub:

```bash
gmove update
```

Check without installing:

```bash
gmove update --check
```

---

## Architecture

GMOVE splits the terminal UI from the Go backend using newline-delimited JSON (NDJSON) over `stdin`/`stdout` — no open network ports, works smoothly over SSH:

```text
┌───────────────────────────┐    NDJSON (stdin/stdout)    ┌──────────────────────────┐
│  React + Ink TUI (tui/)   │ ◄─────────────────────────► │  gmove Go Core           │
│  Selection • Libraries    │   scan, check_remote,       │  bridge • scanner • dedup│
│  Plan • Transfer • Cleanup│   prepare, start, detach    │  transfer • verifier     │
└───────────────────────────┘                             │  safety • deleter • db   │
                                                          └────────────┬─────────────┘
                                                                       ▼
                                                            rclone subprocess + SQLite
```

### Directory Structure

```text
├── cmd/gmove/          # CLI entry point & Ink TUI launcher
├── internal/
│   ├── bridge/         # NDJSON IPC server between Go and Ink TUI
│   ├── config/         # TOML loader, validator, profiles & setup wizard
│   ├── constants/      # Version, statuses, file extensions, default paths
│   ├── daemon/         # Detached background worker (setsid, SIGHUP-safe)
│   ├── database/       # SQLite persistence (operations, items, events)
│   ├── dedup/          # Pre-upload remote duplicate & conflict analyzer
│   ├── deletion/       # Safe file & directory-bundle deletion engine
│   ├── lifecycle/      # GitHub release updater & uninstaller
│   ├── logger/         # Structured SQLite audit logging
│   ├── rclone/         # rclone subprocess wrapper & JSON stats parser
│   ├── safety/         # Path containment, symlink, size/mtime/inode guards
│   ├── scanner/        # Media & directory-bundle discovery
│   ├── transfer/       # Transfer orchestration & event streaming
│   ├── utils/          # Disk space & formatting helpers
│   └── verification/   # rclone check verification
├── tui/                # React + Ink terminal UI (TypeScript)
│   └── src/
│       ├── components/ # HeaderRail, StorageBar, ProgressBar, KeyHints
│       ├── hooks/      # useBridge (IPC + demo mode), useTerminalSize
│       ├── utils/      # Formatters & log tone classifiers
│       └── views/      # Selection, Libraries, Plan, Transfer, DeleteConfirm, Finished
├── tests/              # Go unit & regression test suite
├── .github/workflows/  # Automated test, versioning, build & release pipeline
├── install.sh          # One-line installer script
└── Makefile            # Build, test, install & uninstall targets
```

---

## Development & Testing

```bash
# Run all Go tests
go test ./tests/... -count=1

# Build Go binary + Ink TUI
make build

# Run Ink TUI in demo mode
cd tui && npm run demo

# Run Ink TUI against your real config
cd tui && npm start
```

### Automated GitHub Releases

Every push to `main` (ignoring `*.md` changes and commits containing `[skip release]` or `[skip ci]`) runs [.github/workflows/release.yml](.github/workflows/release.yml):

1. Runs `go test ./tests/...` and compiles the Ink TUI (`npm ci && npm run build`).
2. Computes the next semantic version from commit messages (`BREAKING CHANGE` / `feat!:` → major, `feat:` → minor, else patch).
3. Generates **What's New** release notes grouped into Features, Bug Fixes, and Other Changes.
4. Updates `internal/constants/constants.go`, commits with `[skip release]`, and tags `vX.Y.Z`.
5. Builds and attaches `gmove-<os>-<arch>.tar.gz` (with the compiled Ink TUI bundled) for `linux/amd64`, `linux/arm64`, `darwin/amd64`, and `darwin/arm64`.

---

## Troubleshooting

### `rclone.conf: permission denied`
GMOVE is running as a user that can't read your `rclone` config file.
- Fix ownership/permissions on the file (`chmod 600 ~/.config/rclone/rclone.conf` and verify owner), **or**
- Run `gmove` as the same user who created the `rclone` config.

### `Node.js (node) is required for the GMOVE Ink TUI`
Install Node.js 18+ from [nodejs.org](https://nodejs.org/) or your system package manager (`sudo apt install nodejs` / `brew install node`).

### `GMOVE Ink TUI entrypoint not found`
Rebuild the TUI and install both parts:
```bash
make install
```

### `gmove` warns `DUPLICATE` on a movie
A file with the exact same byte size (≥ 100 MiB) already exists on Google Drive under a different folder or filename. Review the matched path shown under the item before pressing `y` — press `n` or `Esc` to go back and uncheck it so you don't upload a duplicate.

### Where are my logs stored?
Audit logs are stored in SQLite at `~/.local/share/gmove/gmove.db`. View them anytime with:
```bash
gmove logs
```

---

## Contributing

Contributions, bug reports, and feature ideas are welcome!

1. Fork the repository and create a branch (`git checkout -b fix/my-fix`).
2. Use conventional commit prefixes (`feat:`, `fix:`, `chore:`) so automatic release notes stay clean.
3. Run `go test ./tests/... -count=1` and `cd tui && npm run build` before opening a PR.

---

## License

MIT — see [LICENSE](LICENSE) for details.

#!/usr/bin/env bash
# ==============================================================================
# GMOVE Installer
# Safe Cloud Media Migration Manager (Single Binary)
# https://github.com/AdmGenSameer/gmove
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/AdmGenSameer/gmove/main/install.sh | bash
#   curl -fsSL https://raw.githubusercontent.com/AdmGenSameer/gmove/main/install.sh | bash -s -- --force-build
# ==============================================================================

set -euo pipefail

REPO="AdmGenSameer/gmove"
APP_NAME="gmove"

# Setup terminal colors if interactive
if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
    BOLD="\033[1m"
    GREEN="\033[32m"
    CYAN="\033[36m"
    YELLOW="\033[33m"
    RED="\033[31m"
    RESET="\033[0m"
else
    BOLD=""
    GREEN=""
    CYAN=""
    YELLOW=""
    RED=""
    RESET=""
fi

log_info()    { printf "${CYAN}==>${RESET} ${BOLD}%s${RESET}\n" "$1"; }
log_success() { printf "${GREEN}✓${RESET} %s\n" "$1"; }
log_warn()    { printf "${YELLOW}!${RESET} %s\n" "$1"; }
log_error()   { printf "${RED}✗${RESET} %s\n" "$1" >&2; }

printf "\n"
printf "${BOLD}${CYAN}╭────────────────────────────────────────────────────────────╮${RESET}\n"
printf "${BOLD}${CYAN}│                         GMOVE                              │${RESET}\n"
printf "${BOLD}${CYAN}│            Safe Cloud Media Migration Manager              │${RESET}\n"
printf "${BOLD}${CYAN}╰────────────────────────────────────────────────────────────╯${RESET}\n"
printf "\n"

INSTALL_GO_REQUESTED="${INSTALL_GO:-0}"
FORCE_BUILD="${FORCE_BUILD:-0}"
GO_ONLY=false

for arg in "$@"; do
    case "$arg" in
        --install-go)  INSTALL_GO_REQUESTED=1 ;;
        --go-only)     GO_ONLY=true; INSTALL_GO_REQUESTED=1 ;;
        --force-build) FORCE_BUILD=1 ;;
        --help|-h)
            printf "GMOVE Installer\n\nUsage: install.sh [options]\n\n"
            printf "Options:\n"
            printf "  --install-go    Install official Go toolchain\n"
            printf "  --go-only       Install Go toolchain only and exit\n"
            printf "  --force-build   Build from source even if pre-built binary is found\n"
            printf "  --help, -h      Show this help message\n\n"
            exit 0
            ;;
    esac
done

# 1. Detect OS
OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
case "$OS" in
    linux)  TARGET_OS="linux" ;;
    darwin) TARGET_OS="darwin" ;;
    *)
        log_error "Unsupported Operating System: $OS. GMOVE supports Linux and macOS."
        exit 1
        ;;
esac

# 2. Detect Architecture
ARCH="$(uname -m)"
case "$ARCH" in
    x86_64|amd64)   TARGET_ARCH="amd64" ;;
    aarch64|arm64)  TARGET_ARCH="arm64" ;;
    armv7l|armv6l)  TARGET_ARCH="arm" ;;
    *)
        log_error "Unsupported architecture: $ARCH"
        exit 1
        ;;
esac

log_info "Detected environment: ${TARGET_OS}/${TARGET_ARCH}"

# 3. Determine installation destination
if [ -n "${GMOVE_INSTALL_DIR:-}" ]; then
    INSTALL_DIR="$GMOVE_INSTALL_DIR"
elif [ "$EUID" -eq 0 ] || [ -w "/usr/local/bin" ]; then
    INSTALL_DIR="/usr/local/bin"
else
    INSTALL_DIR="$HOME/.local/bin"
fi

mkdir -p "$INSTALL_DIR"
log_info "Installation destination: ${INSTALL_DIR}"

TMP_DIR="$(mktemp -d)"
cleanup() { rm -rf "$TMP_DIR"; }
trap cleanup EXIT

# Helper: Install official Go toolchain directly from go.dev (only needed for source build)
install_go() {
    log_info "Downloading and installing official Go toolchain..."
    GO_VERSION=$(curl -fsSL "https://go.dev/VERSION?m=text" 2>/dev/null | head -n 1 || echo "go1.23.4")
    if [[ ! "$GO_VERSION" =~ ^go[0-9] ]]; then
        GO_VERSION="go1.23.4"
    fi

    if [ "$EUID" -eq 0 ]; then
        GO_PARENT_DIR="/usr/local"
    else
        GO_PARENT_DIR="$HOME/.local"
    fi
    GO_ROOT="${GO_PARENT_DIR}/go"

    GO_TAR="$TMP_DIR/go.tar.gz"
    GO_URL="https://go.dev/dl/${GO_VERSION}.${TARGET_OS}-${TARGET_ARCH}.tar.gz"

    log_info "Fetching ${GO_VERSION} (${TARGET_OS}-${TARGET_ARCH})..."
    if ! curl -fsSL "$GO_URL" -o "$GO_TAR"; then
        log_error "Failed to download Go from ${GO_URL}"
        return 1
    fi

    rm -rf "$GO_ROOT"
    mkdir -p "$GO_PARENT_DIR"
    tar -xzf "$GO_TAR" -C "$GO_PARENT_DIR"
    export GOROOT="$GO_ROOT"
    export PATH="${GO_ROOT}/bin:$PATH"
    ln -sf "${GO_ROOT}/bin/go" "$INSTALL_DIR/go" 2>/dev/null || true

    GO_INSTALLED_BY_SCRIPT=true
    log_success "Go installed successfully: $(${GO_ROOT}/bin/go version)"
    return 0
}

if [ "$INSTALL_GO_REQUESTED" = "1" ]; then
    if ! command -v go >/dev/null 2>&1; then
        install_go
    else
        log_info "Go is already available: $(go version)"
    fi
    if [ "$GO_ONLY" = true ]; then
        log_success "Go toolchain installation completed."
        exit 0
    fi
fi

# 4. Download pre-built release binary or build from source
INSTALLED=false

if [ "$FORCE_BUILD" != "1" ]; then
    RELEASE_URL="https://github.com/${REPO}/releases/latest/download/${APP_NAME}-${TARGET_OS}-${TARGET_ARCH}.tar.gz"
    log_info "Checking for pre-built release binary..."

    HTTP_STATUS=$(curl -sL -w "%{http_code}" -o "$TMP_DIR/gmove.tar.gz" "$RELEASE_URL" || true)

    if [ "$HTTP_STATUS" = "200" ] && [ -s "$TMP_DIR/gmove.tar.gz" ]; then
        CHECKSUM_URL="https://github.com/${REPO}/releases/latest/download/checksums.txt"
        CS_STATUS=$(curl -sL -w "%{http_code}" -o "$TMP_DIR/checksums.txt" "$CHECKSUM_URL" || true)
        if [ "$CS_STATUS" = "200" ] && [ -s "$TMP_DIR/checksums.txt" ]; then
            EXPECTED_HASH=$(awk -v f="${APP_NAME}-${TARGET_OS}-${TARGET_ARCH}.tar.gz" '$2 ~ f"$" {print $1; exit}' "$TMP_DIR/checksums.txt")
            if [ -n "$EXPECTED_HASH" ]; then
                if command -v sha256sum >/dev/null 2>&1; then
                    ACTUAL_HASH=$(sha256sum "$TMP_DIR/gmove.tar.gz" | awk '{print $1}')
                elif command -v shasum >/dev/null 2>&1; then
                    ACTUAL_HASH=$(shasum -a 256 "$TMP_DIR/gmove.tar.gz" | awk '{print $1}')
                else
                    log_error "No sha256sum or shasum found to verify release checksum."
                    exit 1
                fi
                if [ "$ACTUAL_HASH" != "$EXPECTED_HASH" ]; then
                    log_error "Checksum mismatch! Expected ${EXPECTED_HASH}, got ${ACTUAL_HASH}. Aborting install."
                    exit 1
                fi
                log_success "Verified SHA-256 checksum."
            fi
        fi

        log_info "Extracting release binary..."
        tar -xzf "$TMP_DIR/gmove.tar.gz" -C "$TMP_DIR"
        BIN_PATH=""
        if [ -f "$TMP_DIR/gmove" ]; then
            BIN_PATH="$TMP_DIR/gmove"
        elif [ -f "$TMP_DIR/gmove-${TARGET_OS}-${TARGET_ARCH}/gmove" ]; then
            BIN_PATH="$TMP_DIR/gmove-${TARGET_OS}-${TARGET_ARCH}/gmove"
        fi

        if [ -n "$BIN_PATH" ] && [ -f "$BIN_PATH" ]; then
            mv "$BIN_PATH" "$INSTALL_DIR/gmove"
            chmod +x "$INSTALL_DIR/gmove"
            INSTALLED=true
            log_success "Downloaded and installed release binary."
        fi
    fi
fi

if [ "$INSTALLED" = false ] || [ "$FORCE_BUILD" = "1" ]; then
    log_info "Pre-built binary unavailable or source build requested. Checking for Go..."
    if ! command -v go >/dev/null 2>&1; then
        if ! install_go; then
            log_error "Automatic Go installation failed. Install Go manually from https://go.dev"
            exit 1
        fi
    fi

    log_info "Building GMOVE from source..."
    if [ -f "./cmd/gmove/main.go" ]; then
        CGO_ENABLED=0 go build -ldflags="-s -w" -o "$TMP_DIR/gmove" ./cmd/gmove
    else
        SRC_TAR="$TMP_DIR/src.tar.gz"
        curl -fsSL "https://github.com/${REPO}/archive/refs/heads/main.tar.gz" -o "$SRC_TAR"
        mkdir -p "$TMP_DIR/src"
        tar -xzf "$SRC_TAR" -C "$TMP_DIR/src" --strip-components=1
        (
            cd "$TMP_DIR/src"
            CGO_ENABLED=0 go build -ldflags="-s -w" -o "$TMP_DIR/gmove" ./cmd/gmove
        )
    fi

    mv "$TMP_DIR/gmove" "$INSTALL_DIR/gmove"
    chmod +x "$INSTALL_DIR/gmove"
    INSTALLED=true
    log_success "Successfully compiled and installed GMOVE."
fi

# 5. Check for rclone dependency
if ! command -v rclone >/dev/null 2>&1; then
    printf "\n"
    log_warn "rclone is not installed or not in your PATH."
    log_warn "GMOVE requires rclone to upload and verify files on cloud storage."
    log_warn "Install it with:"
    printf "      ${BOLD}curl https://rclone.org/install.sh | sudo bash${RESET}\n"
    printf "      Then run ${BOLD}rclone config${RESET} to connect your cloud remote.\n\n"
else
    RCLONE_VER=$(rclone version 2>/dev/null | head -n 1 || echo "installed")
    log_success "rclone is available: ${RCLONE_VER}"
fi

# 6. Check PATH
PATH_OK=false
case ":$PATH:" in
    *":$INSTALL_DIR:"*) PATH_OK=true ;;
esac

if [ "$PATH_OK" = false ]; then
    printf "\n"
    log_warn "${INSTALL_DIR} is not in your PATH."
    log_warn "Add this line to your ~/.bashrc or ~/.zshrc:"
    printf "      ${BOLD}export PATH=\"%s:\$PATH\"${RESET}\n" "$INSTALL_DIR"
    printf "      Then run: ${BOLD}source ~/.bashrc${RESET}\n\n"
fi

# 7. Verify binary execution
if [ -x "$INSTALL_DIR/gmove" ]; then
    VER_STR=$("$INSTALL_DIR/gmove" version 2>/dev/null || echo "GMOVE")
    CONFIG_FILE="${XDG_CONFIG_HOME:-$HOME/.config}/gmove/config.toml"
    printf "\n"
    printf "${GREEN}${BOLD}============================================================${RESET}\n"
    printf "${GREEN}${BOLD}  %s installed successfully!${RESET}\n" "$VER_STR"
    printf "${GREEN}${BOLD}============================================================${RESET}\n\n"
    if [ "${GO_INSTALLED_BY_SCRIPT:-false}" = true ]; then
        printf "  ${CYAN}✓${RESET} Go compiler installed at: ${BOLD}%s${RESET}\n\n" "${GO_ROOT}/bin/go"
    fi
    printf "Quickstart:\n"
    if [ ! -f "$CONFIG_FILE" ]; then
        printf "  1. Connect your cloud remote: ${CYAN}rclone config${RESET}\n"
        printf "  2. Run guided setup wizard:   ${CYAN}gmove${RESET}\n\n"
    else
        printf "  1. Test remote connection:    ${CYAN}gmove config check${RESET}\n"
        printf "  2. Launch interactive TUI:    ${CYAN}gmove${RESET}\n\n"
    fi
fi

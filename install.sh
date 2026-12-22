#!/usr/bin/env bash
# ==============================================================================
# GMOVE Installer
# Safe Media Migration Manager
# https://github.com/AdmGenSameer/gmove
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/AdmGenSameer/gmove/main/install.sh | bash
#   curl -fsSL https://raw.githubusercontent.com/AdmGenSameer/gmove/main/install.sh | bash -s -- --install-go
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

log_info() {
    printf "${CYAN}==>${RESET} ${BOLD}%s${RESET}\n" "$1"
}

log_success() {
    printf "${GREEN}✓${RESET} %s\n" "$1"
}

log_warn() {
    printf "${YELLOW}!${RESET} %s\n" "$1"
}

log_error() {
    printf "${RED}✗${RESET} %s\n" "$1" >&2
}

printf "\n"
printf "${BOLD}${CYAN}╭────────────────────────────────────────────────────────────╮${RESET}\n"
printf "${BOLD}${CYAN}│                         GMOVE                              │${RESET}\n"
printf "${BOLD}${CYAN}│              Safe Media Migration Manager                  │${RESET}\n"
printf "${BOLD}${CYAN}╰────────────────────────────────────────────────────────────╯${RESET}\n"
printf "\n"

INSTALL_GO_REQUESTED="${INSTALL_GO:-0}"
FORCE_BUILD="${FORCE_BUILD:-0}"
GO_ONLY=false

for arg in "$@"; do
    case "$arg" in
        --install-go)
            INSTALL_GO_REQUESTED=1
            ;;
        --go-only)
            GO_ONLY=true
            INSTALL_GO_REQUESTED=1
            ;;
        --force-build)
            FORCE_BUILD=1
            ;;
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
elif [ "$EUID" -eq 0 ]; then
    INSTALL_DIR="/usr/local/bin"
elif [ -w "/usr/local/bin" ]; then
    INSTALL_DIR="/usr/local/bin"
else
    INSTALL_DIR="$HOME/.local/bin"
fi

if [ "$EUID" -eq 0 ]; then
    SHARE_DIR="/usr/local/share/gmove"
else
    SHARE_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/gmove"
fi

mkdir -p "$INSTALL_DIR" "$SHARE_DIR"
log_info "Installation destination: ${INSTALL_DIR}"
log_info "Ink TUI destination:      ${SHARE_DIR}/tui"

TMP_DIR="$(mktemp -d)"
cleanup() {
    rm -rf "$TMP_DIR"
}
trap cleanup EXIT

# Helper: Install official Go toolchain directly from go.dev
install_go() {
    log_info "Downloading and installing official Go toolchain..."
    
    # Query latest stable version from go.dev or fallback
    GO_VERSION=$(curl -fsSL "https://go.dev/VERSION?m=text" 2>/dev/null | head -n 1 || echo "go1.23.4")
    if [[ ! "$GO_VERSION" =~ ^go[0-9] ]]; then
        GO_VERSION="go1.23.4"
    fi
    
    # Destination directory:
    # If root, install into /usr/local/go; otherwise install into $HOME/.local/go
    if [ "$EUID" -eq 0 ]; then
        GO_PARENT_DIR="/usr/local"
    else
        GO_PARENT_DIR="$HOME/.local"
    fi
    GO_ROOT="${GO_PARENT_DIR}/go"
    
    GO_TAR="$TMP_DIR/go.tar.gz"
    GO_URL="https://go.dev/dl/${GO_VERSION}.${TARGET_OS}-${TARGET_ARCH}.tar.gz"
    
    log_info "Fetching ${GO_VERSION} (${TARGET_OS}-${TARGET_ARCH}) from ${GO_URL}..."
    if ! curl -fsSL "$GO_URL" -o "$GO_TAR"; then
        log_error "Failed to download Go from ${GO_URL}"
        return 1
    fi
    
    log_info "Unpacking Go into ${GO_ROOT}..."
    rm -rf "$GO_ROOT"
    mkdir -p "$GO_PARENT_DIR"
    tar -xzf "$GO_TAR" -C "$GO_PARENT_DIR"
    
    export GOROOT="$GO_ROOT"
    export PATH="${GO_ROOT}/bin:$PATH"
    
    # Symlink go into INSTALL_DIR so it is immediately usable in PATH
    if [ -x "${GO_ROOT}/bin/go" ] && [ -d "$INSTALL_DIR" ]; then
        ln -sf "${GO_ROOT}/bin/go" "$INSTALL_DIR/go" 2>/dev/null || true
    fi
    
    GO_INSTALLED_BY_SCRIPT=true
    log_success "Go installed successfully: $(${GO_ROOT}/bin/go version)"
    return 0
}

# Helper: Install official Node.js LTS directly from nodejs.org
install_node() {
    log_info "Downloading and installing official Node.js LTS..."

    case "$TARGET_ARCH" in
        amd64) NODE_ARCH="x64" ;;
        arm64) NODE_ARCH="arm64" ;;
        arm)   NODE_ARCH="armv7l" ;;
        *)
            log_error "Unsupported architecture for automatic Node.js install: ${TARGET_ARCH}"
            return 1
            ;;
    esac

    NODE_VERSION="v22.14.0"
    if [ "$EUID" -eq 0 ]; then
        NODE_PARENT_DIR="/usr/local"
    else
        NODE_PARENT_DIR="$HOME/.local"
    fi
    NODE_ROOT="${NODE_PARENT_DIR}/node"

    NODE_TAR="$TMP_DIR/node.tar.gz"
    NODE_URL="https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-${TARGET_OS}-${NODE_ARCH}.tar.gz"

    log_info "Fetching Node.js ${NODE_VERSION} (${TARGET_OS}-${NODE_ARCH}) from ${NODE_URL}..."
    if ! curl -fsSL "$NODE_URL" -o "$NODE_TAR"; then
        log_error "Failed to download Node.js from ${NODE_URL}"
        return 1
    fi

    log_info "Unpacking Node.js into ${NODE_ROOT}..."
    rm -rf "$NODE_ROOT"
    mkdir -p "$NODE_ROOT"
    tar -xzf "$NODE_TAR" -C "$NODE_ROOT" --strip-components=1

    export PATH="${NODE_ROOT}/bin:$PATH"

    if [ -d "$INSTALL_DIR" ]; then
        ln -sf "${NODE_ROOT}/bin/node" "$INSTALL_DIR/node" 2>/dev/null || true
        ln -sf "${NODE_ROOT}/bin/npm" "$INSTALL_DIR/npm" 2>/dev/null || true
        ln -sf "${NODE_ROOT}/bin/npx" "$INSTALL_DIR/npx" 2>/dev/null || true
    fi

    NODE_INSTALLED_BY_SCRIPT=true
    log_success "Node.js installed successfully: $(${NODE_ROOT}/bin/node -v)"
    return 0
}

# Helper: Ensure Node.js 18+ is available
ensure_node() {
    if command -v node >/dev/null 2>&1; then
        NODE_MAJOR=$(node -v 2>/dev/null | sed 's/^v//' | cut -d. -f1 || echo "0")
        if [ "${NODE_MAJOR:-0}" -ge 18 ]; then
            log_success "Node.js is available: $(node -v)"
            return 0
        fi
        log_warn "Node.js $(node -v) is older than required v18+. Installing Node.js LTS..."
    else
        log_info "Node.js not found. Initiating automatic Node.js LTS installation..."
    fi
    install_node
}

# Optional explicit Go installation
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

# 4. Download Release Binary or Build from Source
INSTALLED=false

# Ensure Node.js 18+ is available for the React/Ink TUI
if ! ensure_node; then
    log_warn "Could not auto-install Node.js. Install Node.js 18+ manually from https://nodejs.org/"
fi

# First attempt: Try to fetch pre-built release binary from GitHub (unless FORCE_BUILD=1)
if [ "$FORCE_BUILD" != "1" ]; then
    RELEASE_URL="https://github.com/${REPO}/releases/latest/download/${APP_NAME}-${TARGET_OS}-${TARGET_ARCH}.tar.gz"
    log_info "Checking for pre-built release binary..."

    HTTP_STATUS=$(curl -sL -w "%{http_code}" -o "$TMP_DIR/gmove.tar.gz" "$RELEASE_URL" || true)

    if [ "$HTTP_STATUS" = "200" ] && [ -s "$TMP_DIR/gmove.tar.gz" ]; then
        log_info "Downloading and extracting release binary..."
        tar -xzf "$TMP_DIR/gmove.tar.gz" -C "$TMP_DIR"
        # Binary and Ink TUI can be in root or inside extracted folder
        EXTRACT_ROOT=""
        if [ -f "$TMP_DIR/gmove" ]; then
            EXTRACT_ROOT="$TMP_DIR"
        elif [ -f "$TMP_DIR/gmove-${TARGET_OS}-${TARGET_ARCH}/gmove" ]; then
            EXTRACT_ROOT="$TMP_DIR/gmove-${TARGET_OS}-${TARGET_ARCH}"
        fi

        if [ -n "$EXTRACT_ROOT" ] && [ -f "$EXTRACT_ROOT/gmove" ]; then
            mv "$EXTRACT_ROOT/gmove" "$INSTALL_DIR/gmove"
            chmod +x "$INSTALL_DIR/gmove"
            if [ -d "$EXTRACT_ROOT/tui/dist" ]; then
                rm -rf "$SHARE_DIR/tui"
                mkdir -p "$SHARE_DIR/tui"
                cp -r "$EXTRACT_ROOT/tui/dist" "$EXTRACT_ROOT/tui/package.json" "$SHARE_DIR/tui/"
                if [ -f "$EXTRACT_ROOT/tui/package-lock.json" ]; then
                    cp "$EXTRACT_ROOT/tui/package-lock.json" "$SHARE_DIR/tui/"
                fi
                if [ -d "$EXTRACT_ROOT/tui/node_modules" ]; then
                    cp -r "$EXTRACT_ROOT/tui/node_modules" "$SHARE_DIR/tui/"
                elif command -v npm >/dev/null 2>&1; then
                    log_info "Installing React/Ink TUI dependencies..."
                    (
                        cd "$SHARE_DIR/tui"
                        npm install --omit=dev --no-audit --no-fund
                    )
                fi
                log_success "Installed bundled Ink TUI to ${SHARE_DIR}/tui"
            fi
            INSTALLED=true
            log_success "Downloaded and installed release binary."
        fi
    fi
fi

# Second attempt: If release binary was not found or if force build requested, build via Go
if [ "$INSTALLED" = false ] || [ "$FORCE_BUILD" = "1" ]; then
    log_info "Pre-built binary not yet published or source build requested. Checking for Go toolchain..."
    if ! command -v go >/dev/null 2>&1; then
        log_info "Go is not found in PATH. Initiating automatic Go installation..."
        if ! install_go; then
            log_error "Automatic Go installation failed. Please install Go manually from https://go.dev"
            exit 1
        fi
    fi

    GO_VER=$(go version | awk '{print $3}')
    log_info "Using Go ($GO_VER). Building latest GMOVE from source..."
    
    SRC_DIR=""
    if [ -f "./cmd/gmove/main.go" ]; then
        log_info "Detected local repository clone. Compiling from current directory..."
        SRC_DIR="."
        CGO_ENABLED=0 go build -ldflags="-s -w" -o "$TMP_DIR/gmove" ./cmd/gmove
    else
        log_info "Fetching latest source code from GitHub..."
        SRC_TAR="$TMP_DIR/src.tar.gz"
        curl -fsSL "https://github.com/${REPO}/archive/refs/heads/main.tar.gz" -o "$SRC_TAR"
        mkdir -p "$TMP_DIR/src"
        tar -xzf "$SRC_TAR" -C "$TMP_DIR/src" --strip-components=1
        SRC_DIR="$TMP_DIR/src"
        (
            cd "$SRC_DIR"
            CGO_ENABLED=0 go build -ldflags="-s -w" -o "$TMP_DIR/gmove" ./cmd/gmove
        )
    fi

    if [ -d "$SRC_DIR/tui" ] && command -v npm >/dev/null 2>&1; then
        log_info "Building React/Ink TUI..."
        (
            cd "$SRC_DIR/tui"
            npm ci --no-audit --no-fund
            npm run build
            npm prune --omit=dev
        )
        rm -rf "$SHARE_DIR/tui"
        mkdir -p "$SHARE_DIR/tui"
        cp -r "$SRC_DIR/tui/dist" "$SRC_DIR/tui/node_modules" "$SRC_DIR/tui/package.json" "$SHARE_DIR/tui/"
        log_success "Built and installed Ink TUI to ${SHARE_DIR}/tui"
    elif [ -d "$SRC_DIR/tui" ]; then
        log_warn "npm not found — skipping Ink TUI build. Install Node.js 18+ to launch the interactive TUI."
    fi
    
    mv "$TMP_DIR/gmove" "$INSTALL_DIR/gmove"
    chmod +x "$INSTALL_DIR/gmove"
    INSTALLED=true
    log_success "Successfully compiled and installed GMOVE."
fi

# 5. Initialize user configuration if not present
CONFIG_DIR="$HOME/.config/gmove"
CONFIG_FILE="$CONFIG_DIR/config.toml"
if [ ! -f "$CONFIG_FILE" ]; then
    mkdir -p "$CONFIG_DIR"
    log_info "Initializing default configuration at ${CONFIG_FILE}..."
    curl -fsSL "https://raw.githubusercontent.com/${REPO}/main/config.example.toml" -o "$CONFIG_FILE" || true
    if [ -f "$CONFIG_FILE" ]; then
        log_success "Created initial configuration template."
    fi
else
    log_info "Existing configuration found at ${CONFIG_FILE} (preserved)."
fi

# 6. Check for rclone dependency
if ! command -v rclone >/dev/null 2>&1; then
    printf "\n"
    log_warn "rclone is not installed or not in your PATH."
    log_warn "GMOVE requires rclone to communicate with Google Drive."
    log_warn "You can install rclone quickly by running:"
    printf "      ${BOLD}curl https://rclone.org/install.sh | sudo bash${RESET}\n\n"
else
    RCLONE_VER=$(rclone version 2>/dev/null | head -n 1 || echo "installed")
    log_success "rclone is available: ${RCLONE_VER}"
fi

# 7. Check PATH
PATH_OK=false
case ":$PATH:" in
    *":$INSTALL_DIR:"*) PATH_OK=true ;;
esac

if [ "$PATH_OK" = false ]; then
    printf "\n"
    log_warn "${INSTALL_DIR} is not in your PATH."
    log_warn "Add the following line to your ~/.bashrc or ~/.zshrc:"
    printf "      ${BOLD}export PATH=\"%s:\$PATH\"${RESET}\n" "$INSTALL_DIR"
    printf "      Then run: ${BOLD}source ~/.bashrc${RESET}\n\n"
fi

# 8. Verify binary execution
if [ -x "$INSTALL_DIR/gmove" ]; then
    VER_STR=$("$INSTALL_DIR/gmove" version 2>/dev/null || echo "GMOVE")
    printf "\n"
    printf "${GREEN}${BOLD}============================================================${RESET}\n"
    printf "${GREEN}${BOLD}  %s installed successfully!${RESET}\n" "$VER_STR"
    printf "${GREEN}${BOLD}============================================================${RESET}\n\n"
    if [ "${GO_INSTALLED_BY_SCRIPT:-false}" = true ]; then
        printf "  ${CYAN}✓${RESET} Go compiler installed at: ${BOLD}%s${RESET}\n" "${GO_ROOT}/bin/go"
    fi
    if [ "${NODE_INSTALLED_BY_SCRIPT:-false}" = true ]; then
        printf "  ${CYAN}✓${RESET} Node.js LTS installed at: ${BOLD}%s${RESET}\n" "${NODE_ROOT}/bin/node"
    fi
    printf "Quickstart commands:\n"
    printf "  1. Test remote connection:    ${CYAN}gmove config check${RESET}\n"
    printf "  2. Perform a read-only scan:  ${CYAN}gmove scan${RESET}\n"
    printf "  3. Launch interactive UI:     ${CYAN}gmove${RESET}\n\n"
fi

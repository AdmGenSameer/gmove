.PHONY: build build-go build-tui test clean install uninstall

BINARY_NAME=gmove
INSTALL_DIR?=$(HOME)/.local/bin
SHARE_DIR?=$(HOME)/.local/share/gmove
VERSION?=$(shell git describe --tags --abbrev=0 2>/dev/null | sed 's/^v//')
LDFLAGS=$(if $(VERSION),-s -w -X 'github.com/AdmGenSameer/gmove/internal/constants.Version=$(VERSION)',-s -w)

build: build-go build-tui

build-go:
	go build -ldflags="$(LDFLAGS)" -o $(BINARY_NAME) ./cmd/gmove

build-tui:
	cd tui && npm install --no-audit --no-fund && npm run build

test:
	go test -v ./tests

clean:
	rm -f $(BINARY_NAME) *.db *.log
	rm -rf tui/dist

install: build
	mkdir -p $(INSTALL_DIR) $(SHARE_DIR)/tui
	install -m 755 $(BINARY_NAME) $(INSTALL_DIR)/$(BINARY_NAME)
	rm -rf $(SHARE_DIR)/tui/dist $(SHARE_DIR)/tui/node_modules
	cp -r tui/dist tui/node_modules tui/package.json $(SHARE_DIR)/tui/
	@echo "Installed $(BINARY_NAME) to $(INSTALL_DIR)/$(BINARY_NAME)"
	@echo "Installed Ink TUI to $(SHARE_DIR)/tui"

uninstall:
	rm -f $(INSTALL_DIR)/$(BINARY_NAME)
	rm -rf $(SHARE_DIR)
	@echo "Uninstalled $(BINARY_NAME) from $(INSTALL_DIR)"

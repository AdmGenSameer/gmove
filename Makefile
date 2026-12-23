.PHONY: build test clean install uninstall

BINARY_NAME=gmove
INSTALL_DIR?=$(HOME)/.local/bin
VERSION?=$(shell git describe --tags --abbrev=0 2>/dev/null | sed 's/^v//')
LDFLAGS=$(if $(VERSION),-s -w -X 'github.com/AdmGenSameer/gmove/internal/constants.Version=$(VERSION)',-s -w)

build:
	go build -ldflags="$(LDFLAGS)" -o $(BINARY_NAME) ./cmd/gmove

test:
	go test -v ./tests

clean:
	rm -f $(BINARY_NAME) *.db *.log

install: build
	mkdir -p $(INSTALL_DIR)
	install -m 755 $(BINARY_NAME) $(INSTALL_DIR)/$(BINARY_NAME)
	@echo "Installed $(BINARY_NAME) to $(INSTALL_DIR)/$(BINARY_NAME)"

uninstall:
	rm -f $(INSTALL_DIR)/$(BINARY_NAME)
	@echo "Uninstalled $(BINARY_NAME) from $(INSTALL_DIR)"

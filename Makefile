.DEFAULT_GOAL := help

NPM ?= npm
NPX ?= npx
PORT ?= 4321

.PHONY: help install dev dev-bg dev-stop dev-status dev-logs check validate sync build preview ci clean

help: ## Show available targets
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make <target>\n\nTargets:\n"} /^[a-zA-Z0-9_-]+:.*##/ { printf "  %-14s %s\n", $$1, $$2 } END { printf "\n" }' $(MAKEFILE_LIST)

install: ## Install dependencies cleanly from lockfile
	$(NPM) ci

dev: ## Start Astro dev server on port $(PORT)
	$(NPM) run dev -- --port $(PORT)

dev-bg: ## Start Astro dev server in the background
	$(NPM) run dev -- --background --port $(PORT)

dev-stop: ## Stop background Astro dev server
	$(NPX) astro dev stop

dev-status: ## Check background Astro dev server status
	$(NPX) astro dev status

dev-logs: ## View background Astro dev server logs
	$(NPX) astro dev logs

check: ## Run Astro template and TypeScript diagnostics
	$(NPM) run check

validate: ## Validate committed portfolio snapshot offline
	$(NPM) run sync -- --validate

sync: ## Sync live portfolio snapshot (uses GITHUB_TOKEN or gh auth token)
	@if [ -n "$$GITHUB_TOKEN" ]; then \
		$(NPM) run sync; \
	elif command -v gh >/dev/null 2>&1; then \
		GITHUB_TOKEN="$$(gh auth token)" $(NPM) run sync; \
	else \
		echo "Error: GITHUB_TOKEN is not set and gh CLI is unavailable." >&2; \
		exit 1; \
	fi

build: ## Build static site into dist/
	$(NPM) run build

preview: build ## Preview production build locally
	$(NPM) run preview -- --port $(PORT)

ci: check validate build ## Run full CI pipeline (check -> validate -> build)

clean: ## Remove build artifacts and Astro cache
	rm -rf dist .astro

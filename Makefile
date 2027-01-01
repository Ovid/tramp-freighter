.PHONY: all build test balance cover e2e lint lint-css format typecheck dup audit clean open dev preview knip deploy loc help

all: lint format typecheck knip dup ## Lint, format, typecheck, knip, dup check, test with coverage floors, browser suite, and build
	@# In this order, so the code viewer shows the figures the tests just measured.
	@# The browser suite makes its own build without them, so ours comes last
	$(MAKE) cover
	$(MAKE) e2e
	CODE_MAP_COVERAGE=1 $(MAKE) build

build: ## Build production bundle to dist/
	VITE_BASE_PATH=$(or $(BASE_PATH),/) npm run build

test: ## Run full test suite
	npm test

balance: ## Run the balance bots (slow; not in make all)
	npm run balance

cover: ## Run the full test suite with coverage; fails below the floors in vitest.config.js
	npm run test:coverage -- --run

e2e: ## Build the game and play it in Chromium (Playwright); the first run needs npx playwright install chromium
	npm run test:e2e

lint: lint-css ## Run ESLint with autofix
	npm run lint:fix

lint-css: ## Forbid hardcoded pixel font-sizes and raw z-index values in CSS
	@bash scripts/lint-css-font-sizes.sh
	@bash scripts/lint-css-z-index.sh

format: ## Run Prettier formatter
	@output=$$(npm run format:write --silent 2>&1); \
	changed=$$(echo "$$output" | grep -cv '(unchanged)' || true); \
	total=$$(echo "$$output" | wc -l | tr -d ' '); \
	echo "Prettier: $$changed changed, $$total files checked"

clean: ## Lint + format all files
	npm run clean

open: dev ## Alias for dev

dev: ## Start dev server and open browser; the code viewer shows the last coverage report, if any
	$(if $(wildcard coverage/coverage-final.json),CODE_MAP_COVERAGE=1 )npm run dev -- --open

preview: build ## Build then preview production bundle
	npm run preview -- --open

knip: ## Find unused exports and dependencies
	npm run knip

typecheck: ## Type-check JS via tsc (jsconfig.json)
	npm run typecheck

dup: ## Fail on duplicated code above the jscpd threshold
	npm run dup

audit: ## List known advisories for the installed packages; needs the network, so not in make all
	@echo "In the packages players download:"
	@# The - goes on to the second list, which fails for anything in this one
	-npm audit --omit=dev
	@echo "In every package, build and test tools included:"
	npm audit

deploy: ## Test, build and deploy to a static site directory; the commit must be on GitHub
ifndef DEPLOY_DIR
	$(error DEPLOY_DIR is required. Usage: make deploy DEPLOY_DIR=/path/to/site BASE_PATH=/url/prefix/)
endif
ifndef BASE_PATH
	$(error BASE_PATH is required. Usage: make deploy DEPLOY_DIR=/path/to/site BASE_PATH=/url/prefix/)
endif
	@# Checked again at the end: an edit made while the tests ran would be
	@# published with the old figures and a link to the wrong commit
	@commit=$$(git rev-parse HEAD) && \
	bash scripts/check-deployable.sh && \
	$(MAKE) cover && \
	$(MAKE) e2e && \
	CODE_MAP_COVERAGE=1 $(MAKE) build BASE_PATH=$(BASE_PATH) && \
	bash scripts/check-deployable.sh "$$commit"
	@mkdir -p $(DEPLOY_DIR)
	cp -r dist/* $(DEPLOY_DIR)/
	@echo "Deployed to $(DEPLOY_DIR) with base path $(BASE_PATH)"

# git ls-files keeps node_modules, dist, and coverage out; column 5 of cloc's CSV SUM row is code lines.
LOC_MAIN = src css scripts index.html '*.config.js' '*.config.mjs' shared-config.js
LOC_TEST = tests

loc: ## Count lines of code (main, tests, total) in our own tracked files
	@main=$$(git ls-files $(LOC_MAIN) | cloc --list-file=- --quiet --csv | awk -F, '$$2=="SUM"{print $$5}'); \
	test=$$(git ls-files $(LOC_TEST) | cloc --list-file=- --quiet --csv | awk -F, '$$2=="SUM"{print $$5}'); \
	printf "  %-6s %7d\n" Main "$$main" Tests "$$test" Total "$$((main + test))"

help: ## Show this help
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-10s %s\n", $$1, $$2}'

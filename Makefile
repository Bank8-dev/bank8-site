# SPDX-FileCopyrightText: Copyright Logically Magic Inc. <hello@logicallymagic.com>
# SPDX-FileCopyrightText: Copyright Hamid Jahanzad <Hamid@Jahanzad.com>
# SPDX-FileCopyrightText: Copyright Contributors to the Bank8:Site
# SPDX-License-Identifier: Apache-2.0

# Makefile — bank8-site (docs site repo, RS §4.5)
#
# The vertical's public docs site: Docusaurus + the @sentin8/site-engine
# harvest pipeline (package.json scripts). Self-contained dev controls
# for THIS repo; the site-engine itself lives in the platform group
# (sentin8/sentin8-site-engine) and arrives as an npm dep.

SHELL := /bin/bash

.PHONY: help harvest install build serve start lint clean og-card

help: ## Show this help
	@echo "bank8-site (Docusaurus docs site)"
	@grep -E '^[a-z-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

install: ## npm install
	@npm install

harvest: ## Refresh harvested docs (site-engine harvest.mjs)
	@npm run harvest

build: ## Docusaurus production build
	@npm run build

start: ## Docusaurus dev server
	@npm start

serve: ## Serve the production build
	@npm run serve

og-card: ## Regenerate the 1200x630 social card from the logo + site.json
	@python3 node_modules/@sentin8/site-engine/scripts/make-og-card.py .

lint: ## Site is content-only — npm ls as the sanity check
	@npm ls --depth=0 >/dev/null

clean: ## Remove node_modules + build + scratch/run dirs (logs tmp .tmp)
	@rm -rf node_modules build .docusaurus .run .run/logs .tmp
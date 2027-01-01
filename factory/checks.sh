#!/usr/bin/env bash
# The repo's checks. Exit 0 only when the branch is fit to review.
#
# The gate runs this script from the main checkout with the job's worktree as
# the working directory. Keep it fast, deterministic and non-interactive: no
# watch modes, no prompts, nothing that rewrites files.
#
# Needs Docker running: the API tests use the local PostgreSQL.
set -euo pipefail

# UI
cd ui
# npm ci's own cleanup can fail with ENOTEMPTY on a large existing install.
rm -rf node_modules
npm ci --prefer-offline --no-audit --no-fund
npm run typecheck
npm run build

# API
cd ../api
JAVA_HOME="$(/usr/libexec/java_home -v 27)"
export JAVA_HOME
docker compose up -d --wait
./mvnw -B clean test

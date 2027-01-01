# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Two independent projects, each with its own build. There is no root build script.

- `ui/`: React dashboard (React Router + Material UI).
- `api/`: Spring Boot backend, still a bare skeleton.

The two are **not connected yet**: the UI renders mock data and makes no API calls, there is no Vite proxy, and the API has no CORS configuration.

# UI (`ui/`)

The official MUI "React Router + TypeScript" example with the MUI **Dashboard template** (v9.6.0) installed on top of it. Run the commands in this section from `ui/`; its paths are relative to `ui/`.

## Commands

```bash
npm run dev        # Vite dev server with SSR (default port 5173; falls back to the next free port)
npm run build      # production build into build/client and build/server
npm start          # serve the production build (react-router-serve)
npm run typecheck  # react-router typegen && tsc (the only static check)
```

There is no test runner, linter, or formatter set up. Verify changes with `npm run typecheck`, and for UI changes by loading the page in a browser.

## Architecture

- **React Router v7 framework mode with SSR** (`react-router.config.ts`: `ssr: true`). The routes are listed in `app/routes.ts`: the index route, `app/routes/home.tsx`, which renders `<Dashboard />`, and `/login`, `app/routes/login.tsx`, which renders `app/sign-in/SignIn.tsx` (wrapped in `AppTheme`; UI only, with no API call yet). Route type files are generated into `.react-router/types` (imported as `./+types/...`) by `react-router typegen`.
- **Emotion SSR pipeline.** `app/entry.server.tsx` buffers the whole rendered HTML, pulls out the critical Emotion CSS, and injects it before `</head>`. `app/createCache.ts` wraps every Emotion style in `@layer mui { ... }`. On the client, `app/root.tsx` wraps `<Outlet />` in the same cache through `CacheProvider`.
- **Theming lives inside the Dashboard, not in root.** `root.tsx` applies no theme; it only renders `<InitColorSchemeScript attribute="data-mui-color-scheme" />`, which stops a light/dark flash on load. `app/dashboard/Dashboard.tsx` wraps itself in `app/shared-theme/AppTheme.tsx`, a CSS-variables theme with `colorSchemeSelector: 'data-mui-color-scheme'` and `cssVarPrefix: 'template'`. If a new route needs the same look, wrap it in `AppTheme` as well. Don't nest a second CSS-variables `ThemeProvider` around it.
  - `app/shared-theme/` holds the design tokens (`themePrimitives.ts`, with the Inter font loaded in `root.tsx`) and the component overrides for core Material UI (`customizations/`).
  - `app/dashboard/theme/customizations/` holds the overrides for the MUI X packages (charts, data grid, date pickers, tree view). `Dashboard.tsx` passes them in as `themeComponents`.
- The dashboard's mock data is in `app/dashboard/internals/data/` and in the chart components themselves. Static assets are served from `public/` (for example, the avatar at `public/static/images/avatar/7.jpg`).
- Path alias: `~/*` → `app/*`.

## Deviations from the upstream template (keep these when re-syncing)

- The template imports types from the paid `@mui/x-data-grid-pro` and `@mui/x-date-pickers-pro` packages. Here they point at the free packages, which are the only ones installed.
- `dashboard/theme/customizations/dataGrid.ts` was converted from the template's JS-only file and typed as `DataGridComponents<Theme>`.
- `CustomDatePicker.tsx` strips `slotProps` and `inputRef` before spreading props onto the `<Button>` (needed for `@mui/x-date-pickers` 9.20+, otherwise React warns about unknown DOM props).

## Vite dependency pre-bundling

`vite.config.ts` has two separate `optimizeDeps` settings:

- **Top-level `optimizeDeps.include`** lists the client dependencies (React, React Router, Emotion, `@mui/material/*`, the MUI X packages, and so on). Without it, Vite finds these only while the first page loads and then rebundles them, so the browser gets `504 (Outdated Optimize Dep)` and the charts don't render. When you add a dependency that the client imports, add it here.
- **`ssr.optimizeDeps` / `ssr.noExternal`** for `@emotion/*` and `@mui/*` are an upstream workaround against duplicate React contexts in the dev SSR build. Keep them.

If 504 errors show up after a dependency change, restart the server with `npx react-router dev --force`, then hard-reload the browser. An already-open tab keeps requesting the outdated bundle hashes.

# API (`api/`)

Spring Boot 4.2.1 with Maven: Spring Web MVC, Spring Security, Spring Data JPA and the PostgreSQL driver. Base package is `com.example.mrg`. Run from `api/`, using the wrapper (`mvn` is not installed globally):

The build needs **JDK 27** (`java.version` in `pom.xml`). If the shell's default JDK is older, Maven fails with `release version 27 not supported`, so set it first:

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 27)
```

Tests and startup both need the local database running (Docker):

```bash
docker compose up -d --wait                     # PostgreSQL 17 on localhost:5433
./mvnw spring-boot:run                          # start on port 8080
./mvnw clean test                               # all tests
./mvnw test -Dtest=MrgApplicationTests          # one test class
./mvnw test -Dtest=MrgApplicationTests#contextLoads   # one test method
./mvnw clean package                            # build the jar into target/
```

## Current state (as of 2027-01-01)

Only the application class and a `contextLoads` test exist: no controllers, entities, repositories or security configuration.

- **Database:** `compose.yaml` runs the `mrg-postgres` container with a `mrg` database (port 5433, throwaway credentials that match `application.properties`). Tests use this same database; no embedded database or Testcontainers, by choice.
- **Security is on Spring Boot's defaults:** every endpoint requires authentication (user `user`, password printed at startup) and CSRF protection is enabled. Calls from the UI will need a `SecurityFilterChain`, plus CORS or a dev proxy.

# Fresh checkout and dev servers

Git worktrees start without dependencies. There are no env files to copy.

```bash
cd ui && npm ci                                   # UI dependencies
cd ui && npm run dev -- --port <port> --strictPort
cd api && ./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=<port>   # needs JDK 27 and the database
```

The full validation run is `bash factory/checks.sh` from the repo root (Docker must be running): `npm ci`, `npm run typecheck` and `npm run build` in `ui/`, then `./mvnw clean test` in `api/`.

## Software factory

`/factory run` builds every open GitHub issue labeled `factory` through
intake → spec → build → gate → review → approve, one PR per issue. State is in
`factory/jobs/` (gitignored); `factory/bin/job` is its only writer. Checks:
`factory/checks.sh`. Dashboard: `cd factory && python3 -m http.server --bind 127.0.0.1`,
then open http://localhost:8000/dashboard.html.

Factory jobs use `factory/*` branches and PRs. That is an exception to the usual
rule of committing directly to `main`, which still applies to all other work.

Each job works in its own git worktree, a full checkout of the repo at
`.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't
read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.
All worktrees share the one local database, so keep `concurrency` at 1.

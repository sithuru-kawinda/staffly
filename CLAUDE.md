# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Staffly" (repo name `recruitflow-crm`) is a front-end-only prototype of a single-company overseas-recruitment CRM for a Sri Lankan agency. Plain HTML/CSS/vanilla JS — no backend, no auth, no package manager, no build, no tests, no linter. All data is fictional and lives in `localStorage`.

## Running

Open `index.html` directly, or serve it: `python -m http.server 8080` / `npx serve .`. Reload the browser to see changes. The user menu → "Reset demo data" restores seed data.

## Architecture

- **Global namespace `window.RF`**; every file is an IIFE that attaches to it. There are no ES modules, so **script order in `index.html` matters**: `storage → mock-data → core → ui → charts → navigation → feature modules → i18n → app`. New feature modules must be added as a `<script>` tag there (before `i18n.js`/`app.js`).
- **Store (`storage.js`)**: collections are persisted as JSON under `rf_v1_c_<collection>`; other keys (theme, notifications, agency, sidebar_collapsed…) are `rf_v1_<key>`. API: `Store.all/find/add/update/remove/nextId`. ID prefixes/starts are defined in `ID_RULES`. Seed data comes from `RF.seed()` in `mock-data.js` (keys prefixed `@` are stored as plain keys, others as collections; dates are relative to today). **Changing the seed shape requires bumping `SEED_VERSION`** in `storage.js`, otherwise existing browsers keep the old data.
- **Routing (`navigation.js`)**: hash router (`#/route/arg1/arg2?query`). Pages register with `RF.page('route', { title, render(el, args) })`; `RF.render()` re-renders the whole page on each change (`RF.refresh()` keeps scroll). `RF.NAV.main` defines the sidebar and is also used by breadcrumbs and global search — a new page needs both a nav entry and an `RF.page` call. Detail pages are the same route with extra args (e.g. `#/candidates/C-1001`).
- **Events**: no inline handlers. Markup uses `data-act="module.action"` and handlers are registered with `RF.act('module.action', (dataset, el, event) => …)`; a single delegated click listener in `core.js` dispatches them, so re-rendering never loses bindings. Rendering is string-templated `innerHTML` — always wrap user data with `RF.esc`.
- **Shared helpers**: `core.js` (icons via `RF.icon(name)` from an inline Feather-style `ICONS` map, formatting, `RF.badge` status→tone mapping in `TONES`, lookups `RF.q`/`RF.name`, `RF.csv` export), `ui.js` (toast, modal, confirm, form builder + validation, data table), `charts.js` (dependency-free SVG charts).
- **i18n (`i18n.js`)**: UI strings are written in English in the code. When Sinhala is selected, a `MutationObserver` translates rendered text nodes/placeholders/titles using the `SI` dictionary, keyed by the exact English string; untranslated strings stay English. New user-visible strings need an `SI` entry to be translated.
- **Workflow coupling**: moving an application to Medical / Visa Processing / Ready for Deployment auto-creates the matching record (see `applications.js`).

## CSS

Loaded in order: `style.css` (tokens, dark theme via `data-theme`, shell) → `components.css` → `dashboard.css` → `theme.css` (navy-sidebar/square-corner design overrides) → `responsive.css` (breakpoints, mobile drawer, print). Later files override earlier ones, so visual tweaks often belong in `theme.css`.

## Known README drift

`README.md` mentions `superadmin.js` and multi-agency views that no longer exist, and the single-company scope; the code is the source of truth.

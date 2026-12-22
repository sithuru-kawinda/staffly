# Staffly — Interactive UI Prototype

Single-company overseas-recruitment management CRM for a Sri Lankan foreign-employment agency (no branches, no multi-agency / super-admin console).
This is a **front-end-only prototype** (HTML5 + CSS3 + vanilla JavaScript). There is no backend, no database and no
real authentication; everything is fictional demo data stored in your browser's `localStorage`.

## Run it

No build step and no dependencies.

1. Open `index.html` in a modern browser (Chrome, Edge, Firefox, Safari) — double-click is enough.
2. Optional: serve it locally instead, e.g. `npx serve .` or `python -m http.server 8080`, then open `http://localhost:8080`.

The Inter font is loaded from Google Fonts; offline it falls back to the system UI font.

## Demo tips

- **Language:** EN / සිං switch in the top bar (English ⇄ Sinhala, remembered in the browser).
- **Dark mode:** moon icon in the top bar. **Collapse sidebar:** hamburger icon (becomes a drawer on tablet/mobile).
- **Global search:** press `/`, type a candidate name, ID, phone, passport, employer or page.
- **Pipeline:** *Job Applications* → drag cards between columns, use the `›` button, or open a card to change status / officer.
  Moving a card to *Medical*, *Visa Processing* or *Ready for Deployment* auto-creates the matching record.
- **Reset:** user menu → *Reset demo data* restores the original sample data.

## Modules

| Area | Pages |
|---|---|
| Dashboard | KPIs, 5 charts, activities, interviews, tasks, recent registrations |
| Recruitment | Candidates (+ profile with 9 tabs), Job Applications (Kanban + list), Job Matching, Interviews (calendar) |
| Jobs & Employers | Vacancies (+ details), Employers (+ profile, contacts), Job Categories |
| Processing | Documents (preview + verification), Medical, Visa Processing, Deployments |
| Operations | Tasks & Follow-ups, Payments (LKR), Receipts (preview / print / download) |
| Reports | 8 reports with date filters, charts and CSV export |
| Administration | Staff, Roles & Permissions matrix, Company Settings |

## Project structure

```
recruitflow-crm/
├── index.html
├── assets/icons/favicon.svg
├── css/
│   ├── style.css        design tokens, dark theme, app shell, sidebar, topbar
│   ├── components.css   buttons, forms, tables, modals, tabs, kanban, calendar…
│   ├── dashboard.css    KPI cards, charts, profile headers, pricing, receipts
│   ├── theme.css        German Institute design language: navy sidebar, slanted accents, square corners
│   └── responsive.css   breakpoints, mobile drawer, table → card layout, print
└── js/
    ├── storage.js       localStorage store (CRUD, id generation, reset)
    ├── mock-data.js     fictional seed data
    ├── core.js          helpers: icons, formatting, badges, lookups, action delegation
    ├── ui.js            toast, modal, confirm, form builder + validation, data table
    ├── charts.js        dependency-free SVG/HTML charts (line, bar, hbar, donut)
    ├── navigation.js    sidebar, topbar, hash router, global search, notifications
    ├── dashboard.js · candidates.js · employers.js · vacancies.js · applications.js
    ├── interviews.js · documents.js · processing.js · tasks.js · finance.js
    ├── reports.js · admin.js · superadmin.js
    └── app.js           bootstrap
```

Each page module registers itself with `RF.page('route', { render })`. Click handlers use
`data-act="module.action"` attributes with delegated listeners (`RF.act`), so re-rendering never loses event bindings.

## Seed data

25 candidates, 8 employers, 12 vacancies, 20 applications (two per workflow stage), 10 interviews, 15 documents,
10 tasks, 10 payments, 8 staff, plus medical, visa and deployment records and 10 demo agencies for the Super Admin view.
All names, phone numbers, IDs and companies are invented.

## Notes & limitations

- Data lives in `localStorage` (key prefix `rf_v1_`); clearing site data resets everything.
- "Upload" of documents, e-mail invitations, payment cards and sign-out are simulated.
- Dates in the sample data are relative to today, so upcoming interviews/deployments always look current.

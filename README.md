# PennyWatch – Mini Finance Tracker

HTML + Tailwind (CDN) + Vanilla JS. Light-only, responsive, offline-friendly.

## Pages
- `index.html` – Dashboard with Quick Add, Today, Week, Category donut.
- `history.html` – Filters + table + JSON/CSV export.
- `reports.html` – Monthly bar + category donut.
- `preferences.html` – Export/Import JSON, File-based Auto-save.
- `help.html` – Tutorial and FAQs.

## Data
LocalStorage key: `mft_store_v1`. Schema `{version, currency, expenses[], settings{}, lastId}`. Categories, budgets, brand from `data/branding.json`.

## Auto-save
Uses File System Access API. Enable in Chromium-based browsers via Preferences. The chosen file handle is persisted in IndexedDB.

## Run
python3 -m http.server 5500
Visit http://localhost:5500/

## Customize
Edit `data/branding.json` to change brand, colors, currency, categories, budgets.

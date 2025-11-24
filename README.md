# World Festivals Calendar

Interactive month-by-month calendar to explore global festivals with filters, language toggle (English/中文), and light/dark themes.

## Features
- **Month grid (Jan–Dec):** Compact festival cards with hover tooltips (country).
- **Detail panel:** Slide-in with name (EN/中文), country, description, image, and confetti animation.
- **Filters & search:** Country dropdown, month selector, keyword search (client-side, instant).
- **Language toggle:** EN ⇄ 中文 dynamic text updates.
- **Theme mode:** Light/dark with smooth transitions; preferences persisted via `localStorage`.
- **Responsive:** Desktop grid, tablet/mid layouts, single-column mobile.

## Tech Stack
- Vanilla HTML/CSS/JS
- Data loaded from `festivals.json`

## Getting Started
From the project root (`e:\Bug Bash\11_24\case1\oswe-codex-s60`):

### Option A: Python (built-in)
```bash
python -m http.server 8000 --bind 127.0.0.1
```
Open http://127.0.0.1:8000/

### Option B: Node (serve)
```bash
npx serve -l 8000
```
Open http://127.0.0.1:8000/

> If port 8000 is busy, pick another (e.g., `0` to auto-assign) and use the printed URL.

## Files
- `index.html` – App shell, filters, calendar, detail panel template.
- `style.css` – Layout, theming, responsiveness, animations.
- `script.js` – Data load, rendering, filters/search, language/theme toggles, confetti.
- `festivals.json` – Festival dataset.

## Data Schema (`festivals.json`)
Each entry:
```json
{
  "id": "string",
  "name": { "en": "...", "zh": "..." },
  "month": 1-12,
  "country": "string",
  "countryCode": "ISO alpha-2",
  "description": { "en": "...", "zh": "..." },
  "image": "https://...",
  "keywords": ["...", "..."]
}
```

## Customization
- **Add festivals:** Append to `festivals.json` (keep IDs unique).
- **Breakpoints / card sizing:** `style.css` (`.calendar`, `.month`, `.festival-card`).
- **Translations:** Add keys to `translations` in `script.js`.
- **Confetti:** `triggerConfetti()` in `script.js` (lightweight canvas effect).

## Troubleshooting
- **Blank page / errors:** Check browser console (F12) for fetch or JS errors.
- **Port in use:** Change port (`python -m http.server 0 ...` auto-selects).
- **CORS:** Serve via local server (don’t open `index.html` via `file://`).

## License
Unlicensed / for demo use.

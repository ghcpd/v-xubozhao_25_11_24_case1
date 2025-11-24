# Festivals by Month — Interactive Calendar Demo

Quick demo that shows world festivals arranged by month. Built to run locally without any server.

How to run
- Open `index.html` in your browser (double-click or drag to browser). No server required.

Features
- Month view (Jan → Dec) with mini festival cards
- Hover tooltip shows the festival's country
- Click a card to open a slide-in detail panel (name, bilingual title, country flag, description)
- Filters: country dropdown, month selector, search
- Language toggle (English / 中文)
- Light/Dark theme toggle
- LocalStorage remembers last used language, theme, and filters

Files
- `index.html` — page layout
- `style.css` — styles, animations & responsive rules
- `script.js` — client-side logic and rendering
- `festivals.json` — sample dataset

Notes about images
- The demo uses external image URLs (Unsplash/flagcdn) — if you are offline or blocked from external hosts some images may fail to load.
- The app now has graceful fallbacks: card images and the detail panel will display an SVG placeholder when an image fails to load.

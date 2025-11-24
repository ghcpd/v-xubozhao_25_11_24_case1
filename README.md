# World Festivals Calendar

Simple client-side demo showcasing world festivals per month. Built with vanilla HTML/CSS/JS and a small JSON dataset.

Features
- Month-based calendar (January → December)
- Festival cards with image placeholder, hover tooltip for country
- Click a card to view details in a slide-in panel (English/中文 name & description)
- Client-side filters: country, month, and search
- Language toggle (English / 中文)
- Light/Dark theme with persistence in localStorage
- Responsive layout and basic animations

Running locally
1. Start a local HTTP server from this folder. Example (PowerShell):

   C:/Users/v-xubozhao/AppData/Local/Programs/Python/Python313/python.exe -m http.server 8080 --bind 127.0.0.1

2. Open http://127.0.0.1:8080/ in your browser.

Notes
- The app fetches `festivals.json`. If you update the dataset, reload the page.
- Preferences (language, theme, selected month/country) are saved in localStorage.

Next steps / improvements
- Add real images or flag icons per festival
- Add animations (confetti) when opening detail panel
- Provide month navigation and keyboard accessibility refinements
- Internationalize full UI strings (labels, placeholders)

Developer
GitHub Copilot

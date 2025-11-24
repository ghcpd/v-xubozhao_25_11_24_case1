# Festivals Calendar

A minimal interactive front-end that displays world festivals by month, with filters, language toggle (EN/中文), and theme (light/dark), plus a slide-in detail panel.

How to run:
1. Open `index.html` in your browser OR run a local static server (recommended) to avoid file:// fetch limitations.
	 - Python 3 (port 5000):
		 ```pwsh
		 # from your project folder (PowerShell)
		 python -m http.server 5000
		 # or if you use the py launcher on Windows
		 py -3 -m http.server 5000
		 ```
	 - Node (http-server) (port 5000, one-time run):
		 ```pwsh
		 npx http-server -p 5000
		 ```
	 - Node (http-server) (global install):
		 ```pwsh
		 npm i -g http-server
		 http-server -p 5000
		 ```
	 - VS Code Live Server: change port in the Live Server settings to `5000`, then open the folder and start Live Server.

2. Open http://localhost:5000 in your browser.

Notes:
- If your browser blocks fetch for `file://` paths, using a local server avoids that restriction.
- If port 5000 is already in use you can pick a different port.
- If you're behind a firewall or restricted environment, make sure port 5000 is allowed.

Optional — npm (project-local http-server):
1. Install dev dependencies:
	```pwsh
	npm install
	```
2. Start the local server on port 5000 (as defined in `package.json`):
	```pwsh
	npm start
	```

PowerShell helper script:
```pwsh
./serve.ps1
```
This script will try to run a Python server on port 5000 and fallback to `npx http-server -p 5000` if Python is not available.

Features:
- Month view with festival cards
- Hover tooltip showing the country
- Click a card to open a detail panel with images and descriptions (English & Chinese)
- Search, country filter, and month selector
- Light/Dark theme toggle and language toggle
- Last settings (language, theme, filters) saved in `localStorage`

Notes:
- This is a static project; make sure `festivals.json` is accessible from the same folder.
- Images are external (Unsplash); network access is required to load them.

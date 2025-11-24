You are a front-end developer working for a travel & culture startup.
The company wants to build an interactive web calendar that showcases world festivals by month — users can explore festivals visually, filter by country, and switch between languages.

You will receive the dataset: festivals.json.

Requirements
1. Calendar Display
    Create a month-based view (January → December).
    Each month shows small festival cards (image + festival name).
    Hovering on a card displays a short tooltip with the country.

2. Festival Detail Panel
    Clicking a card opens a slide-in panel or modal showing:
        Festival name (English + Chinese)
        Country flag or name
        Description
        Image
    Optional: include a small background animation (e.g., confetti or fade).

3. Filters & Search
    Add:
        A country dropdown filter
        A month selector
        A search bar (by name or keyword)
    Filtering should be instant and client-side (no reload).

4. Language Toggle
    Add an English / 中文 toggle; all text should update dynamically.

5. Theme Mode
    Add a light/dark mode switch (with transition animation).

6. Bonus (Optional)
    Animated transitions when switching months or opening panels.
    Responsive layout (desktop: 4×3, mobile: vertical scroll).
    Save last used language, theme, and filters in localStorage.

💾 Deliverables
    index.html, style.css, script.js (or any framework)
    festivals.json dynamically loaded
    The project should be runnable locally in a browser
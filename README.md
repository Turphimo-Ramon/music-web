# Soundlog — Music Mood Journal

A web application to log songs and track your music mood over time.

## Files
- `index.html`    — Page structure and form (HTML)
- `style.css`     — All styling and layout (CSS)
- `app.js`        — Interactivity, localStorage, filtering (JavaScript)
- `save_entry.php`— Server-side save/read/delete of entries (PHP)
- `data/`         — Auto-created folder; stores `entries.json`

## Setup (Local with PHP)
1. Place all files in a folder on a PHP-enabled server (e.g. XAMPP/WAMP/MAMP `htdocs`).
2. Open `http://localhost/music-mood-journal/index.html` in your browser.
3. Entries are saved both in `localStorage` (browser) and `data/entries.json` (server).

## Setup (Static / No PHP)
Open `index.html` directly in a browser.  
Everything works via localStorage — PHP submission will silently fail, which is expected.

## Technologies Used
| Tech       | Role |
|------------|------|
| HTML5      | Page structure, semantic markup, form elements |
| CSS3       | Dark theme, layout (Grid/Flex), animations, responsive design |
| JavaScript | Mood selection, localStorage, filtering, toast notifications |
| PHP        | POST handler, input validation/sanitisation, JSON file storage |
# music-web

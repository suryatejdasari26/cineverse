# 🎬 CineVerse – Premium Movie Discovery Platform

> Netflix + IMDb + JustWatch — all in one. No backend, no database. Just live APIs.

![CineVerse](https://img.shields.io/badge/CineVerse-Movie%20Platform-e50914?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48dGV4dCB5PSIuOWVtIiBmb250LXNpemU9IjkwIj7wn46UPCB0ZXh0Pjwvc3ZnPg==)
![No Backend](https://img.shields.io/badge/No%20Backend-Pure%20APIs-00d4ff?style=for-the-badge)
![TMDB](https://img.shields.io/badge/TMDB-API%20Powered-01b4e4?style=for-the-badge)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎭 Hero Slider | Auto-advancing full-screen hero with trending movies |
| 🔥 Trending | Live trending movies from TMDB |
| 🎬 Now Playing  | Currently in cinemas |
| 📅 Coming Soon | Upcoming releases |
| ⭐ Top Rated | All-time greats |
| 📺 OTT Filter | Filter popular movies by Netflix, Prime, Disney+ etc. |
| 🔍 Live Search | Instant search with poster suggestions |
| 🎯 Advanced Filters | Genre, Language, Year, Rating, Sort |
| ♾️ Infinite Scroll | Auto-load more on scroll |
| 🎭 Movie Detail | Banner, trailer, cast, crew, OTT availability |
| 📊 Ratings | TMDb + IMDb + Metascore |
| 📡 OTT Availability | Where to stream (TMDB watch providers) |
| ⭐ Reviews | Write & rate movies (localStorage) |
| 📋 Watchlist | Add/remove movies (localStorage) |
| ❤️ Favorites | Favorite movies (localStorage) |
| 🕐 Recently Viewed | Auto-tracks viewed movies |
| 👤 User Auth | Register/Login (localStorage) |
| 🌙 Dark/Light Mode | Toggle with persistence |
| 📱 Responsive | Mobile, tablet, desktop |
| ⚡ PWA Ready | Installable as an app |
| 🖱️ Custom Cursor | Glowing red cursor with ring |
| 💀 Skeletons | Loading skeleton cards |
| 🎭 Glassmorphism | Premium dark glassmorphism UI |

---

## 🚀 Quick Start

### 1. Get API Keys (Free)

**TMDB API Key** (required):
1. Go to [themoviedb.org](https://www.themoviedb.org/signup) → Sign up (free)
2. Profile → Settings → API → Request an API key (Developer)
3. Copy your **API Key (v3 auth)**

**OMDb API Key** (optional, for IMDb/Metascore ratings):
1. Go to [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx)
2. Choose **FREE** tier (1000 requests/day)
3. Check your email for the key

### 2. Add Your API Keys

Open `js/api.js` and replace:
```js
const CONFIG = {
  TMDB_API_KEY: 'YOUR_TMDB_API_KEY_HERE',  // ← paste here
  OMDB_KEY: 'YOUR_OMDB_KEY_HERE',           // ← paste here
  // ...
};
```

### 3. Open in Browser

Simply open `index.html` in any modern browser:
- **Windows**: Double-click `index.html`
- **VS Code**: Right-click → "Open with Live Server"
- **Chrome**: Drag & drop `index.html` into browser

> ⚠️ **CORS Note**: TMDB API allows browser requests. If you see CORS errors, use VS Code Live Server or any local server.

---

## 📁 Project Structure

```
cineverse/
├── index.html          # Main app (all pages SPA)
├── manifest.json       # PWA manifest
├── css/
│   └── style.css       # All styles (Netflix dark theme)
├── js/
│   ├── api.js          # TMDB + OMDb API services
│   ├── store.js        # Auth, Watchlist, Favorites (localStorage)
│   ├── ui.js           # UI builders (cards, toasts, etc.)
│   └── app.js          # Router, pages, business logic
└── README.md
```

---

## 🎨 Design System

| Token | Value | Use |
|-------|-------|-----|
| `--accent-red` | `#e50914` | Netflix red — CTAs, highlights |
| `--accent-gold` | `#f5c518` | IMDb gold — ratings |
| `--accent-blue` | `#00d4ff` | Neon blue — OTT badges |
| `--bg-primary` | `#0a0a0f` | Main background |
| `--bg-card` | `#16161e` | Card backgrounds |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | HTML5 (Semantic) |
| Styling | Vanilla CSS (Custom Properties) |
| Logic | Vanilla JavaScript (ES6+) |
| Movie Data | [TMDB API v3](https://developers.themoviedb.org/3) |
| Ratings | [OMDb API](https://www.omdbapi.com/) |
| OTT Data | TMDB Watch Providers (same source as JustWatch) |
| User Data | Browser localStorage |
| Fonts | Google Fonts (Inter + Bebas Neue) |

---

## 📡 API Endpoints Used

| Endpoint | Purpose |
|----------|---------|
| `/trending/movie/week` | Hero slider + Trending carousel |
| `/movie/now_playing` | Now Playing section |
| `/movie/upcoming` | Coming Soon section |
| `/movie/top_rated` | Top Rated section |
| `/movie/popular` | OTT Popular section |
| `/movie/{id}?append_to_response=credits,videos,similar,watch/providers` | Full movie detail |
| `/search/movie` | Search by title |
| `/search/multi` | Search suggestions |
| `/discover/movie` | Advanced filter/discover |
| `/genre/movie/list` | Genre list for filters |

---

## 👤 User Features (localStorage)

All user data is stored in the browser's localStorage:

| Feature | Storage Key |
|---------|------------|
| User accounts | `cv_users` |
| Current session | `cv_user` |
| Watchlist | `cv_watchlist_{userId}` |
| Favorites | `cv_favorites_{userId}` |
| Recently Viewed | `cv_recent_{userId}` |
| Reviews | `cv_reviews_{movieId}` |
| Theme preference | `cv_theme` |

> **Privacy**: All data stays on your device. Nothing is sent to any server.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `/` | Open search |
| `Escape` | Close search/modal |
| `Enter` | Submit search |

---

## 🎬 Supported OTT Platforms

Netflix · Amazon Prime Video · Disney+ · Apple TV+ · Hulu · HBO Max · Peacock · Paramount+ · Starz · Discovery+ · Sony LIV · Zee5 · JioHotstar · Crunchyroll · MUBI

---

## 📱 PWA Installation

1. Open in Chrome
2. Click the install icon in the address bar (or browser menu → "Install CineVerse")
3. Enjoy as a standalone app!

---

## 🔧 Customization

**Change region for OTT availability**: In `js/api.js`, find:
```js
const providers = data['watch/providers']?.results?.IN || data['watch/providers']?.results?.US || {};
```
Change `IN` to your country code (US, GB, CA, AU, etc.)

**Change accent color**: In `css/style.css`:
```css
--accent-red: #e50914;  /* Change to any color */
```

---

## 📄 License

MIT — Free to use, modify, and distribute.

---

*Movie data provided by [The Movie Database (TMDB)](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.*

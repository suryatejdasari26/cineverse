// ============================================================
// CineVerse - API Configuration & Services
// ============================================================

const CONFIG = {
  TMDB_API_KEY: 'fc40a8c28de3ff06ff562d750e5a89c3', // Get free key at themoviedb.org/settings/api
  TMDB_BASE: 'https://api.themoviedb.org/3',
  TMDB_IMG_BASE: 'https://image.tmdb.org/t/p/',
  OMDB_KEY: 'PASTE_YOUR_OMDB_KEY_HERE',  // Get free key at omdbapi.com/apikey.aspx (optional)
  OMDB_BASE: 'https://www.omdbapi.com/',
};

// ── Image helpers ──────────────────────────────────────────
const IMG = {
  poster: (path, size = 'w500') => path ? `${CONFIG.TMDB_IMG_BASE}${size}${path}` : null,
  backdrop: (path, size = 'w1280') => path ? `${CONFIG.TMDB_IMG_BASE}${size}${path}` : null,
  profile: (path, size = 'w185') => path ? `${CONFIG.TMDB_IMG_BASE}${size}${path}` : null,
  logo: (path, size = 'w92') => path ? `${CONFIG.TMDB_IMG_BASE}${size}${path}` : null,
};

// ── Fetch with error handling ──────────────────────────────
async function apiFetch(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    console.error('API Error:', url, e);
    return null;
  }
}

// ── TMDB API Service ───────────────────────────────────────
const TMDB = {
  url: (endpoint, params = {}) => {
    const p = new URLSearchParams({ api_key: CONFIG.TMDB_API_KEY, ...params });
    return `${CONFIG.TMDB_BASE}${endpoint}?${p}`;
  },

  trending: (mediaType = 'movie', timeWindow = 'week') =>
    apiFetch(TMDB.url(`/trending/${mediaType}/${timeWindow}`)),

  nowPlaying: (page = 1) =>
    apiFetch(TMDB.url('/movie/now_playing', { page })),

  upcoming: (page = 1) =>
    apiFetch(TMDB.url('/movie/upcoming', { page })),

  topRated: (page = 1) =>
    apiFetch(TMDB.url('/movie/top_rated', { page })),

  popular: (page = 1) =>
    apiFetch(TMDB.url('/movie/popular', { page })),

  movieDetail: (id) =>
    apiFetch(TMDB.url(`/movie/${id}`, { append_to_response: 'credits,videos,similar,recommendations,watch/providers,release_dates' })),

  search: (query, page = 1) =>
    apiFetch(TMDB.url('/search/multi', { query, page, include_adult: false })),

  searchMovies: (query, page = 1) =>
    apiFetch(TMDB.url('/search/movie', { query, page })),

  searchPerson: (query, page = 1) =>
    apiFetch(TMDB.url('/search/person', { query, page })),

  discover: (params = {}) =>
    apiFetch(TMDB.url('/discover/movie', params)),

  genres: () =>
    apiFetch(TMDB.url('/genre/movie/list')),

  personDetail: (id) =>
    apiFetch(TMDB.url(`/person/${id}`, { append_to_response: 'movie_credits' })),

  watchProviders: (movieId, region = 'IN') =>
    apiFetch(TMDB.url(`/movie/${movieId}/watch/providers`)),

  // Trending TV
  trendingTV: () =>
    apiFetch(TMDB.url('/trending/tv/week')),
};

// ── OMDb Service ───────────────────────────────────────────
const OMDB = {
  byTitle: (title, year) => {
    const params = new URLSearchParams({ apikey: CONFIG.OMDB_KEY, t: title });
    if (year) params.append('y', year);
    return apiFetch(`${CONFIG.OMDB_BASE}?${params}`);
  },
  byImdbId: (imdbId) =>
    apiFetch(`${CONFIG.OMDB_BASE}?apikey=${CONFIG.OMDB_KEY}&i=${imdbId}`),
};

// ── OTT Platform Definitions (with deep-link search URLs) ──
// url(title) builds a search link for that movie on the platform
const OTT_PLATFORMS = {

  // ── Global Streaming ──────────────────────────────────────
  8: {
    name: 'Netflix',
    color: '#E50914',
    url: (t) => `https://www.netflix.com/search?q=${encodeURIComponent(t)}`,
  },
  9: {
    name: 'Prime Video',
    color: '#00A8E0',
    url: (t) => `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(t)}`,
  },
  337: {
    name: 'Disney+',
    color: '#113CCF',
    url: (t) => `https://www.disneyplus.com/search/${encodeURIComponent(t)}`,
  },
  350: {
    name: 'Apple TV+',
    color: '#555555',
    url: (t) => `https://tv.apple.com/search?term=${encodeURIComponent(t)}`,
  },
  15: {
    name: 'Hulu',
    color: '#1CE783',
    url: (t) => `https://www.hulu.com/search?q=${encodeURIComponent(t)}`,
  },
  384: {
    name: 'Max (HBO)',
    color: '#761AE3',
    url: (t) => `https://www.max.com/search?q=${encodeURIComponent(t)}`,
  },

  // ── Google TV ─────────────────────────────────────────────
  3: {
    name: 'Google TV',
    color: '#4285F4',
    url: (t) => `https://tv.google/search/?q=${encodeURIComponent(t)}`,
  },
  1796: {
    name: 'Google TV',
    color: '#4285F4',
    url: (t) => `https://tv.google/search/?q=${encodeURIComponent(t)}`,
  },

  // ── Other Global ──────────────────────────────────────────
  531: {
    name: 'Paramount+',
    color: '#0064FF',
    url: (t) => `https://www.paramountplus.com/search/${encodeURIComponent(t)}/`,
  },
  37: {
    name: 'Peacock',
    color: '#F4B512',
    url: (t) => `https://www.peacocktv.com/search?q=${encodeURIComponent(t)}`,
  },
  386: {
    name: 'Peacock Premium',
    color: '#F4B512',
    url: (t) => `https://www.peacocktv.com/search?q=${encodeURIComponent(t)}`,
  },
  283: {
    name: 'Crunchyroll',
    color: '#F47521',
    url: (t) => `https://www.crunchyroll.com/search?q=${encodeURIComponent(t)}`,
  },
  43: {
    name: 'Starz',
    color: '#AAAAAA',
    url: (t) => `https://www.starz.com/us/en/search?q=${encodeURIComponent(t)}`,
  },
  521: {
    name: 'Discovery+',
    color: '#0072CE',
    url: (t) => `https://www.discoveryplus.com/search?q=${encodeURIComponent(t)}`,
  },
  257: {
    name: 'fuboTV',
    color: '#E0151B',
    url: (t) => `https://www.fubo.tv/welcome/search?q=${encodeURIComponent(t)}`,
  },
  11: {
    name: 'MUBI',
    color: '#1D1D1B',
    url: (t) => `https://mubi.com/search/${encodeURIComponent(t)}`,
  },
  188: {
    name: 'YouTube Premium',
    color: '#FF0000',
    url: (t) => `https://www.youtube.com/results?search_query=${encodeURIComponent(t)}`,
  },
  192: {
    name: 'YouTube',
    color: '#FF0000',
    url: (t) => `https://www.youtube.com/results?search_query=${encodeURIComponent(t)}`,
  },

  // ── Indian Platforms ──────────────────────────────────────
  122: {
    name: 'JioHotstar',
    color: '#1F80E0',
    url: (t) => `https://www.hotstar.com/in/search?q=${encodeURIComponent(t)}`,
  },
  237: {
    name: 'Sony LIV',
    color: '#004B87',
    url: (t) => `https://www.sonyliv.com/search?keyword=${encodeURIComponent(t)}`,
  },
  232: {
    name: 'Zee5',
    color: '#8B2BE2',
    url: (t) => `https://www.zee5.com/search?q=${encodeURIComponent(t)}`,
  },
};

// ── Genre map (TMDB IDs) ───────────────────────────────────
const GENRE_MAP = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
  53: 'Thriller', 10752: 'War', 37: 'Western',
};

// ── Language map ───────────────────────────────────────────
const LANG_MAP = {
  en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu',
  ml: 'Malayalam', kn: 'Kannada', mr: 'Marathi', bn: 'Bengali',
  fr: 'French', es: 'Spanish', de: 'German', ja: 'Japanese',
  ko: 'Korean', zh: 'Chinese', it: 'Italian', pt: 'Portuguese',
};

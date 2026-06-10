// ============================================================
// CineVerse - Auth, Watchlist & User Data (localStorage)
// ============================================================

// ── Storage keys ───────────────────────────────────────────
const KEYS = {
  USERS: 'cv_users',
  CURRENT_USER: 'cv_user',
  WATCHLIST: (uid) => `cv_watchlist_${uid}`,
  FAVORITES: (uid) => `cv_favorites_${uid}`,
  WATCHED: (uid) => `cv_watched_${uid}`,
  RECENTLY_VIEWED: (uid) => `cv_recent_${uid}`,
  REVIEWS: (mid) => `cv_reviews_${mid}`,
  THEME: 'cv_theme',
};

// ── Auth ───────────────────────────────────────────────────
const Auth = {
  getUsers: () => JSON.parse(localStorage.getItem(KEYS.USERS) || '[]'),
  saveUsers: (u) => localStorage.setItem(KEYS.USERS, JSON.stringify(u)),
  getCurrent: () => JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || 'null'),
  setCurrent: (u) => localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(u)),
  logout: () => localStorage.removeItem(KEYS.CURRENT_USER),

  register: (name, email, password) => {
    const users = Auth.getUsers();
    if (users.find(u => u.email === email)) return { error: 'Email already registered' };
    const user = {
      id: Date.now().toString(),
      name,
      email,
      password: btoa(password), // simple obfuscation (not real security)
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    Auth.saveUsers(users);
    const { password: _, ...safe } = user;
    Auth.setCurrent(safe);
    return { user: safe };
  },

  login: (email, password) => {
    const users = Auth.getUsers();
    const user = users.find(u => u.email === email && u.password === btoa(password));
    if (!user) return { error: 'Invalid email or password' };
    const { password: _, ...safe } = user;
    Auth.setCurrent(safe);
    return { user: safe };
  },

  updateProfile: (updates) => {
    const current = Auth.getCurrent();
    if (!current) return;
    const users = Auth.getUsers();
    const idx = users.findIndex(u => u.id === current.id);
    if (idx === -1) return;
    Object.assign(users[idx], updates);
    Auth.saveUsers(users);
    const { password: _, ...safe } = users[idx];
    Auth.setCurrent(safe);
    return safe;
  },
};

// ── Watchlist ──────────────────────────────────────────────
const Watchlist = {
  get: (uid) => JSON.parse(localStorage.getItem(KEYS.WATCHLIST(uid)) || '[]'),
  save: (uid, items) => localStorage.setItem(KEYS.WATCHLIST(uid), JSON.stringify(items)),

  add: (uid, movie) => {
    const list = Watchlist.get(uid);
    if (!list.find(m => m.id === movie.id)) {
      list.unshift({ ...movie, addedAt: new Date().toISOString() });
      Watchlist.save(uid, list);
      return true;
    }
    return false;
  },

  remove: (uid, movieId) => {
    const list = Watchlist.get(uid).filter(m => m.id !== movieId);
    Watchlist.save(uid, list);
  },

  has: (uid, movieId) => Watchlist.get(uid).some(m => m.id === movieId),
};

// ── Favorites ──────────────────────────────────────────────
const Favorites = {
  get: (uid) => JSON.parse(localStorage.getItem(KEYS.FAVORITES(uid)) || '[]'),
  save: (uid, items) => localStorage.setItem(KEYS.FAVORITES(uid), JSON.stringify(items)),

  add: (uid, movie) => {
    const list = Favorites.get(uid);
    if (!list.find(m => m.id === movie.id)) {
      list.unshift({ ...movie, addedAt: new Date().toISOString() });
      Favorites.save(uid, list);
      return true;
    }
    return false;
  },

  remove: (uid, movieId) => {
    const list = Favorites.get(uid).filter(m => m.id !== movieId);
    Favorites.save(uid, list);
  },

  has: (uid, movieId) => Favorites.get(uid).some(m => m.id === movieId),

  toggle: (uid, movie) => {
    if (Favorites.has(uid, movie.id)) {
      Favorites.remove(uid, movie.id);
      return false;
    } else {
      Favorites.add(uid, movie);
      return true;
    }
  },
};

// ── Watched List ───────────────────────────────────────────
const Watched = {
  get: (uid) => JSON.parse(localStorage.getItem(KEYS.WATCHED(uid)) || '[]'),
  save: (uid, items) => localStorage.setItem(KEYS.WATCHED(uid), JSON.stringify(items)),

  add: (uid, movie) => {
    const list = Watched.get(uid);
    if (!list.find(m => m.id === movie.id)) {
      list.unshift({ ...movie, watchedAt: new Date().toISOString() });
      Watched.save(uid, list);
      return true;
    }
    return false;
  },

  remove: (uid, movieId) => {
    const list = Watched.get(uid).filter(m => m.id !== movieId);
    Watched.save(uid, list);
  },

  has: (uid, movieId) => Watched.get(uid).some(m => m.id === movieId),

  toggle: (uid, movie) => {
    if (Watched.has(uid, movie.id)) {
      Watched.remove(uid, movie.id);
      return false;
    } else {
      Watched.add(uid, movie);
      return true;
    }
  },
};

// ── Recently Viewed ────────────────────────────────────────
const RecentlyViewed = {
  get: (uid) => JSON.parse(localStorage.getItem(KEYS.RECENTLY_VIEWED(uid)) || '[]'),
  
  add: (uid, movie) => {
    let list = RecentlyViewed.get(uid).filter(m => m.id !== movie.id);
    list.unshift({ ...movie, viewedAt: new Date().toISOString() });
    list = list.slice(0, 20); // keep last 20
    localStorage.setItem(KEYS.RECENTLY_VIEWED(uid), JSON.stringify(list));
  },
};

// ── Reviews ────────────────────────────────────────────────
const Reviews = {
  get: (movieId) => JSON.parse(localStorage.getItem(KEYS.REVIEWS(movieId)) || '[]'),
  save: (movieId, reviews) => localStorage.setItem(KEYS.REVIEWS(movieId), JSON.stringify(reviews)),

  add: (movieId, user, rating, comment) => {
    const reviews = Reviews.get(movieId);
    // One review per user per movie
    const existing = reviews.findIndex(r => r.userId === user.id);
    const review = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    if (existing > -1) {
      reviews[existing] = review;
    } else {
      reviews.unshift(review);
    }
    Reviews.save(movieId, reviews);
    return review;
  },

  delete: (movieId, reviewId, userId) => {
    const reviews = Reviews.get(movieId).filter(r => !(r.id === reviewId && r.userId === userId));
    Reviews.save(movieId, reviews);
  },

  getUserReview: (movieId, userId) => Reviews.get(movieId).find(r => r.userId === userId),

  getStats: (movieId) => {
    const reviews = Reviews.get(movieId);
    if (!reviews.length) return null;
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    const dist = {};
    for (let i = 1; i <= 10; i++) dist[i] = 0;
    reviews.forEach(r => dist[Math.round(r.rating)]++);
    return { average: avg.toFixed(1), count: reviews.length, distribution: dist };
  },
};

// ── Theme ──────────────────────────────────────────────────
const Theme = {
  get: () => localStorage.getItem(KEYS.THEME) || 'dark',
  set: (t) => {
    localStorage.setItem(KEYS.THEME, t);
    document.body.classList.toggle('light-mode', t === 'light');
  },
  toggle: () => {
    const current = Theme.get();
    Theme.set(current === 'dark' ? 'light' : 'dark');
    return Theme.get();
  },
};

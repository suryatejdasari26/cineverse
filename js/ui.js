// ============================================================
// CineVerse - UI Utilities & Component Builders
// ============================================================

// ── Toast Notifications ────────────────────────────────────
function showToast(message, type = 'info', duration = 3500) {
  const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span style="font-size:1rem;font-weight:700">${icons[type]}</span>
    <span>${message}</span>
  `;
  document.getElementById('toast-container').appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

// ── Debounce ───────────────────────────────────────────────
function debounce(fn, delay = 400) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ── Format Helpers ─────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return 'TBA';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatYear(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).getFullYear();
}

function formatRuntime(minutes) {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

function formatNumber(n) {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
}

function starRating(score, max = 10) {
  const stars = Math.round((score / max) * 5);
  return '★'.repeat(stars) + '☆'.repeat(5 - stars);
}

function getGenreNames(ids = []) {
  return ids.map(id => GENRE_MAP[id]).filter(Boolean).slice(0, 3);
}

// ── Skeleton Cards ─────────────────────────────────────────
function createSkeletonCard() {
  return `
    <div class="skeleton-card">
      <div class="skeleton skeleton-poster"></div>
      <div class="skeleton skeleton-text" style="width:80%"></div>
      <div class="skeleton skeleton-text skeleton-text-short"></div>
    </div>
  `;
}

function renderSkeletons(container, count = 6) {
  container.innerHTML = Array(count).fill(createSkeletonCard()).join('');
}

// ── Movie Card Builder ─────────────────────────────────────
function createMovieCard(movie, opts = {}) {
  const title = movie.title || movie.name || 'Unknown';
  const year = formatYear(movie.release_date || movie.first_air_date);
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;
  const poster = IMG.poster(movie.poster_path);
  const genreNames = getGenreNames(movie.genre_ids || []);

  const card = document.createElement('div');
  card.className = 'movie-card clickable';
  card.dataset.movieId = movie.id;

  card.innerHTML = `
    ${rating ? `<div class="movie-card-rating">⭐ ${rating}</div>` : ''}
    ${poster
      ? `<img class="movie-card-poster" src="${poster}" alt="${title}" loading="lazy" onerror="this.parentElement.querySelector('.no-poster-fallback')?.classList.remove('hidden');this.classList.add('hidden')">`
      : ''
    }
    <div class="no-poster${poster ? ' hidden' : ''} no-poster-fallback">
      <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
      <span>No Image</span>
    </div>
    <div class="movie-card-overlay">
      ${genreNames.map(g => `<span class="genre-tag" style="font-size:0.65rem;padding:2px 8px">${g}</span>`).join('')}
      <div class="movie-card-title" style="margin-top:6px">${title}</div>
      <div class="movie-card-meta">${year}</div>
      <div class="movie-card-actions">
        <button class="card-btn card-btn-primary" onclick="event.stopPropagation();navigateToDetail(${movie.id})">
          <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"/></svg>
          Details
        </button>
        <button class="card-btn card-btn-secondary watchlist-btn" data-id="${movie.id}" onclick="event.stopPropagation();quickWatchlist(${JSON.stringify(movie).replace(/"/g, '&quot;')})">+</button>
      </div>
    </div>
    <div class="movie-card-bottom">
      <div class="movie-card-title">${title}</div>
      <div class="movie-card-meta">${year}${genreNames[0] ? ` · ${genreNames[0]}` : ''}</div>
    </div>
  `;

  card.addEventListener('click', () => navigateToDetail(movie.id));
  setTimeout(() => updateCardWatchlistBtn(card, movie.id), 0);
  return card;
}

function updateCardWatchlistBtn(card, movieId) {
  const user = Auth.getCurrent();
  const btn = card.querySelector('.watchlist-btn');
  if (!btn) return;
  if (user && Watchlist.has(user.id, movieId)) {
    btn.textContent = '✓';
    btn.style.background = 'rgba(0,200,100,0.2)';
    btn.style.borderColor = '#00c864';
    btn.style.color = '#00c864';
  } else {
    btn.textContent = '+';
    btn.style.background = '';
    btn.style.borderColor = '';
    btn.style.color = '';
  }
}

function quickWatchlist(movie) {
  const user = Auth.getCurrent();
  if (!user) { showToast('Sign in to add to watchlist', 'info'); navigateTo('auth'); return; }
  if (Watchlist.has(user.id, movie.id)) {
    Watchlist.remove(user.id, movie.id);
    showToast('Removed from Watchlist', 'info');
  } else {
    Watchlist.add(user.id, movie);
    showToast('Added to Watchlist ✓', 'success');
  }
  document.querySelectorAll(`.watchlist-btn[data-id="${movie.id}"]`).forEach(btn => {
    const card = btn.closest('.movie-card');
    if (card) updateCardWatchlistBtn(card, movie.id);
  });
}

// ── Render carousel ────────────────────────────────────────
function renderCarousel(containerId, movies, wrapId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  if (!movies || !movies.length) {
    container.innerHTML = '<p class="text-muted" style="padding:20px">No movies found</p>';
    return;
  }
  movies.forEach(m => container.appendChild(createMovieCard(m)));

  const wrap = document.getElementById(wrapId);
  if (wrap) {
    wrap.querySelector('.carousel-prev')?.addEventListener('click', () => {
      container.scrollBy({ left: -600, behavior: 'smooth' });
    });
    wrap.querySelector('.carousel-next')?.addEventListener('click', () => {
      container.scrollBy({ left: 600, behavior: 'smooth' });
    });
  }
}

// ── Render grid (vertical) ─────────────────────────────────
function renderGrid(container, movies, append = false) {
  if (!container) return;
  if (!append) container.innerHTML = '';
  if (!movies || !movies.length) {
    if (!append) container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🎬</div><div class="empty-state-text">No movies found</div></div>';
    return;
  }
  movies.forEach(m => {
    const card = createMovieCard(m);
    container.appendChild(card);
  });
}

// ── Scroll animation observer ──────────────────────────────
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')),
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );
  document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));
}

// ── Stars HTML ─────────────────────────────────────────────
function starsHTML(rating, max = 10) {
  const filled = Math.round((rating / max) * 5);
  return Array.from({ length: 5 }, (_, i) =>
    `<span style="color:${i < filled ? 'var(--accent-gold)' : 'var(--border)'}">★</span>`
  ).join('');
}

// ── Number rating to visual ─────────────────────────────────
function ratingColor(r) {
  if (r >= 8) return '#00c864';
  if (r >= 6) return 'var(--accent-gold)';
  if (r >= 4) return '#ff9900';
  return 'var(--accent-red)';
}

// ── OTT Provider card (clickable deep-link) ────────────────
// movieTitle is passed so the platform's search URL is pre-filled with the movie name
function renderOTTCard(provider, type, movieTitle) {
  const info = OTT_PLATFORMS[provider.provider_id] || {};
  const typeLabels = { flatrate: 'Stream', buy: 'Buy', rent: 'Rent', free: 'Free' };
  const logo = provider.logo_path ? IMG.logo(provider.logo_path) : '';
  const watchUrl = info.url ? info.url(movieTitle || provider.provider_name) : '#';
  const platformColor = info.color || '#444444';
  const shortName = provider.provider_name.substring(0, 3).toUpperCase();

  return `
    <a href="${watchUrl}"
       target="_blank"
       rel="noopener noreferrer"
       class="ott-card"
       title="Watch '${(movieTitle || '').replace(/'/g, "&#39;")}' on ${provider.provider_name}">
      <div class="ott-logo-wrap" style="--ott-bg:${platformColor}">
        ${logo
          ? `<img src="${logo}" alt="${provider.provider_name}"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
          : ''
        }
        <div class="ott-logo-fallback" style="${logo ? 'display:none;' : ''}background:${platformColor}">
          ${shortName}
        </div>
      </div>
      <div class="ott-card-name">${provider.provider_name}</div>
      <span class="ott-type-badge ott-type-${type}">${typeLabels[type] || type}</span>
      <div class="ott-watch-now">Watch Now ↗</div>
    </a>
  `;
}

// ── Cast card ──────────────────────────────────────────────
function renderCastCard(person) {
  const photo = person.profile_path ? IMG.profile(person.profile_path) : null;
  return `
    <div class="cast-card clickable" onclick="handleCastClick(${person.id})">
      ${photo
        ? `<img class="cast-photo" src="${photo}" alt="${person.name}" loading="lazy">`
        : `<div class="no-photo">👤</div>`
      }
      <div class="cast-name">${person.name}</div>
      <div class="cast-role">${(person.character || person.job || '').substring(0, 20)}</div>
    </div>
  `;
}

// ── Review card ────────────────────────────────────────────
function renderReviewCard(review, currentUserId, movieId) {
  const initials = review.userName.charAt(0).toUpperCase();
  const canDelete = review.userId === currentUserId;
  return `
    <div class="review-card">
      <div class="review-header">
        <div class="review-avatar">${initials}</div>
        <div>
          <div class="review-name">${review.userName}</div>
          <div class="review-date">${formatDate(review.createdAt)}</div>
        </div>
        <div class="review-stars">${starsHTML(review.rating, 10)} <span style="color:var(--accent-gold);font-weight:700;margin-left:4px">${review.rating}/10</span></div>
      </div>
      <div class="review-text">${review.comment}</div>
      ${canDelete ? `<button onclick="deleteReview('${movieId}','${review.id}')" style="margin-top:10px;font-size:0.75rem;color:var(--text-muted);padding:4px 8px;border:1px solid var(--border);border-radius:4px;transition:var(--transition)" onmouseover="this.style.color='var(--accent-red)'" onmouseout="this.style.color='var(--text-muted)'">Delete</button>` : ''}
    </div>
  `;
}

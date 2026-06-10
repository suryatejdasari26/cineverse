// ============================================================
// CineVerse - Router & Page Navigation
// ============================================================

// Current state
let currentPage = 'home';
let currentMovieId = null;
let searchPage = 1;
let searchQuery = '';
let isLoadingMore = false;
let hasMoreResults = true;
let activeFilters = {
  genres: [],
  language: '',
  yearMin: 1900,
  yearMax: new Date().getFullYear() + 2,
  ratingMin: 0,
  runtime: '',
  sortBy: 'popularity.desc',
};

// ── Navigate to a page ─────────────────────────────────────
function navigateTo(page, params = {}) {
  // Hide all pages
  document.getElementById('home-page')?.classList.remove('active');
  document.getElementById('search-page')?.classList.remove('visible');
  document.getElementById('detail-page')?.classList.remove('visible');
  document.getElementById('auth-page')?.classList.remove('visible');
  document.getElementById('profile-page')?.classList.remove('visible');

  document.getElementById('home-page')?.classList.add('hidden');
  document.getElementById('search-page')?.classList.remove('visible');

  currentPage = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Nav link active state
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.querySelector(`.nav-link[data-page="${page}"]`)?.classList.add('active');

  switch (page) {
    case 'home':
      document.getElementById('home-page').classList.remove('hidden');
      document.getElementById('home-page').classList.add('active');
      break;
    case 'search':
      document.getElementById('search-page').classList.add('visible');
      if (params.query) {
        searchQuery = params.query;
        document.getElementById('search-page-input').value = params.query;
        performSearch(params.query);
      } else {
        loadDiscoverMovies();
      }
      break;
    case 'detail':
      document.getElementById('detail-page').classList.add('visible');
      if (params.id) loadMovieDetail(params.id);
      break;
    case 'auth':
      document.getElementById('auth-page').classList.add('visible');
      if (Auth.getCurrent()) { navigateTo('profile'); return; }
      break;
    case 'profile':
      if (!Auth.getCurrent()) { navigateTo('auth'); return; }
      document.getElementById('profile-page').classList.add('visible');
      loadProfilePage();
      break;
  }
}

function navigateToDetail(movieId) {
  currentMovieId = movieId;
  navigateTo('detail', { id: movieId });
}

// ── Handle back/forward ────────────────────────────────────
window.addEventListener('popstate', (e) => {
  if (e.state?.page) navigateTo(e.state.page, e.state.params || {});
});

// ============================================================
// Home Page
// ============================================================
async function loadHomePage() {
  try {
    // Fetch hero + sections in parallel
    const [trending, nowPlaying, upcoming, topRated, popular] = await Promise.all([
      TMDB.trending('movie', 'week'),
      TMDB.nowPlaying(),
      TMDB.upcoming(),
      TMDB.topRated(),
      TMDB.popular(),
    ]);

    // Hero slider
    if (trending?.results) renderHeroSlider(trending.results.slice(0, 6));

    // Carousels
    if (trending?.results) {
      renderCarousel('trending-grid', trending.results, 'trending-wrap');
      document.getElementById('trending-section')?.classList.add('visible');
    }
    if (nowPlaying?.results) renderCarousel('now-playing-grid', nowPlaying.results, 'now-playing-wrap');
    if (upcoming?.results) renderCarousel('upcoming-grid', upcoming.results, 'upcoming-wrap');
    if (topRated?.results) renderCarousel('top-rated-grid', topRated.results, 'top-rated-wrap');
    if (popular?.results) renderCarousel('popular-grid', popular.results, 'popular-wrap');

    // Fade in sections
    setTimeout(initScrollAnimations, 300);
  } catch (e) {
    console.error('Home load error:', e);
  }
}

// ── Hero Slider ────────────────────────────────────────────
let heroInterval = null;
let heroIndex = 0;
let heroMovies = [];

async function renderHeroSlider(movies) {
  heroMovies = movies.filter(m => m.backdrop_path);
  const container = document.getElementById('hero-slides');
  const indicators = document.getElementById('hero-indicators');
  if (!container) return;

  container.innerHTML = '';
  indicators && (indicators.innerHTML = '');

  heroMovies.forEach((movie, i) => {
    const genreNames = getGenreNames(movie.genre_ids || []);
    const slide = document.createElement('div');
    slide.className = 'hero-slide' + (i === 0 ? ' active' : '');
    slide.innerHTML = `
      <img class="hero-backdrop" src="${IMG.backdrop(movie.backdrop_path)}" alt="${movie.title}" loading="${i === 0 ? 'eager' : 'lazy'}">
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <div class="hero-badge">
          <svg width="10" height="10" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
          Trending Now
        </div>
        <h1 class="hero-title">${movie.title}</h1>
        <div class="hero-meta">
          <span class="hero-rating">⭐ ${movie.vote_average?.toFixed(1) || 'N/A'}</span>
          <span class="hero-year">${formatYear(movie.release_date)}</span>
          ${movie.original_language ? `<span class="hero-year">${LANG_MAP[movie.original_language] || movie.original_language.toUpperCase()}</span>` : ''}
        </div>
        ${genreNames.length ? `<div class="hero-genre-tags">${genreNames.map(g => `<span class="genre-tag">${g}</span>`).join('')}</div>` : ''}
        <p class="hero-overview">${movie.overview || ''}</p>
        <div class="hero-actions">
          <button class="btn-primary" onclick="navigateToDetail(${movie.id})">
            <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"/></svg>
            View Details
          </button>
          <button class="btn-secondary" onclick="quickWatchlist(${JSON.stringify({id: movie.id, title: movie.title, poster_path: movie.poster_path, vote_average: movie.vote_average, release_date: movie.release_date, genre_ids: movie.genre_ids}).replace(/"/g, '&quot;')})">
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
            Watchlist
          </button>
        </div>
      </div>
    `;
    container.appendChild(slide);

    // Indicator dot
    if (indicators) {
      const dot = document.createElement('div');
      dot.className = 'hero-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => setHeroSlide(i));
      indicators.appendChild(dot);
    }
  });

  // Auto-advance
  clearInterval(heroInterval);
  heroInterval = setInterval(() => setHeroSlide((heroIndex + 1) % heroMovies.length), 6000);
}

function setHeroSlide(idx) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  slides.forEach((s, i) => s.classList.toggle('active', i === idx));
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  heroIndex = idx;
}

// ============================================================
// Movie Detail Page
// ============================================================
async function loadMovieDetail(movieId) {
  const user = Auth.getCurrent();

  // Show skeleton
  document.getElementById('detail-page').innerHTML = `
    <div style="padding-top:70px">
      <div class="skeleton" style="width:100%;height:60vh"></div>
      <div style="padding:40px 5%">
        <div class="skeleton" style="height:40px;width:50%;margin-bottom:16px"></div>
        <div class="skeleton" style="height:20px;width:80%;margin-bottom:8px"></div>
        <div class="skeleton" style="height:20px;width:60%"></div>
      </div>
    </div>
  `;
  document.getElementById('detail-page').classList.add('visible');

  const data = await TMDB.movieDetail(movieId);
  if (!data) {
    document.getElementById('detail-page').innerHTML = '<div style="padding:200px 5%;text-align:center"><h2 class="text-muted">Movie not found</h2><button class="btn-secondary" onclick="navigateTo(\'home\')" style="margin-top:16px">Go Home</button></div>';
    return;
  }

  // Track recently viewed
  if (user) {
    RecentlyViewed.add(user.id, {
      id: data.id, title: data.title, poster_path: data.poster_path,
      vote_average: data.vote_average, release_date: data.release_date, genre_ids: data.genres?.map(g => g.id)
    });
  }

  // Fetch OMDb for extra ratings
  const omdbData = await OMDB.byTitle(data.title, formatYear(data.release_date));

  // Extract data
  const trailer = data.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
  const cast = data.credits?.cast?.slice(0, 20) || [];
  const directors = data.credits?.crew?.filter(c => c.job === 'Director') || [];
  const writers = data.credits?.crew?.filter(c => c.job === 'Writer' || c.job === 'Screenplay').slice(0, 3) || [];
  const providers = data['watch/providers']?.results?.IN || data['watch/providers']?.results?.US || {};
  const similar = data.similar?.results?.slice(0, 12) || [];
  const recommendations = data.recommendations?.results?.slice(0, 12) || [];

  const isFav = user ? Favorites.has(user.id, data.id) : false;
  const inWatchlist = user ? Watchlist.has(user.id, data.id) : false;
  const isWatched = user ? Watched.has(user.id, data.id) : false;

  const movieData = {
    id: data.id, title: data.title, poster_path: data.poster_path,
    vote_average: data.vote_average, release_date: data.release_date,
    genre_ids: data.genres?.map(g => g.id)
  };

  // Render full detail page
  document.getElementById('detail-page').innerHTML = `
    <!-- Banner -->
    <div class="detail-banner-wrap">
      ${data.backdrop_path
        ? `<img class="detail-banner" src="${IMG.backdrop(data.backdrop_path, 'original')}" alt="${data.title}">`
        : `<div style="width:100%;height:100%;background:linear-gradient(135deg,#1a1a2e,#16213e)"></div>`
      }
      <div class="detail-banner-overlay"></div>
    </div>

    <!-- Content -->
    <div class="detail-content">
      <div class="detail-grid">
        <!-- Poster column -->
        <div>
          ${data.poster_path
            ? `<img class="detail-poster" src="${IMG.poster(data.poster_path, 'w500')}" alt="${data.title}">`
            : `<div class="detail-poster" style="aspect-ratio:2/3;background:var(--bg-card);display:flex;align-items:center;justify-content:center;font-size:3rem">🎬</div>`
          }
        </div>

        <!-- Info column -->
        <div class="detail-info">
          <h1 class="detail-title">${data.title}</h1>
          ${data.tagline ? `<p class="detail-tagline">"${data.tagline}"</p>` : ''}

          <!-- Ratings row -->
          <div class="detail-meta-row">
            ${data.vote_average ? `
              <div class="detail-rating-imdb">
                <span class="imdb-logo">TMDb</span>
                <span class="imdb-score">${data.vote_average.toFixed(1)}</span>
                <span class="imdb-max">/10</span>
                <span style="font-size:0.75rem;color:var(--text-muted)">(${formatNumber(data.vote_count)})</span>
              </div>
            ` : ''}
            ${omdbData?.imdbRating && omdbData.imdbRating !== 'N/A' ? `
              <div class="detail-rating-imdb">
                <span class="imdb-logo">IMDb</span>
                <span class="imdb-score">${omdbData.imdbRating}</span>
                <span class="imdb-max">/10</span>
              </div>
            ` : ''}
            ${omdbData?.Metascore && omdbData.Metascore !== 'N/A' ? `
              <div style="background:rgba(0,212,255,0.1);border:1px solid rgba(0,212,255,0.3);padding:8px 16px;border-radius:8px;display:flex;align-items:center;gap:6px">
                <span style="background:var(--accent-blue);color:#000;font-weight:900;font-size:0.7rem;padding:2px 5px;border-radius:3px">META</span>
                <span style="font-size:1.1rem;font-weight:800;color:var(--accent-blue)">${omdbData.Metascore}</span>
                <span style="font-size:0.75rem;color:var(--text-muted)">/100</span>
              </div>
            ` : ''}
          </div>

          <!-- Meta items -->
          <div class="detail-meta-row">
            ${data.release_date ? `<span class="detail-meta-item"><svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>${formatDate(data.release_date)}</span>` : ''}
            ${data.runtime ? `<span class="detail-meta-item"><svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>${formatRuntime(data.runtime)}</span>` : ''}
            ${data.original_language ? `<span class="detail-meta-item"><svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"/></svg>${LANG_MAP[data.original_language] || data.original_language?.toUpperCase()}</span>` : ''}
            ${data.status ? `<span class="detail-meta-item" style="background:rgba(0,200,100,0.1);border:1px solid rgba(0,200,100,0.3);padding:4px 10px;border-radius:20px;color:#00c864">${data.status}</span>` : ''}
          </div>

          <!-- Genres -->
          <div class="detail-genres">
            ${(data.genres || []).map(g => `<span class="detail-genre-tag">${g.name}</span>`).join('')}
          </div>

          <!-- Action buttons -->
          <div class="detail-actions">
            ${trailer ? `
              <button class="btn-primary" onclick="openTrailer('${trailer.key}')">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"/></svg>
                Watch Trailer
              </button>
            ` : ''}
            <button class="btn-secondary" id="detail-watchlist-btn" onclick="toggleDetailWatchlist(${JSON.stringify(movieData).replace(/"/g, '&quot;')})">
              ${inWatchlist ? '<svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg> In Watchlist' : '<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg> Watchlist'}
            </button>
            <button class="btn-secondary ${isWatched ? 'watched-active' : ''}" id="detail-watched-btn" style="${isWatched ? 'background:rgba(0,200,100,0.15);border-color:#00c864;color:#00c864;' : ''}" onclick="toggleDetailWatched(${JSON.stringify(movieData).replace(/"/g, '&quot;')})">
              ${isWatched
                ? '<svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20" style="color:#00c864"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg> Watched'
                : '<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg> Mark Watched'
              }
            </button>
            <button class="btn-icon ${isFav ? 'favorited' : ''}" id="detail-fav-btn" title="${isFav ? 'Remove from favorites' : 'Add to favorites'}" onclick="toggleDetailFavorite(${JSON.stringify(movieData).replace(/"/g, '&quot;')})">
              <svg width="20" height="20" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            </button>
          </div>

          <!-- Overview -->
          <div class="detail-overview-title">Overview</div>
          <p class="detail-overview-text">${data.overview || 'No description available.'}</p>

          <!-- Crew -->
          ${directors.length ? `
            <div style="margin-top:16px;display:flex;gap:24px;flex-wrap:wrap">
              <div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px">Director</div>
                <div style="font-weight:600">${directors.map(d => d.name).join(', ')}</div>
              </div>
              ${writers.length ? `<div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px">Writer</div>
                <div style="font-weight:600">${writers.map(w => w.name).join(', ')}</div>
              </div>` : ''}
              ${omdbData?.BoxOffice && omdbData.BoxOffice !== 'N/A' ? `<div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px">Box Office</div>
                <div style="font-weight:600;color:var(--accent-gold)">${omdbData.BoxOffice}</div>
              </div>` : ''}
            </div>
          ` : ''}
        </div>
      </div>

      <!-- OTT Platforms -->
      ${(providers.flatrate?.length || providers.rent?.length || providers.buy?.length || providers.free?.length) ? `
        <div class="ott-section fade-in-up">
          <div class="section-header">
            <h2 class="section-title">Where to Watch</h2>
          </div>
          <div class="ott-grid">
            ${(providers.flatrate || []).map(p => renderOTTCard(p, 'flatrate', data.title)).join('')}
            ${(providers.free || []).map(p => renderOTTCard(p, 'free', data.title)).join('')}
            ${(providers.rent || []).map(p => renderOTTCard(p, 'rent', data.title)).join('')}
            ${(providers.buy || []).map(p => renderOTTCard(p, 'buy', data.title)).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Tabs: Cast, Trailer, Reviews, Similar -->
      <div style="margin-top:50px">
        <div class="tabs-row">
          <button class="tab-btn active" onclick="switchDetailTab('cast')">Cast & Crew</button>
          ${trailer ? `<button class="tab-btn" onclick="switchDetailTab('trailer')">Trailer</button>` : ''}
          <button class="tab-btn" onclick="switchDetailTab('reviews')">Reviews</button>
          ${similar.length ? `<button class="tab-btn" onclick="switchDetailTab('similar')">Similar</button>` : ''}
          ${recommendations.length ? `<button class="tab-btn" onclick="switchDetailTab('recommendations')">Recommended</button>` : ''}
        </div>

        <!-- Cast -->
        <div id="tab-cast" class="tab-panel active">
          <div class="cast-grid">
            ${cast.map(p => renderCastCard(p)).join('')}
          </div>
        </div>

        <!-- Trailer -->
        ${trailer ? `
          <div id="tab-trailer" class="tab-panel">
            <div class="trailer-wrap">
              <iframe src="" data-src="https://www.youtube.com/embed/${trailer.key}?rel=0&modestbranding=1" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" id="trailer-iframe"></iframe>
            </div>
          </div>
        ` : ''}

        <!-- Reviews -->
        <div id="tab-reviews" class="tab-panel">
          ${renderReviewsSection(movieId, user)}
        </div>

        <!-- Similar -->
        ${similar.length ? `
          <div id="tab-similar" class="tab-panel">
            <div class="movies-grid-vertical" id="similar-grid"></div>
          </div>
        ` : ''}

        <!-- Recommendations -->
        ${recommendations.length ? `
          <div id="tab-recommendations" class="tab-panel">
            <div class="movies-grid-vertical" id="recommendations-grid"></div>
          </div>
        ` : ''}
      </div>

      <!-- Back button -->
      <div style="margin-top:40px">
        <button class="btn-secondary" onclick="history.back()">
          <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Go Back
        </button>
      </div>
    </div>
  `;

  // Populate similar/recommendation grids
  const simGrid = document.getElementById('similar-grid');
  if (simGrid && similar.length) renderGrid(simGrid, similar);
  const recGrid = document.getElementById('recommendations-grid');
  if (recGrid && recommendations.length) renderGrid(recGrid, recommendations);

  // Scroll animations
  setTimeout(initScrollAnimations, 200);
}

function switchDetailTab(tab) {
  document.querySelectorAll('.tabs-row .tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

  event.target.classList.add('active');
  document.getElementById(`tab-${tab}`)?.classList.add('active');

  // Load trailer lazily
  if (tab === 'trailer') {
    const iframe = document.getElementById('trailer-iframe');
    if (iframe && !iframe.src) iframe.src = iframe.dataset.src;
  }
}

function renderReviewsSection(movieId, user) {
  const reviews = Reviews.get(movieId);
  const stats = Reviews.getStats(movieId);
  const userReview = user ? Reviews.getUserReview(movieId, user.id) : null;

  return `
    ${user ? `
      <div class="review-form">
        <div class="review-form-title">${userReview ? 'Edit Your Review' : 'Write a Review'}</div>
        <div class="star-rating-input" id="star-input">
          ${[1,2,3,4,5,6,7,8,9,10].map(i =>
            `<button class="star-btn ${userReview && i <= userReview.rating ? 'active' : ''}" data-val="${i}" onclick="setReviewRating(${i})" title="${i}/10">
              ${i <= 5 ? '★' : '·'}
            </button>`
          ).join('')}
        </div>
        <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:12px" id="rating-label">${userReview ? `Your rating: ${userReview.rating}/10` : 'Click to rate'}</div>
        <textarea class="review-textarea" id="review-comment" placeholder="Share your thoughts about this movie...">${userReview?.comment || ''}</textarea>
        <button class="btn-primary" style="margin-top:12px" onclick="submitReview('${movieId}')">
          ${userReview ? 'Update Review' : 'Post Review'}
        </button>
      </div>
    ` : `
      <div style="padding:20px;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);margin-bottom:20px;text-align:center">
        <p class="text-muted" style="margin-bottom:12px">Sign in to write a review</p>
        <button class="btn-primary" onclick="navigateTo('auth')">Sign In</button>
      </div>
    `}

    ${stats ? `
      <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);padding:20px;margin-bottom:20px;display:flex;gap:30px;align-items:center;flex-wrap:wrap">
        <div style="text-align:center">
          <div style="font-size:3rem;font-weight:900;color:var(--accent-gold)">${stats.average}</div>
          <div style="font-size:0.8rem;color:var(--text-muted)">Community Score</div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">${stats.count} review${stats.count !== 1 ? 's' : ''}</div>
        </div>
        <div class="rating-dist" style="flex:1;min-width:200px">
          ${[10,9,8,7,6,5,4,3,2,1].map(s => `
            <div class="rating-dist-row">
              <div class="rating-dist-label">${s}</div>
              <div class="rating-dist-bar-wrap"><div class="rating-dist-bar-fill" style="width:${stats.count ? (stats.distribution[s]/stats.count*100) : 0}%"></div></div>
              <div class="rating-dist-count">${stats.distribution[s]}</div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div id="reviews-list">
      ${reviews.length
        ? reviews.map(r => renderReviewCard(r, user?.id, movieId)).join('')
        : '<p class="text-muted" style="padding:20px 0">No reviews yet. Be the first!</p>'
      }
    </div>
  `;
}

let reviewRating = 0;
function setReviewRating(val) {
  reviewRating = val;
  document.querySelectorAll('.star-btn').forEach((b, i) => {
    b.classList.toggle('active', i < val);
  });
  document.getElementById('rating-label').textContent = `Your rating: ${val}/10`;
}

function submitReview(movieId) {
  const user = Auth.getCurrent();
  if (!user) return;
  const comment = document.getElementById('review-comment')?.value?.trim();
  if (!reviewRating) return showToast('Please select a rating', 'warning');
  if (!comment) return showToast('Please write a review', 'warning');

  Reviews.add(movieId, user, reviewRating, comment);
  showToast('Review posted!', 'success');
  // Re-render reviews section
  document.getElementById('tab-reviews').innerHTML = renderReviewsSection(movieId, user);
  // Reset rating
  reviewRating = 0;
}

function deleteReview(movieId, reviewId) {
  const user = Auth.getCurrent();
  if (!user) return;
  Reviews.delete(movieId, reviewId, user.id);
  showToast('Review deleted', 'info');
  document.getElementById('tab-reviews').innerHTML = renderReviewsSection(movieId, user);
}

function openTrailer(key) {
  // Switch to trailer tab
  const trailerTab = document.querySelector('.tabs-row .tab-btn:nth-child(2)');
  if (trailerTab) { trailerTab.click(); trailerTab.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}

function toggleDetailWatchlist(movie) {
  const user = Auth.getCurrent();
  if (!user) { showToast('Sign in to use Watchlist', 'info'); navigateTo('auth'); return; }
  const btn = document.getElementById('detail-watchlist-btn');
  if (Watchlist.has(user.id, movie.id)) {
    Watchlist.remove(user.id, movie.id);
    btn.innerHTML = '<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg> Watchlist';
    showToast('Removed from Watchlist', 'info');
  } else {
    Watchlist.add(user.id, movie);
    btn.innerHTML = '<svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg> In Watchlist';
    showToast('Added to Watchlist ✓', 'success');
  }
}

function toggleDetailWatched(movie) {
  const user = Auth.getCurrent();
  if (!user) { showToast('Sign in to use Watched list', 'info'); navigateTo('auth'); return; }
  const btn = document.getElementById('detail-watched-btn');
  const added = Watched.toggle(user.id, movie);
  if (added) {
    btn.style.background = 'rgba(0,200,100,0.15)';
    btn.style.borderColor = '#00c864';
    btn.style.color = '#00c864';
    btn.innerHTML = '<svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20" style="color:#00c864"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg> Watched';
    // Also remove from watchlist if present
    if (Watchlist.has(user.id, movie.id)) {
      Watchlist.remove(user.id, movie.id);
      const wlBtn = document.getElementById('detail-watchlist-btn');
      if (wlBtn) wlBtn.innerHTML = '<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg> Watchlist';
    }
    showToast('Marked as Watched ✓', 'success');
  } else {
    btn.style.background = '';
    btn.style.borderColor = '';
    btn.style.color = '';
    btn.innerHTML = '<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg> Mark Watched';
    showToast('Removed from Watched', 'info');
  }
}

function toggleDetailFavorite(movie) {
  const user = Auth.getCurrent();
  if (!user) { showToast('Sign in to use Favorites', 'info'); navigateTo('auth'); return; }
  const btn = document.getElementById('detail-fav-btn');
  const added = Favorites.toggle(user.id, movie);
  btn.classList.toggle('favorited', added);
  btn.querySelector('svg').setAttribute('fill', added ? 'currentColor' : 'none');
  showToast(added ? 'Added to Favorites ❤' : 'Removed from Favorites', added ? 'success' : 'info');
}

function handleCastClick(personId) {
  navigateTo('search', { query: '' });
  // Could expand to show person films
}

// ============================================================
// Search & Discover Page
// ============================================================
let genresList = [];

async function initSearchPage() {
  const genresData = await TMDB.genres();
  genresList = genresData?.genres || [];
  renderGenreChips();
}

function renderGenreChips() {
  const container = document.getElementById('genre-chips');
  if (!container) return;
  container.innerHTML = genresList.map(g => `
    <button class="genre-chip" data-id="${g.id}" onclick="toggleGenre(${g.id})">${g.name}</button>
  `).join('');
}

function toggleGenre(id) {
  const idx = activeFilters.genres.indexOf(id);
  if (idx > -1) activeFilters.genres.splice(idx, 1);
  else activeFilters.genres.push(id);

  document.querySelectorAll('.genre-chip').forEach(c => {
    c.classList.toggle('active', activeFilters.genres.includes(parseInt(c.dataset.id)));
  });
  applyFilters();
}

async function performSearch(query, page = 1) {
  searchQuery = query;
  searchPage = page;
  hasMoreResults = true;

  const container = document.getElementById('search-results-grid');
  const countEl = document.getElementById('results-count');

  if (page === 1) {
    renderSkeletons(container, 12);
    container.className = 'movies-grid-vertical';
  }

  const data = query
    ? await TMDB.searchMovies(query, page)
    : await TMDB.discover({ ...buildDiscoverParams(), page });

  if (countEl && data?.total_results !== undefined) {
    countEl.textContent = `${formatNumber(data.total_results)} results for "${query}"`;
  }

  const movies = (data?.results || []).filter(m => m.media_type !== 'person');

  if (page === 1) container.innerHTML = '';
  renderGrid(container, movies, page > 1);

  hasMoreResults = page < (data?.total_pages || 1);
  isLoadingMore = false;
}

function buildDiscoverParams() {
  const p = { sort_by: activeFilters.sortBy };
  if (activeFilters.genres.length) p.with_genres = activeFilters.genres.join(',');
  if (activeFilters.language) p.with_original_language = activeFilters.language;
  if (activeFilters.yearMin > 1900) p['primary_release_date.gte'] = `${activeFilters.yearMin}-01-01`;
  if (activeFilters.yearMax < new Date().getFullYear() + 2) p['primary_release_date.lte'] = `${activeFilters.yearMax}-12-31`;
  if (activeFilters.ratingMin > 0) p['vote_average.gte'] = activeFilters.ratingMin;
  return p;
}

async function applyFilters() {
  const container = document.getElementById('search-results-grid');
  const countEl = document.getElementById('results-count');
  renderSkeletons(container, 12);
  container.className = 'movies-grid-vertical';

  const data = await TMDB.discover({ ...buildDiscoverParams(), page: 1 });
  container.innerHTML = '';
  renderGrid(container, data?.results || []);
  if (countEl) countEl.textContent = `${formatNumber(data?.total_results || 0)} movies`;
  hasMoreResults = 1 < (data?.total_pages || 1);
}

async function loadDiscoverMovies() {
  const container = document.getElementById('search-results-grid');
  const countEl = document.getElementById('results-count');
  if (!container) return;
  container.className = 'movies-grid-vertical';
  renderSkeletons(container, 12);
  const data = await TMDB.discover({ sort_by: 'popularity.desc', page: 1 });
  container.innerHTML = '';
  renderGrid(container, data?.results || []);
  if (countEl) countEl.textContent = `${formatNumber(data?.total_results || 0)} movies`;
}

// Infinite scroll
function initInfiniteScroll() {
  const sentinel = document.getElementById('scroll-sentinel');
  if (!sentinel) return;
  const observer = new IntersectionObserver(async (entries) => {
    if (entries[0].isIntersecting && !isLoadingMore && hasMoreResults) {
      isLoadingMore = true;
      await performSearch(searchQuery, searchPage + 1);
      searchPage++;
    }
  }, { threshold: 0.1 });
  observer.observe(sentinel);
}

// ============================================================
// Profile Page
// ============================================================
function loadProfilePage() {
  const user = Auth.getCurrent();
  if (!user) return;

  const watchlist = Watchlist.get(user.id);
  const favorites = Favorites.get(user.id);
  const watched   = Watched.get(user.id);
  const recent    = RecentlyViewed.get(user.id);

  const profileEl = document.getElementById('profile-page');
  profileEl.innerHTML = `
    <!-- Header -->
    <div class="profile-header">
      <div class="profile-avatar-large">${user.name.charAt(0).toUpperCase()}</div>
      <div>
        <div class="profile-name">${user.name}</div>
        <div class="profile-email">${user.email}</div>
        <div class="profile-stats">
          <div class="profile-stat">
            <div class="profile-stat-num">${watchlist.length}</div>
            <div class="profile-stat-label">Watchlist</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-num">${watched.length}</div>
            <div class="profile-stat-label">Watched</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-num">${favorites.length}</div>
            <div class="profile-stat-label">Favorites</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-num">${recent.length}</div>
            <div class="profile-stat-label">Viewed</div>
          </div>
        </div>
      </div>
      <button class="btn-secondary" style="margin-left:auto" onclick="handleLogout()">
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
        Sign Out
      </button>
    </div>

    <!-- Tabs -->
    <div class="profile-content">
      <div class="tabs-row">
        <button class="tab-btn active" onclick="switchProfileTab('watchlist')">📋 Watchlist (${watchlist.length})</button>
        <button class="tab-btn" onclick="switchProfileTab('watched')">✅ Watched (${watched.length})</button>
        <button class="tab-btn" onclick="switchProfileTab('favorites')">❤️ Favorites (${favorites.length})</button>
        <button class="tab-btn" onclick="switchProfileTab('recent')">🕐 Recently Viewed</button>
      </div>

      <div id="profile-tab-watchlist" class="tab-panel active">
        ${watchlist.length
          ? `<div class="movies-grid-vertical" id="profile-watchlist-grid"></div>`
          : `<div class="empty-state"><div class="empty-state-icon">📋</div><div class="empty-state-text">Your watchlist is empty<br><button class="btn-secondary" style="margin-top:12px" onclick="navigateTo('home')">Browse Movies</button></div></div>`
        }
      </div>

      <div id="profile-tab-watched" class="tab-panel">
        ${watched.length
          ? `<div class="movies-grid-vertical" id="profile-watched-grid"></div>`
          : `<div class="empty-state"><div class="empty-state-icon">✅</div><div class="empty-state-text">No watched movies yet<br><button class="btn-secondary" style="margin-top:12px" onclick="navigateTo('home')">Browse Movies</button></div></div>`
        }
      </div>

      <div id="profile-tab-favorites" class="tab-panel">
        ${favorites.length
          ? `<div class="movies-grid-vertical" id="profile-favorites-grid"></div>`
          : `<div class="empty-state"><div class="empty-state-icon">❤️</div><div class="empty-state-text">No favorites yet</div></div>`
        }
      </div>

      <div id="profile-tab-recent" class="tab-panel">
        ${recent.length
          ? `<div class="movies-grid-vertical" id="profile-recent-grid"></div>`
          : `<div class="empty-state"><div class="empty-state-icon">🕐</div><div class="empty-state-text">No recently viewed movies</div></div>`
        }
      </div>
    </div>
  `;

  const wlGrid  = document.getElementById('profile-watchlist-grid');
  if (wlGrid)  renderGrid(wlGrid, watchlist);
  const waGrid  = document.getElementById('profile-watched-grid');
  if (waGrid)  renderGrid(waGrid, watched);
  const favGrid = document.getElementById('profile-favorites-grid');
  if (favGrid) renderGrid(favGrid, favorites);
  const recGrid = document.getElementById('profile-recent-grid');
  if (recGrid) renderGrid(recGrid, recent);
}

function switchProfileTab(tab) {
  const page = document.getElementById('profile-page');
  page.querySelectorAll('.tabs-row .tab-btn').forEach(b => b.classList.remove('active'));
  page.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  event.target.classList.add('active');
  document.getElementById(`profile-tab-${tab}`)?.classList.add('active');
}

// ============================================================
// Auth
// ============================================================
function handleLogin() {
  const email = document.getElementById('login-email')?.value?.trim();
  const pass = document.getElementById('login-password')?.value;
  if (!email || !pass) return showToast('Please fill all fields', 'warning');
  const result = Auth.login(email, pass);
  if (result.error) return showToast(result.error, 'error');
  showToast(`Welcome back, ${result.user.name}!`, 'success');
  updateNavUser();
  navigateTo('profile');
}

function handleRegister() {
  const name = document.getElementById('reg-name')?.value?.trim();
  const email = document.getElementById('reg-email')?.value?.trim();
  const pass = document.getElementById('reg-password')?.value;
  if (!name || !email || !pass) return showToast('Please fill all fields', 'warning');
  if (pass.length < 6) return showToast('Password must be at least 6 characters', 'warning');
  const result = Auth.register(name, email, pass);
  if (result.error) return showToast(result.error, 'error');
  showToast(`Welcome, ${result.user.name}! 🎬`, 'success');
  updateNavUser();
  navigateTo('profile');
}

function handleLogout() {
  Auth.logout();
  showToast('Signed out', 'info');
  updateNavUser();
  navigateTo('home');
}

function updateNavUser() {
  const user = Auth.getCurrent();
  const navUserEl = document.getElementById('nav-user');
  if (!navUserEl) return;
  if (user) {
    navUserEl.innerHTML = `
      <button class="nav-user-btn" onclick="navigateTo('profile')">
        <div class="nav-avatar">${user.name.charAt(0).toUpperCase()}</div>
        <span>${user.name.split(' ')[0]}</span>
      </button>
    `;
  } else {
    navUserEl.innerHTML = `<button class="nav-user-btn" onclick="navigateTo('auth')">Sign In</button>`;
  }
}

/* ==========================================================
   ASTRA ANIME - script.js
   Features: search + filter, ratings, reviews, watchlist,
   episode info, saved in the browser with localStorage.
   ========================================================== */
(() => {
    'use strict';

    /* ---------- 1. DATA (sample anime - replace with your own) ---------- */
    // score = starting average out of 5, votes = how many ratings it starts with
    const ANIME = [
        {
            id: 1, title: 'Crimson Blade Chronicles', genres: ['Action', 'Fantasy'],
            year: 2025, status: 'Completed', score: 4.6, votes: 1280,
            colors: ['#ff5c9d', '#a8265d'], runtime: 24, total: 6,
            synopsis: 'A disgraced swordsman guards a cursed blade that grows stronger with every battle, and every battle brings an old enemy closer.',
            episodes: ['The Red Dawn', 'Broken Oath', 'Ashes of the Capital', 'The Silent Duel', 'Storm Over the Pass', 'The Crimson Blade']
        },
        {
            id: 2, title: 'Moonlit Letters', genres: ['Romance', 'Drama'],
            year: 2024, status: 'Completed', score: 4.4, votes: 940,
            colors: ['#29c4ff', '#1a5fa8'], runtime: 24, total: 6,
            synopsis: 'Two strangers begin exchanging unsigned letters left at a quiet train station, slowly falling for someone they have never met.',
            episodes: ['Unsent', 'Rainy Platform', 'Letters in July', 'What the Moon Knew', 'Second Spring', 'Reply']
        },
        {
            id: 3, title: 'Astral Academy', genres: ['Sci-Fi', 'School'],
            year: 2026, status: 'Ongoing', score: 4.2, votes: 610,
            colors: ['#7c5cff', '#3b2fa8'], runtime: 24, total: 12,
            synopsis: 'Students at a school in orbit compete for places on deep-space missions while a strange signal echoes through the station.',
            episodes: ['Orbit Entrance Exam', 'The Forbidden Lab', 'Zero-G Club', 'Signal from Deck 9', 'Rival Class', 'Eclipse Protocol']
        },
        {
            id: 4, title: 'Iron Garden', genres: ['Mecha', 'Action'],
            year: 2023, status: 'Completed', score: 4.0, votes: 720,
            colors: ['#6fcf97', '#1f7a4d'], runtime: 24, total: 6,
            synopsis: 'Abandoned war machines slowly turn into a living garden, and a young mechanic discovers one of them is still awake.',
            episodes: ['Seeds of Steel', 'The Garden Gate', 'Rust and Roots', 'Overgrown', 'Machine Spring', 'Harvest']
        },
        {
            id: 5, title: 'Whisker Detectives', genres: ['Comedy', 'Mystery'],
            year: 2026, status: 'Ongoing', score: 4.3, votes: 530,
            colors: ['#ffc857', '#b8731a'], runtime: 24, total: 12,
            synopsis: 'A team of neighbourhood cats solves small-town mysteries that their human owners never even notice.',
            episodes: ['The Missing Fish', 'Case of the Cold Tea', 'Midnight Meow', 'The Rooftop Rumor', 'Paw Prints in Flour', 'The Cat Who Knew']
        },
        {
            id: 6, title: 'Tidebound', genres: ['Adventure', 'Fantasy'],
            year: 2025, status: 'Completed', score: 4.5, votes: 1010,
            colors: ['#3ad1c4', '#136c8a'], runtime: 24, total: 6,
            synopsis: 'A ship crew sails toward the edge of the map to find the sunken bell that controls the tides.',
            episodes: ['Setting Sail', 'The Drowned Bell', 'Salt and Starlight', 'Beyond the Reef', 'The Tide Queen', 'Homecoming']
        },
        {
            id: 7, title: 'Neon Ronin', genres: ['Action', 'Sci-Fi'],
            year: 2024, status: 'Completed', score: 4.1, votes: 680,
            colors: ['#ff7a5c', '#8a2a2a'], runtime: 24, total: 6,
            synopsis: 'In a rain-soaked future city, a masterless swordsman takes one last contract that leads back to his past.',
            episodes: ['Neon Rain', 'Masterless', 'The Data Alley', 'Blade Protocol', 'Ghost Signal', 'Last Contract']
        },
        {
            id: 8, title: 'Slice of Sunday', genres: ['Slice of Life', 'Comedy'],
            year: 2026, status: 'Ongoing', score: 3.9, votes: 350,
            colors: ['#c792ea', '#6d3fa0'], runtime: 24, total: 12,
            synopsis: 'A relaxed series about friends who spend every Sunday doing small, ordinary things that somehow turn into adventures.',
            episodes: ['Monday Again', 'The Convenience Store', 'Sunday Picnic', 'Rainy Day Ramen', 'Lost Umbrella', 'Festival Night']
        }
    ];

    // A few starter reviews so the page does not look empty
    const SEED_REVIEWS = [
        { id: 'seed1', animeId: 1, name: 'SakuraFan', rating: 5, date: '2026-11-20T10:00:00Z',
          text: 'Amazing fight animation and a story that keeps you hooked until the final episode.' },
        { id: 'seed2', animeId: 2, name: 'NightOwl', rating: 4, date: '2026-11-18T18:30:00Z',
          text: 'Slow and gentle, but the ending hit me harder than I expected. Great soundtrack too.' },
        { id: 'seed3', animeId: 6, name: 'SeaBreeze', rating: 5, date: '2026-11-15T09:15:00Z',
          text: 'The world building is beautiful. Every episode makes the ocean feel more alive.' },
        { id: 'seed4', animeId: 5, name: 'CatLady99', rating: 4, date: '2026-11-12T20:45:00Z',
          text: 'Very funny and surprisingly clever mysteries. Cannot wait for the next episodes.' }
    ];

    /* ---------- 2. SAVED DATA (localStorage) ---------- */
    const KEYS = {
        watchlist: 'astra_watchlist',
        ratings: 'astra_ratings',
        reviews: 'astra_reviews'
    };

    const store = {
        get(key, fallback) {
            try {
                const raw = localStorage.getItem(key);
                return raw ? JSON.parse(raw) : fallback;
            } catch (err) {
                return fallback;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (err) {
                /* storage may be blocked - the site still works for this visit */
            }
        }
    };

    let watchlist = store.get(KEYS.watchlist, []);   // [animeId, ...]
    let ratings = store.get(KEYS.ratings, {});       // { animeId: 1-5 }
    let myReviews = store.get(KEYS.reviews, []);     // [{ id, animeId, name, rating, text, date }]
    if (!Array.isArray(watchlist)) watchlist = [];
    if (!Array.isArray(myReviews)) myReviews = [];
    if (typeof ratings !== 'object' || ratings === null) ratings = {};

    const state = { search: '', genre: 'all', sort: 'rating', view: 'all', openId: null };
    let lastFocus = null;
    let toastTimer = null;

    /* ---------- 3. SMALL HELPERS ---------- */
    const $ = (selector, root = document) => root.querySelector(selector);

    // IMPORTANT: always escape text typed by users before putting it in innerHTML
    const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));

    const byId = (id) => ANIME.find((a) => a.id === id);
    const gradient = (a) => `linear-gradient(135deg, ${a.colors[0]}, ${a.colors[1]})`;
    const fmtDate = (iso) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    const allReviews = () => [...SEED_REVIEWS, ...myReviews].sort((x, y) => new Date(y.date) - new Date(x.date));

    // Stars filled to any decimal value (4.6 shows 4.6 stars)
    const starsHtml = (value) =>
        `<span class="stars" style="--pct:${(value / 5 * 100).toFixed(0)}%" role="img" aria-label="${value.toFixed(1)} out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>`;

    // Average rating = starting score mixed with this visitor's own rating
    function stats(a) {
        const mine = Number(ratings[a.id]) || 0;
        const votes = a.votes + (mine ? 1 : 0);
        const avg = (a.score * a.votes + mine) / votes;
        return { avg, votes, mine };
    }

    function toast(message) {
        const el = $('#toast');
        el.textContent = message;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    /* ---------- 4. BROWSE: SEARCH, FILTER, SORT ---------- */
    function getVisible() {
        const q = state.search.trim().toLowerCase();

        const list = ANIME.filter((a) => {
            if (state.view === 'watchlist' && !watchlist.includes(a.id)) return false;
            if (state.genre !== 'all' && !a.genres.includes(state.genre)) return false;
            if (q && !(a.title.toLowerCase().includes(q) || a.genres.some((g) => g.toLowerCase().includes(q)))) return false;
            return true;
        });

        const sorters = {
            rating: (a, b) => stats(b).avg - stats(a).avg,
            title: (a, b) => a.title.localeCompare(b.title),
            year: (a, b) => b.year - a.year
        };
        return list.sort(sorters[state.sort]);
    }

    function renderGrid() {
        const grid = $('#anime-grid');
        const empty = $('#empty-state');
        const list = getVisible();

        $('#result-count').textContent = `${list.length} anime found`;

        if (list.length === 0) {
            grid.innerHTML = '';
            empty.hidden = false;
            empty.textContent = state.view === 'watchlist' && watchlist.length === 0
                ? 'Your watchlist is empty. Tap the heart on any anime to save it here.'
                : 'No anime matches your search. Try a different word or genre.';
            return;
        }

        empty.hidden = true;
        grid.innerHTML = list.map((a) => {
            const s = stats(a);
            const saved = watchlist.includes(a.id);
            return `
                <article class="anime-card" data-id="${a.id}" tabindex="0" aria-label="${esc(a.title)} - open details">
                    <div class="card-art" style="background:${gradient(a)}">
                        <span class="art-letter">${esc(a.title.charAt(0))}</span>
                        <span class="status-badge ${a.status.toLowerCase()}">${esc(a.status)}</span>
                        <button type="button" class="fav-btn ${saved ? 'active' : ''}" data-fav="${a.id}"
                                aria-pressed="${saved}" aria-label="${saved ? 'Remove from' : 'Add to'} watchlist">&#9829;</button>
                    </div>
                    <div class="card-body">
                        <div class="tag-row">${a.genres.map((g) => `<span class="tag">${esc(g)}</span>`).join('')}</div>
                        <h3>${esc(a.title)}</h3>
                        <div class="rating-row">${starsHtml(s.avg)} <strong>${s.avg.toFixed(1)}</strong> <span>(${s.votes.toLocaleString()})</span></div>
                        <p class="card-meta">${a.year} &bull; ${a.episodes.length}/${a.total} episodes</p>
                    </div>
                </article>`;
        }).join('');
    }

    /* ---------- 5. LATEST REVIEWS + TOP RATINGS ---------- */
    function renderLatestReviews() {
        const list = allReviews().slice(0, 6);
        $('#review-feed').innerHTML = list.map((r) => {
            const a = byId(r.animeId);
            if (!a) return '';
            return `
                <article class="review-item">
                    <button type="button" class="link-btn review-for" data-open="${a.id}">${esc(a.title)}</button>
                    <header>
                        <strong>${esc(r.name)}</strong>
                        ${r.rating ? starsHtml(r.rating) : ''}
                        <time datetime="${esc(r.date)}">${fmtDate(r.date)}</time>
                    </header>
                    <p>${esc(r.text)}</p>
                </article>`;
        }).join('');
    }

    function renderTopList() {
        const top = [...ANIME].sort((a, b) => stats(b).avg - stats(a).avg).slice(0, 5);
        $('#top-list').innerHTML = top.map((a, i) => {
            const s = stats(a);
            return `
                <li data-open="${a.id}">
                    <span class="rank">${i + 1}</span>
                    <div class="rating-info">
                        <h3><button type="button" class="link-btn">${esc(a.title)}</button></h3>
                        <div class="bar"><div class="bar-fill" style="width:${(s.avg / 5 * 100).toFixed(0)}%"></div></div>
                    </div>
                    <span class="score">${s.avg.toFixed(1)}</span>
                </li>`;
        }).join('');
    }

    function updateWatchCounts() {
        $('#watch-count').textContent = watchlist.length;
        $('#nav-watch-count').textContent = watchlist.length;
    }

    function updateTabs() {
        document.querySelectorAll('.tab').forEach((tab) => {
            tab.setAttribute('aria-pressed', String(tab.dataset.view === state.view));
        });
    }

    // Re-draw everything that depends on saved data
    function refreshAll() {
        renderGrid();
        renderLatestReviews();
        renderTopList();
        updateWatchCounts();
        if (state.openId) updateModal();
    }

    /* ---------- 6. WATCHLIST, RATINGS, REVIEWS (actions) ---------- */
    function toggleWatch(id) {
        const index = watchlist.indexOf(id);
        if (index >= 0) {
            watchlist.splice(index, 1);
            toast('Removed from your watchlist');
        } else {
            watchlist.push(id);
            toast('Added to your watchlist \u2764');
        }
        store.set(KEYS.watchlist, watchlist);
        refreshAll();
    }

    function setRating(id, value) {
        if (value === 0) {
            delete ratings[id];
            toast('Rating removed');
        } else {
            ratings[id] = value;
            toast(`You rated this ${value}/5`);
        }
        store.set(KEYS.ratings, ratings);
        refreshAll();
    }

    function deleteReview(reviewId) {
        if (!confirm('Delete this review?')) return;
        myReviews = myReviews.filter((r) => r.id !== reviewId);
        store.set(KEYS.reviews, myReviews);
        toast('Review deleted');
        refreshAll();
    }

    /* ---------- 7. DETAILS POP-UP (modal) ---------- */
    const modal = $('#modal');
    const modalBody = $('#modal-body');

    function buildModal(a) {
        const upcoming = a.total > a.episodes.length
            ? `<li class="upcoming"><span class="ep-num">EP ${a.episodes.length + 1}-${a.total}</span><span class="ep-title">Coming soon</span></li>`
            : '';

        modalBody.innerHTML = `
            <div class="modal-hero" style="background:${gradient(a)}">
                <h3 id="modal-title">${esc(a.title)}</h3>
                <div class="tag-row">${a.genres.map((g) => `<span class="tag tag-light">${esc(g)}</span>`).join('')}</div>
            </div>

            <div class="modal-content">
                <div class="modal-summary" data-summary></div>
                <button type="button" class="btn btn-outline btn-sm" data-fav-modal></button>
                <p class="synopsis">${esc(a.synopsis)}</p>

                <h4>Episode information</h4>
                <p class="episode-note">${a.episodes.length} of ${a.total} episodes aired &bull; ${a.runtime} min each</p>
                <ol class="episode-list">
                    ${a.episodes.map((title, i) => `
                        <li><span class="ep-num">EP ${i + 1}</span><span class="ep-title">${esc(title)}</span><span class="ep-time">${a.runtime} min</span></li>
                    `).join('')}
                    ${upcoming}
                </ol>

                <h4>Your rating</h4>
                <div class="star-input" role="radiogroup" aria-label="Your rating">
                    ${[1, 2, 3, 4, 5].map((n) =>
                        `<button type="button" class="star-btn" role="radio" data-star="${n}" aria-checked="false" aria-label="${n} star${n > 1 ? 's' : ''}">&#9733;</button>`
                    ).join('')}
                </div>
                <p class="rating-note">
                    <span data-rating-note></span>
                    <button type="button" class="link-btn" data-clear-rating hidden>Remove my rating</button>
                </p>

                <h4>Write a review</h4>
                <form class="review-form" data-review-form novalidate>
                    <div class="form-row">
                        <label for="rv-name">Your name</label>
                        <input id="rv-name" name="name" type="text" maxlength="30" placeholder="e.g. AnimeLover" autocomplete="nickname">
                    </div>
                    <div class="form-row">
                        <label for="rv-text">Your review <span class="count" data-count>0/500</span></label>
                        <textarea id="rv-text" name="text" rows="4" maxlength="500" placeholder="What did you think of this anime?"></textarea>
                    </div>
                    <p class="form-error" data-error role="alert"></p>
                    <button type="submit" class="btn btn-primary btn-sm">Post review</button>
                </form>

                <h4>Reviews <span class="count" data-review-count></span></h4>
                <div class="review-list" data-review-list></div>
            </div>`;
    }

    // Updates only the parts that change, so typed text is never lost
    function updateModal() {
        const a = byId(state.openId);
        if (!a) return;
        const s = stats(a);

        $('[data-summary]', modalBody).innerHTML = `
            <div class="summary-main">${starsHtml(s.avg)}<strong>${s.avg.toFixed(1)}</strong><span>(${s.votes.toLocaleString()} ratings)</span></div>
            <ul class="chips"><li>${esc(a.status)}</li><li>${a.year}</li><li>${a.episodes.length}/${a.total} eps</li></ul>`;

        $('[data-fav-modal]', modalBody).textContent = watchlist.includes(a.id)
            ? '\u2665 In your watchlist (remove)'
            : '\u2661 Add to watchlist';

        modalBody.querySelectorAll('[data-star]').forEach((btn) => {
            const n = Number(btn.dataset.star);
            btn.classList.toggle('on', n <= s.mine);
            btn.setAttribute('aria-checked', String(n === s.mine));
        });
        $('[data-rating-note]', modalBody).textContent = s.mine ? `You rated this ${s.mine}/5` : 'Tap a star to rate this anime';
        $('[data-clear-rating]', modalBody).hidden = !s.mine;

        const reviews = allReviews().filter((r) => r.animeId === a.id);
        $('[data-review-count]', modalBody).textContent = `(${reviews.length})`;
        $('[data-review-list]', modalBody).innerHTML = reviews.length === 0
            ? '<p class="empty-note">No reviews yet. Be the first to write one!</p>'
            : reviews.map((r) => `
                <article class="review-item">
                    <header>
                        <strong>${esc(r.name)}</strong>
                        ${r.rating ? starsHtml(r.rating) : ''}
                        <time datetime="${esc(r.date)}">${fmtDate(r.date)}</time>
                        ${r.mine ? `<button type="button" class="link-btn danger" data-del="${esc(r.id)}">Delete</button>` : ''}
                    </header>
                    <p>${esc(r.text)}</p>
                </article>`).join('');
    }

    function openModal(id, trigger) {
        const a = byId(id);
        if (!a) return;
        state.openId = id;
        lastFocus = trigger || document.activeElement;
        buildModal(a);
        updateModal();
        modal.hidden = false;
        document.body.classList.add('no-scroll');
        $('.modal-close', modal).focus();
    }

    function closeModal() {
        modal.hidden = true;
        document.body.classList.remove('no-scroll');
        state.openId = null;
        if (lastFocus && document.contains(lastFocus) && lastFocus.focus) lastFocus.focus();
    }

    /* ---------- 8. EVENTS ---------- */
    // Anime cards: heart button saves, anywhere else opens the details
    const grid = $('#anime-grid');
    grid.addEventListener('click', (e) => {
        const fav = e.target.closest('[data-fav]');
        if (fav) {
            const id = Number(fav.dataset.fav);
            toggleWatch(id);
            const again = grid.querySelector(`[data-fav="${id}"]`);
            if (again) again.focus();
            return;
        }
        const card = e.target.closest('.anime-card');
        if (card) openModal(Number(card.dataset.id), card);
    });

    grid.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('anime-card')) {
            e.preventDefault();
            openModal(Number(e.target.dataset.id), e.target);
        }
    });

    // Anything with data-open (top list, latest reviews) opens the details
    document.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-open]');
        if (opener) openModal(Number(opener.dataset.open), e.target);
    });

    // Inside the pop-up
    modal.addEventListener('click', (e) => {
        if (e.target.closest('[data-close]')) return closeModal();

        const star = e.target.closest('[data-star]');
        if (star) return setRating(state.openId, Number(star.dataset.star));

        if (e.target.closest('[data-clear-rating]')) return setRating(state.openId, 0);
        if (e.target.closest('[data-fav-modal]')) return toggleWatch(state.openId);

        const del = e.target.closest('[data-del]');
        if (del) deleteReview(del.dataset.del);
    });

    modal.addEventListener('input', (e) => {
        if (e.target.name === 'text') {
            $('[data-count]', modal).textContent = `${e.target.value.length}/500`;
        }
    });

    modal.addEventListener('submit', (e) => {
        const form = e.target.closest('[data-review-form]');
        if (!form) return;
        e.preventDefault();

        const name = form.elements['name'].value.trim();
        const text = form.elements['text'].value.trim();
        const error = $('[data-error]', form);

        if (name.length < 2) {
            error.textContent = 'Please enter your name (at least 2 characters).';
            form.elements['name'].focus();
            return;
        }
        if (text.length < 10) {
            error.textContent = 'Your review is too short. Please write at least 10 characters.';
            form.elements['text'].focus();
            return;
        }

        myReviews.push({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            animeId: state.openId,
            name,
            text,
            rating: Number(ratings[state.openId]) || 0,   // uses the star rating you gave, if any
            date: new Date().toISOString(),
            mine: true
        });
        store.set(KEYS.reviews, myReviews);

        form.reset();
        error.textContent = '';
        $('[data-count]', form).textContent = '0/500';
        toast('Review posted. Thank you!');
        refreshAll();
    });

    // Keyboard: Esc closes, Tab stays inside the pop-up
    document.addEventListener('keydown', (e) => {
        if (modal.hidden) return;
        if (e.key === 'Escape') return closeModal();
        if (e.key !== 'Tab') return;

        const focusable = [...modal.querySelectorAll('button, input, textarea, select, [href]')]
            .filter((el) => !el.disabled && !el.hidden && el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    });

    // Search, genre, sort
    $('#search').addEventListener('input', (e) => {
        state.search = e.target.value;
        renderGrid();
    });
    $('#genre-filter').addEventListener('change', (e) => {
        state.genre = e.target.value;
        renderGrid();
    });
    $('#sort-by').addEventListener('change', (e) => {
        state.sort = e.target.value;
        renderGrid();
    });

    // All / Watchlist tabs
    document.querySelectorAll('.tab').forEach((tab) => {
        tab.addEventListener('click', () => {
            state.view = tab.dataset.view;
            updateTabs();
            renderGrid();
        });
    });

    // Nav "Watchlist" link jumps to Browse and shows the watchlist
    $('#nav-watchlist').addEventListener('click', () => {
        state.view = 'watchlist';
        updateTabs();
        renderGrid();
    });

    // Close the mobile menu after tapping a link
    document.querySelectorAll('.main-nav a').forEach((link) => {
        link.addEventListener('click', () => {
            $('#menu-toggle').checked = false;
        });
    });

    // Contact form (demo only - it does not send an email yet)
    $('#contact-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = e.target.elements['name'].value.trim();
        $('#contact-status').textContent = `Thanks, ${name}! This demo form does not send emails yet.`;
        e.target.reset();
    });

    /* ---------- 9. START ---------- */
    const genres = [...new Set(ANIME.flatMap((a) => a.genres))].sort();
    $('#genre-filter').insertAdjacentHTML('beforeend', genres.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join(''));

    updateTabs();
    refreshAll();
})();
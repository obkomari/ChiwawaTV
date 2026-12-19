/* chiwawatv — GitHub Pages Client Script */
(function () {
  const html = document.documentElement;
  const body = document.body;

  // Dark mode persistence (chiwawatv)
  const darkToggle = document.querySelector('.darkmode-toggle');
  if (localStorage.getItem('chiwawatv-theme') === 'dark') {
    html.classList.add('is-dark');
  }
  if (darkToggle) {
    darkToggle.addEventListener('click', () => {
      html.classList.toggle('is-dark');
      localStorage.setItem(
        'chiwawatv-theme',
        html.classList.contains('is-dark') ? 'dark' : 'light'
      );
    });
  }

  // Mobile slide menu
  const openMenuBtn = document.querySelector('.mobile-menu-toggle');
  const closeMenuBtn = document.querySelector('.hide-mobile-menu');
  const overlay = document.querySelector('.overlay');
  const toggleMenu = (open) => body.classList.toggle('nav-active', open);

  if (openMenuBtn) openMenuBtn.addEventListener('click', () => toggleMenu(true));
  if (closeMenuBtn) closeMenuBtn.addEventListener('click', () => toggleMenu(false));
  if (overlay) overlay.addEventListener('click', () => toggleMenu(false));

  // Search bar toggle
  const searchWrap = document.getElementById('main-search-wrap');
  const showSearch = document.querySelector('.show-search');
  const closeSearch = document.querySelector('.search-close');
  if (showSearch && searchWrap) {
    showSearch.addEventListener('click', () => {
      searchWrap.classList.add('active');
      searchWrap.querySelector('input')?.focus();
    });
  }
  if (closeSearch && searchWrap) {
    closeSearch.addEventListener('click', () => searchWrap.classList.remove('active'));
  }

  // Sticky header & Back-to-top
  const headerInner = document.querySelector('.header-inner');
  const backTop = document.getElementById('back-top');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (headerInner) headerInner.classList.toggle('is-fixed', y > 90);
    if (backTop) backTop.classList.toggle('show', y > 300);
  });
  if (backTop) {
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ---------------------------------------------------------------------------
  // Blogger JSONP Live Feed Loader (chiwawa-tv.blogspot.com -> #chiwawa-posts)
  // ---------------------------------------------------------------------------
  const BLOG_ORIGIN = 'https://chiwawa-tv.blogspot.com';
  const MAX_POSTS = 10;
  const FALLBACK_THUMB =
    'https://1.bp.blogspot.com/-rI4UCIrwEI4/YN3nGkf0nCI/AAAAAAAAAD0/DQ6fW7eCps8NL7S0oh374KFg1MsWUf2GQCLcBGAsYHQ/s600/ptb-nth.png';

  function stripHtml(raw) {
    const div = document.createElement('div');
    div.innerHTML = raw || '';
    return (div.textContent || div.innerText || '').trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getPostThumbnail(entry) {
    if (entry.media$thumbnail && entry.media$thumbnail.url) {
      return entry.media$thumbnail.url.replace(/\/s\d+(-c)?\//, '/s600/');
    }
    const content = (entry.content && entry.content.$t) || (entry.summary && entry.summary.$t) || '';
    const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
    return match ? match[1] : FALLBACK_THUMB;
  }

  function getPostLink(entry) {
    const alt = (entry.link || []).find((l) => l.rel === 'alternate');
    return alt ? alt.href : BLOG_ORIGIN;
  }

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function showStatus(message) {
    const container = document.getElementById('chiwawa-posts');
    if (container) {
      container.innerHTML = `<p class="feed-status">${escapeHtml(message)}</p>`;
    }
  }

  window.renderChiwawaPosts = function (json) {
    const container = document.getElementById('chiwawa-posts');
    if (!container) return;

    const entries = json && json.feed && Array.isArray(json.feed.entry) ? json.feed.entry : [];
    if (entries.length === 0) {
      showStatus('No posts found on chiwawatv yet.');
      return;
    }

    const cards = entries.map((entry) => {
      const title = escapeHtml(entry.title ? entry.title.$t : 'Untitled');
      const url = escapeHtml(getPostLink(entry));
      const thumb = escapeHtml(getPostThumbnail(entry));
      const category = escapeHtml(
        entry.category && entry.category.length ? entry.category[0].term : 'Chiwawa TV'
      );
      const author = escapeHtml(
        entry.author && entry.author.length && entry.author[0].name
          ? entry.author[0].name.$t
          : 'chiwawatv'
      );
      const dateText = escapeHtml(formatDate(entry.published ? entry.published.$t : ''));
      const rawText = stripHtml(
        (entry.summary && entry.summary.$t) || (entry.content && entry.content.$t) || ''
      );
      const excerpt = escapeHtml(
        rawText.length > 140 ? rawText.slice(0, 140).trim() + '...' : rawText
      );

      return `
        <article class="blog-post index-post">
          <a class="entry-image-wrap is-image" href="${url}" title="${title}">
            <span class="entry-image" style="background-image:url('${thumb}'); opacity:1;"></span>
            <span class="entry-category">${category}</span>
          </a>
          <div class="entry-header">
            <h2 class="entry-title"><a href="${url}">${title}</a></h2>
            <div class="entry-meta">
              <span class="entry-author mi"><span class="author-name">${author}</span></span>
              ${dateText ? ` &middot; <span class="entry-date">${dateText}</span>` : ''}
            </div>
            <p class="entry-excerpt excerpt">${excerpt}</p>
          </div>
        </article>`;
    });

    container.innerHTML = cards.join('');
  };

  function loadBloggerFeed() {
    const container = document.getElementById('chiwawa-posts');
    if (!container) return;

    const script = document.createElement('script');
    script.src =
      `${BLOG_ORIGIN}/feeds/posts/default` +
      `?alt=json-in-script&max-results=${MAX_POSTS}&callback=renderChiwawaPosts`;
    script.async = true;
    script.onerror = () => {
      showStatus('Could not load posts from chiwawa-tv.blogspot.com. Please try again later.');
    };
    document.body.appendChild(script);
  }

  loadBloggerFeed();
})();

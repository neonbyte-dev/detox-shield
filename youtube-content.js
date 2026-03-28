/*
 * Detox Shield - YouTube Content Script
 * Hides Shorts and algorithmic content dynamically
 */

(function() {
  'use strict';

  const CONFIG = {
    hideShorts: true,
    hideShortsNav: true,
    hideShortsInRecommendations: true,
    debug: false
  };

  function log(...args) {
    if (CONFIG.debug) {
      console.log('[Detox Shield - YouTube]', ...args);
    }
  }

  // ============================================
  // HIDE SHORTS SHELVES
  // ============================================

  function hideShortsContent() {
    if (!CONFIG.hideShorts) return;

    // Hide Shorts shelf renderers (homepage, browse)
    // NOTE: Do NOT use section-level selectors (ytd-item-section-renderer,
    // ytd-rich-section-renderer) with :has(a[href*="/shorts/"]) — those nuke
    // entire search result sections if even one Short is mixed in.
    const shortsShelves = document.querySelectorAll(`
      ytd-rich-shelf-renderer[is-shorts],
      ytd-reel-shelf-renderer,
      [is-shorts],
      ytd-shelf-renderer:has(ytd-reel-shelf-renderer),
      ytd-shelf-renderer:has(a[href*="/shorts/"])
    `);

    shortsShelves.forEach(shelf => {
      if (shelf.style.display !== 'none') {
        shelf.style.display = 'none';
        log('Hid Shorts shelf');
      }
    });

    // Hide individual Shorts videos in feeds and search results
    const shortsVideos = document.querySelectorAll(`
      ytd-video-renderer:has([overlay-style="SHORTS"]),
      ytd-compact-video-renderer:has([overlay-style="SHORTS"]),
      ytd-grid-video-renderer:has([overlay-style="SHORTS"]),
      ytd-video-renderer:has(a[href*="/shorts/"]),
      ytd-compact-video-renderer:has(a[href*="/shorts/"]),
      ytd-grid-video-renderer:has(a[href*="/shorts/"]),
      ytd-shorts-lockup-view-model,
      ytm-shorts-lockup-view-model-v2,
      ytd-reel-item-renderer,
      yt-lockup-view-model:has(a[href*="/shorts/"]),
      ytd-lockup-view-model:has(a[href*="/shorts/"])
    `);

    shortsVideos.forEach(video => {
      if (video.style.display !== 'none') {
        video.style.display = 'none';
        log('Hid Shorts video');
      }
    });

    // Fallback: find Shorts sections by text content
    // This catches cases where YouTube changes element names
    hideShortsShelfByText();

    // Hide Shorts chip in search filter bar
    hideShortsFilterChip();
  }

  // ============================================
  // FALLBACK: HIDE SHORTS SHELF BY TEXT CONTENT
  // ============================================

  function hideShortsShelfByText() {
    // Find any section/shelf that has a "Shorts" title heading
    // This is resilient to YouTube changing element names
    const headings = document.querySelectorAll(
      '#title, #title-text, span.style-scope, h2 span'
    );

    headings.forEach(heading => {
      if (heading.textContent.trim() === 'Shorts') {
        // Walk up to find the shelf container (NOT section-level — those
        // can contain mixed results and nuking them hides everything)
        const container = heading.closest(
          'ytd-shelf-renderer, ytd-reel-shelf-renderer, ' +
          'ytd-rich-shelf-renderer'
        );
        if (container && container.style.display !== 'none') {
          container.style.display = 'none';
          log('Hid Shorts shelf (by text fallback)');
        }
      }
    });
  }

  // ============================================
  // HIDE SHORTS FILTER CHIP IN SEARCH BAR
  // ============================================

  function hideShortsFilterChip() {
    const chips = document.querySelectorAll(
      'yt-chip-cloud-chip-renderer, yt-chip-cloud-renderer yt-formatted-string'
    );

    chips.forEach(chip => {
      if (chip.textContent.trim() === 'Shorts') {
        const chipContainer = chip.closest('yt-chip-cloud-chip-renderer');
        if (chipContainer && chipContainer.style.display !== 'none') {
          chipContainer.style.display = 'none';
          log('Hid Shorts filter chip');
        }
      }
    });
  }

  // ============================================
  // HIDE SHORTS NAVIGATION
  // ============================================

  function hideShortsNav() {
    if (!CONFIG.hideShortsNav) return;

    // Hide Shorts in mini guide (left sidebar when collapsed)
    const miniGuideShorts = document.querySelectorAll(`
      ytd-mini-guide-entry-renderer[aria-label="Shorts"],
      ytd-mini-guide-entry-renderer:has(yt-icon[icon="TAB_SHORTS"])
    `);

    miniGuideShorts.forEach(el => {
      if (el.style.display !== 'none') {
        el.style.display = 'none';
        log('Hid Shorts mini guide');
      }
    });

    // Hide Shorts in full guide (left sidebar when expanded)
    const guideShorts = document.querySelectorAll(`
      ytd-guide-entry-renderer:has(a[title="Shorts"]),
      ytd-guide-entry-renderer:has(a[href="/shorts"]),
      ytd-guide-entry-renderer:has(yt-icon[icon="TAB_SHORTS"])
    `);

    guideShorts.forEach(el => {
      if (el.style.display !== 'none') {
        el.style.display = 'none';
        log('Hid Shorts guide entry');
      }
    });

    // Hide by href
    const shortsLinks = document.querySelectorAll('a[href="/shorts"]');
    shortsLinks.forEach(link => {
      const parent = link.closest('ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer');
      if (parent && parent.style.display !== 'none') {
        parent.style.display = 'none';
        log('Hid Shorts nav link');
      }
    });
  }

  // ============================================
  // REDIRECT IF ON SHORTS PAGE
  // ============================================

  function redirectFromShorts() {
    if (window.location.pathname.startsWith('/shorts')) {
      log('On Shorts page, redirecting to home');
      window.location.href = 'https://www.youtube.com';
    }
  }

  // ============================================
  // MAIN FUNCTION
  // ============================================

  function runCleanup() {
    hideShortsContent();
    hideShortsNav();
    redirectFromShorts();
  }

  // ============================================
  // MUTATION OBSERVER
  // ============================================

  const observer = new MutationObserver((mutations) => {
    clearTimeout(window.youtubeDetoxTimeout);
    window.youtubeDetoxTimeout = setTimeout(runCleanup, 100);
  });

  function init() {
    log('Initializing YouTube cleanup');

    // Run immediately
    runCleanup();

    // Observe for dynamic content
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Handle YouTube's SPA navigation
    let lastUrl = location.href;
    new MutationObserver(() => {
      const url = location.href;
      if (url !== lastUrl) {
        lastUrl = url;
        log('URL changed, running cleanup');
        setTimeout(runCleanup, 500);
      }
    }).observe(document, { subtree: true, childList: true });
  }

  // ============================================
  // START
  // ============================================

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

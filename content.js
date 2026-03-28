/*
 * Twitter Detox Extension - Content Script
 *
 * Purpose: Hide the "For You" tab and ensure "Following" is the default view
 *
 * Why this works:
 * - Twitter uses dynamically generated class names, so we can't rely on classes
 * - Instead, we look for text content and aria-labels which are more stable
 * - We use a MutationObserver to handle Twitter's dynamic content loading
 */

(function() {
  'use strict';

  // ============================================
  // CONFIGURATION
  // ============================================

  const CONFIG = {
    hideForYou: true,           // Hide the "For You" tab
    autoClickFollowing: true,   // Auto-click "Following" when on home page
    hideTrending: true,         // Hide trending/what's happening
    hideSuggestedPosts: true,   // Hide "Posts you might like" in feed
    debug: true                 // TEMP: enabled for troubleshooting
  };

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================

  function log(...args) {
    if (CONFIG.debug) {
      console.log('[Twitter Detox]', ...args);
    }
  }

  // ============================================
  // HIDE "FOR YOU" TAB
  // ============================================

  function hideForYouTab() {
    if (!CONFIG.hideForYou) return;

    // Only run on the home timeline, not search/explore/profile pages
    if (!window.location.pathname.match(/^\/(home)?$/)) return;

    // Find all tabs in the timeline navigation
    const tabs = document.querySelectorAll('[role="tab"]');

    tabs.forEach(tab => {
      const text = tab.textContent?.toLowerCase().trim();

      // Hide if it's the "For You" or "For you" tab
      if (text === 'for you' || text === 'for you') {
        const parent = tab.closest('[role="presentation"]') || tab.parentElement;
        if (parent) {
          parent.style.display = 'none';
          log('Hid For You tab (parent)');
        } else {
          tab.style.display = 'none';
          log('Hid For You tab');
        }
      }
    });

    // Also try finding by the tab structure in home timeline
    const tabList = document.querySelector('[role="tablist"]');
    if (tabList) {
      const firstTab = tabList.querySelector('[role="presentation"]:first-child, div:first-child');
      if (firstTab) {
        const tabText = firstTab.textContent?.toLowerCase();
        if (tabText?.includes('for you')) {
          firstTab.style.display = 'none';
          log('Hid first tab (For You)');
        }
      }
    }
  }

  // ============================================
  // AUTO-CLICK "FOLLOWING" TAB
  // ============================================

  function clickFollowingTab() {
    if (!CONFIG.autoClickFollowing) return;

    // Only run on home page
    if (!window.location.pathname.match(/^\/(home)?$/)) {
      return;
    }

    const tabs = document.querySelectorAll('[role="tab"]');

    tabs.forEach(tab => {
      const text = tab.textContent?.toLowerCase().trim();
      const isSelected = tab.getAttribute('aria-selected') === 'true';

      // Click "Following" if it exists and isn't already selected
      if (text === 'following' && !isSelected) {
        log('Clicking Following tab');
        tab.click();
      }
    });
  }

  // ============================================
  // HIDE SUGGESTED/ALGORITHMIC CONTENT
  // ============================================

  function hideSuggestedContent() {
    if (!CONFIG.hideSuggestedPosts) return;

    // Only run on the home timeline, not search/explore pages
    if (!window.location.pathname.match(/^\/(home)?$/)) return;

    // Find timeline cells that contain suggested content
    const cells = document.querySelectorAll('[data-testid="cellInnerDiv"]');

    cells.forEach(cell => {
      const text = cell.textContent?.toLowerCase() || '';

      const suggestedPatterns = [
        'posts you might like',
        'suggested for you',
        'based on your',
        'you might like',
        'popular in your network'
      ];

      for (const pattern of suggestedPatterns) {
        if (text.includes(pattern)) {
          cell.style.display = 'none';
          log('Hid suggested content:', pattern);
          break;
        }
      }
    });
  }

  // ============================================
  // HIDE TRENDING SIDEBAR
  // ============================================

  function hideTrending() {
    if (!CONFIG.hideTrending) return;

    // Hide "What's happening" section
    const trending = document.querySelector('[aria-label="Timeline: Trending now"]');
    if (trending) {
      const section = trending.closest('section') || trending.closest('[data-testid="sidebarColumn"] > div > div');
      if (section) {
        section.style.display = 'none';
        log('Hid trending section');
      }
    }

    // Alternative: find by heading text
    const headings = document.querySelectorAll('h2, [role="heading"]');
    headings.forEach(heading => {
      const text = heading.textContent?.toLowerCase();
      if (text?.includes("what's happening") || text?.includes('trends for you')) {
        const section = heading.closest('section') || heading.closest('[aria-label="Timeline: Trending now"]');
        if (section) {
          section.style.display = 'none';
          log('Hid trending section by heading');
        }
      }
    });
  }

  // ============================================
  // MAIN FUNCTION - RUN ALL CLEANUP
  // ============================================

  function runCleanup() {
    hideForYouTab();
    clickFollowingTab();
    hideSuggestedContent();
    hideTrending();
  }

  // ============================================
  // MUTATION OBSERVER - HANDLE DYNAMIC CONTENT
  // ============================================

  // Twitter loads content dynamically, so we need to watch for changes
  const observer = new MutationObserver((mutations) => {
    // Debounce to avoid running too frequently
    clearTimeout(window.twitterDetoxTimeout);
    window.twitterDetoxTimeout = setTimeout(runCleanup, 100);
  });

  // Start observing once DOM is ready
  function init() {
    log('Initializing Twitter Detox extension');

    // Run immediately
    runCleanup();

    // Then observe for changes
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Also run on navigation (Twitter is a SPA)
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

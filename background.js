/*
 * Detox Shield - Background Service Worker
 *
 * Handles:
 * - Initializing detox start date
 * - Logging blocked attempts
 * - Tracking streak data
 */

// ============================================
// INITIALIZE DETOX START DATE
// ============================================

chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get(['detoxStartDate', 'blockedAttempts']);

  // Set start date if not already set
  if (!data.detoxStartDate) {
    await chrome.storage.local.set({
      detoxStartDate: new Date().toISOString(),
      blockedAttempts: []
    });
    console.log('[Detox Shield] Initialized. Your detox journey begins now.');
  }

  // Re-inject content scripts into any already-open matching tabs
  // (needed because content scripts don't auto-inject on install/update)
  await injectContentScriptsIntoExistingTabs();
});

// ============================================
// WAKE UP ON BROWSER START
// ============================================

chrome.runtime.onStartup.addListener(async () => {
  console.log('[Detox Shield] Browser started. Extension is active.');

  // Verify rules are still enabled
  const rules = await chrome.declarativeNetRequest.getEnabledRulesets();
  console.log('[Detox Shield] Active rulesets:', rules);

  // Re-inject content scripts into any tabs that opened before the
  // service worker woke up (e.g. restored tabs from previous session)
  await injectContentScriptsIntoExistingTabs();
});

// ============================================
// RE-INJECT CONTENT SCRIPTS INTO EXISTING TABS
// ============================================

async function injectContentScriptsIntoExistingTabs() {
  try {
    const tabs = await chrome.tabs.query({});

    for (const tab of tabs) {
      if (!tab.url) continue;

      // Twitter/X tabs
      if (/https:\/\/(mobile\.)?(twitter|x)\.com/.test(tab.url)) {
        await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['styles.css'] }).catch(() => {});
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] }).catch(() => {});
        console.log('[Detox Shield] Re-injected into Twitter tab:', tab.id);
      }

      // YouTube tabs
      if (/https:\/\/(www\.)?youtube\.com/.test(tab.url)) {
        await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['youtube-styles.css'] }).catch(() => {});
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['youtube-content.js'] }).catch(() => {});
        console.log('[Detox Shield] Re-injected into YouTube tab:', tab.id);
      }
    }
  } catch (e) {
    console.error('[Detox Shield] Error re-injecting content scripts:', e);
  }
}

// ============================================
// LOG BLOCKED ATTEMPTS
// ============================================

// Listen for blocked requests (for logging purposes)
chrome.declarativeNetRequest.onRuleMatchedDebug?.addListener((info) => {
  logBlockedAttempt(info.request.url);
});

async function logBlockedAttempt(url) {
  try {
    const data = await chrome.storage.local.get(['blockedAttempts']);
    const attempts = data.blockedAttempts || [];

    attempts.push({
      url: url,
      timestamp: new Date().toISOString()
    });

    // Keep only last 100 attempts to avoid storage bloat
    if (attempts.length > 100) {
      attempts.shift();
    }

    await chrome.storage.local.set({ blockedAttempts: attempts });
    console.log('[Detox Shield] Blocked:', url);
  } catch (e) {
    console.error('[Detox Shield] Error logging attempt:', e);
  }
}

// ============================================
// STREAK RESET (if needed in future)
// ============================================

// Function to reset streak (can be called from popup or options page if you add one)
async function resetStreak() {
  await chrome.storage.local.set({
    detoxStartDate: new Date().toISOString(),
    blockedAttempts: []
  });
  console.log('[Detox Shield] Streak reset.');
}

// Export for potential future use
self.resetStreak = resetStreak;

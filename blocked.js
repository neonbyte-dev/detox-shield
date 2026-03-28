/*
 * Detox Shield - Blocked Page Logic
 *
 * Handles:
 * - Calculating and displaying streak
 * - Rotating affirmations
 * - Displaying block statistics
 */

// ============================================
// AFFIRMATIONS
// ============================================

const AFFIRMATIONS = [
  "I chose this. I choose it again today.",
  "The craving is a feeling, not a truth.",
  "I have what's rare. I release what's imaginary.",
  "The 'deserve better' voice has produced a year of misery. I don't have to follow it.",
  "Their game has no end. I already have what they're searching for.",
  "I'm comparing my inside to their outside. That's a rigged game.",
  "This urge will pass in 15 minutes. I just have to not act on it.",
  "The body type preference is real. The 'I'll die without it' feeling is the hypersensitization talking.",
  "I had peace for 6 months. That's not a fantasy — it's a proven state I can return to.",
  "Every time I don't engage, I weaken the loop slightly. That's the work.",
  "I am not my thoughts. I am the one observing them.",
  "The perfect partner I'm chasing has never existed in my real life. What I have is real.",
  "Chasing a ghost isn't strength — it's self-destruction dressed up as ambition.",
  "A man who destroys something rare to chase something imaginary isn't strong. He's impulsive.",
  "The detox isn't suppression. It's finding out who I am without the noise."
];

// ============================================
// INITIALIZE PAGE
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  await displayStreak();
  displayAffirmation();
  await displayStats();
});

// ============================================
// STREAK CALCULATION & DISPLAY
// ============================================

async function displayStreak() {
  try {
    const data = await chrome.storage.local.get(['detoxStartDate']);
    let startDate = data.detoxStartDate;

    // If no start date, initialize it
    if (!startDate) {
      startDate = new Date().toISOString();
      await chrome.storage.local.set({ detoxStartDate: startDate });
    }

    // Calculate days
    const start = new Date(startDate);
    const now = new Date();
    const diffTime = Math.abs(now - start);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // Update display
    document.getElementById('streakDays').textContent = diffDays;

    // Update progress bar (goal: 180 days / 6 months)
    const goalDays = 180;
    const progress = Math.min((diffDays / goalDays) * 100, 100);
    document.getElementById('progressBar').style.setProperty('--progress', `${progress}%`);
    document.getElementById('progressText').textContent = `Day ${diffDays} of ${goalDays}`;

    // Update streak label based on progress
    const streakLabel = document.querySelector('.streak-label');
    if (diffDays === 0) {
      streakLabel.textContent = "Your detox journey begins today";
    } else if (diffDays === 1) {
      streakLabel.textContent = "day on your detox journey";
    } else if (diffDays < 7) {
      streakLabel.textContent = "days on your detox journey — first week is hardest!";
    } else if (diffDays < 30) {
      streakLabel.textContent = "days on your detox journey — you're building momentum!";
    } else if (diffDays < 90) {
      streakLabel.textContent = "days on your detox journey — the loop is weakening!";
    } else if (diffDays < 180) {
      streakLabel.textContent = "days on your detox journey — you're transforming!";
    } else {
      streakLabel.textContent = "days — you've completed the 6-month reset!";
    }

  } catch (e) {
    console.error('[Detox Shield] Error calculating streak:', e);
    document.getElementById('streakDays').textContent = '?';
  }
}

// ============================================
// AFFIRMATION DISPLAY
// ============================================

function displayAffirmation() {
  // Pick a random affirmation
  const randomIndex = Math.floor(Math.random() * AFFIRMATIONS.length);
  const affirmation = AFFIRMATIONS[randomIndex];

  document.getElementById('affirmation').textContent = affirmation;
}

// ============================================
// STATISTICS DISPLAY
// ============================================

async function displayStats() {
  try {
    const data = await chrome.storage.local.get(['blockedAttempts']);
    const attempts = data.blockedAttempts || [];

    // Total count
    const totalCount = attempts.length;
    document.getElementById('totalCount').textContent = totalCount;

    // Today's count
    const today = new Date().toDateString();
    const todayCount = attempts.filter(a => {
      return new Date(a.timestamp).toDateString() === today;
    }).length;
    document.getElementById('todayCount').textContent = todayCount;

  } catch (e) {
    console.error('[Detox Shield] Error loading stats:', e);
  }
}

// ============================================
// ACTION BUTTONS
// ============================================

function goHome() {
  window.location.href = 'https://twitter.com/home';
}

function closeTab() {
  window.close();
  // Fallback if window.close() is blocked
  setTimeout(() => {
    window.location.href = 'about:blank';
  }, 100);
}

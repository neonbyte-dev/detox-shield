# Detox Shield

A personal Chrome extension that blocks triggering sites, tracks your detox streak, and keeps you on the path to peace.

## Features

### 1. Site Blocker
Blocks 70+ sites including:
- **Adult sites** (Pornhub, XVideos, OnlyFans, etc.)
- **Dating sites** (Tinder, Bumble, Seeking Arrangement, etc.)
- **Algorithmic feeds** (Instagram, TikTok)
- **Soft porn / triggering sites** (Reddit NSFW, etc.)
- **Cam sites** (Chaturbate, etc.)

### 2. Streak Counter
- Tracks days since you started your detox
- Shows progress toward 6-month goal (180 days)
- Displays motivational messages based on your progress

### 3. Affirmation System
When you try to visit a blocked site, you see:
- Your current streak
- A rotating affirmation from your recovery plan
- A reminder that the urge will pass
- Stats on how many times you've been blocked

### 4. Twitter Cleanup
- Hides "For You" tab
- Auto-switches to "Following"
- Hides trending/suggested content

---

## Installation

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select this folder: `tools/twitter-detox-extension`
5. Done — your detox journey begins now

---

## Files

```
twitter-detox-extension/
├── manifest.json     ← Extension config
├── rules.json        ← Blocklist (70+ sites)
├── background.js     ← Streak tracking, logging
├── content.js        ← Twitter cleanup
├── styles.css        ← Twitter hide styles
├── blocked.html      ← Block page (what you see)
├── blocked.css       ← Block page styling
├── blocked.js        ← Streak counter, affirmations
├── icon.png          ← Extension icon
└── README.md         ← This file
```

---

## Blocked Sites List

### Adult Sites
- pornhub.com, xvideos.com, xhamster.com, redtube.com, youporn.com
- xnxx.com, spankbang.com, tube8.com, beeg.com, eporner.com
- brazzers.com, bangbros.com, realitykings.com, naughtyamerica.com
- And more...

### Creator/Fan Sites
- onlyfans.com, fansly.com, fanvue.com, manyvids.com
- patreon.com (can be removed if you use it for non-triggering content)

### Sugar Dating / Affairs
- seeking.com, seekingarrangement.com, sugardaddy.com
- ashleymadison.com, whatsyourprice.com, secretbenefits.com

### Dating Apps
- tinder.com, bumble.com, hinge.co, match.com
- okcupid.com, pof.com, zoosk.com, eharmony.com, badoo.com

### Algorithmic Feeds
- instagram.com, tiktok.com

### Reddit NSFW
- reddit.com/r/nsfw, reddit.com/r/gonewild, etc.
- redgifs.com

### Cam Sites
- chaturbate.com, myfreecams.com, stripchat.com, etc.

### Other
- 4chan.org, omegle.com, chatroulette.com

---

## Customization

### Add a site to blocklist

Edit `rules.json` and add a new entry:

```json
{"id": 200, "priority": 1, "action": {"type": "redirect", "redirect": {"extensionPath": "/blocked.html"}}, "condition": {"urlFilter": "||example.com", "resourceTypes": ["main_frame"]}}
```

Make sure the `id` is unique.

### Remove a site from blocklist

Delete or comment out the line in `rules.json`.

### Edit affirmations

Edit the `AFFIRMATIONS` array in `blocked.js`.

### Reset your streak

Open Chrome DevTools on any page, go to Console, and run:
```javascript
chrome.storage.local.set({ detoxStartDate: new Date().toISOString() });
```

---

## How It Works

1. When you try to visit a blocked site, Chrome's declarativeNetRequest API intercepts it
2. You're redirected to `blocked.html` instead
3. The page calculates your streak from `detoxStartDate` in storage
4. A random affirmation is displayed
5. Block attempts are logged for stats

---

## Security

This extension:
- Only runs on specified sites
- Has no external dependencies
- Makes no network requests
- All code is readable and local
- You control the blocklist

---

## FAQ

**Can I temporarily disable it?**
Go to `chrome://extensions/`, find Detox Shield, toggle it off. But remember — every disable weakens the loop you're trying to break.

**What if I need a blocked site for work?**
Edit `rules.json` to remove that specific site.

**Does this work on mobile?**
No — Chrome extensions don't work on mobile Chrome. Delete Instagram/TikTok apps and use this for desktop.

**Can I see my history of blocked attempts?**
The extension logs the last 100 attempts. You can access this via:
```javascript
chrome.storage.local.get(['blockedAttempts'], console.log);
```

---

## Your Journey

The first week is hardest. The urges are loudest.

But every time this page appears and you close the tab instead of finding a workaround — you weaken the loop.

You had peace for 6 months. You can have it again.

One day at a time.

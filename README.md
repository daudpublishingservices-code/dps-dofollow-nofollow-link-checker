<p align="center">
  <img src="icons/icon128.png" alt="DPS DoFollow NoFollow Link Checker" width="128" height="128">
</p>

# DPS DoFollow NoFollow Link Checker — v1.4.3

Free Chrome extension by D-Publishing Services.

## Icon

The icon is a chain of two interlocked links on a black square with a gold border, the same style as the landing page: the green link is a DoFollow link, the red link is a NoFollow link, and each link passes over the other at one crossing, like a real chain. Each future extension gets its own relevant symbol instead of the DPS wordmark.

## What it does
- Highlights every link on any page: green = DoFollow, red = NoFollow, purple = Sponsored, blue = UGC.
- **ON/OFF switch (v1.4.0):** a master ON/OFF button at the top of the popup turns the whole extension off — no highlighting and no scanning — and back on again. The choice is saved. The "Highlight links on page" checkbox remains for colours only.
- **Dark mode (v1.4.0):** a Dark mode / Light mode button in the popup switches the popup between dark and light themes. The choice is saved.
- **Sponsored vs Non-Sponsored (v1.2.0):** a link counts as Sponsored when it has rel="sponsored" OR it sits inside a sponsored / advertising block (class, id or data attribute saying "sponsor" / "advert"). Everything else counts as Non-Sponsored. Popup shows both counts and has Sponsored / Non-Sponsored filters. Paid links that only carry rel="nofollow" are NOT guessed as sponsored.
- **Scope (v1.1.0):** by default only the article / main content is scanned, so header, nav, footer and sidebar links are not counted. Switch to "Full page" in the popup to scan the whole page.
- Popup shows counts (total, DoFollow, NoFollow, Sponsored, Non-Sponsored, UGC, external) and the full link list with anchor text.
- Filter by All / DoFollow / NoFollow / Sponsored / Non-Sponsored / External / Internal.
- Export all links as CSV.
- Toggle highlighting on/off (preference is saved).

## Install for testing (Load unpacked)
1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** (top-right corner).
3. Click **Load unpacked** and select this folder: `dps-dofollow-nofollow-checker`.
4. Open any website and click the extension icon.

## Publish on Chrome Web Store
1. Go to https://chrome.google.com/webstore/devconsole (sign in with a Google account).
2. Developer registration: $5 one-time fee.
3. **New Item** → upload the ZIP of this folder.
4. In the store listing, add the description, screenshots and website `https://dpublishingservices.com`.

## Files
- `manifest.json` — Manifest V3, name: DPS DoFollow NoFollow Link Checker
- `content.js` — page scan + highlight + link data
- `popup.html` / `popup.css` / `popup.js` — popup UI (gold #D4AF37 / black #050505 / white)
- `icons/` — 16 / 48 / 128 px icons

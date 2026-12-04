# DPS DoFollow NoFollow Link Checker — v1.4.0

Free Chrome extension by D-Publishing Services.

## What it does
- Highlights every link on any page: green = DoFollow, red = NoFollow, purple = Sponsored, blue = UGC.
- **ON/OFF switch (v1.4.0):** a master ON/OFF button at the top of the popup turns the whole extension off — no highlighting and no scanning — and back on again. The choice is saved. The "Highlight links on page" checkbox remains for colours only.
- **Dark mode (v1.4.0):** a Dark mode / Light mode button in the popup switches the popup between dark and light themes. The choice is saved.
- **Sponsored vs Non-Sponsored (v1.2.0):** a link counts as Sponsored when it has rel="sponsored" OR it sits inside a sponsored / advertising block (class, id or data attribute saying "sponsor" / "advert"). Everything else counts as Non-Sponsored. Popup shows both counts and has Sponsored / Non-Sponsored filters. Paid links that only carry rel="nofollow" are NOT guessed as sponsored.
- **Scope (v1.1.0):** by default only the article / main content is scanned, so header, nav, footer and sidebar links are not counted. Switch to "Poora page" in the popup to scan the whole page.
- Popup shows counts (total, DoFollow, NoFollow, Sponsored, UGC, external) and the full link list with anchor text.
- Filter by All / DoFollow / NoFollow / External / Internal.
- Export all links as CSV.
- Toggle highlighting on/off (preference is saved).

## Install for testing (Load unpacked)
1. Chrome mein `chrome://extensions` kholo.
2. Upar right corner mein **Developer mode** on karo.
3. **Load unpacked** par click karo aur ye folder select karo: `dps-dofollow-nofollow-checker`.
4. Koi bhi website kholo, extension icon par click karo.

## Publish on Chrome Web Store
1. https://chrome.google.com/webstore/devconsole par jao (Google account se).
2. Developer registration: $5 one-time fee.
3. **New Item** → is folder ki ZIP upload karo.
4. Store listing mein description, screenshots aur website `https://dpublishingservices.com` add karo.

## Files
- `manifest.json` — Manifest V3, name: DPS DoFollow NoFollow Link Checker
- `content.js` — page scan + highlight + link data
- `popup.html` / `popup.css` / `popup.js` — popup UI (gold #D4AF37 / black #050505 / white)
- `icons/` — 16 / 48 / 128 px icons

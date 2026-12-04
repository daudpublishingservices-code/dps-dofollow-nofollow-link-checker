/* DPS DoFollow NoFollow Link Checker — content script.
   Scans links on the page, classifies them by rel attribute and outlines
   them in colour. Default scope is the article only, so header, nav,
   footer and sidebar links are not counted. No data leaves the browser. */
(function () {
  'use strict';

  var STYLE_ID = 'dps-link-checker-style';
  /* Outline AND text colour both follow the link type, so a nofollow link
     is a red box with red words and a dofollow link is a green box with
     green words. !important is needed because sites colour their own
     links (TechCrunch colours article links green). */
  var CSS =
    'a.dps-lf-dofollow{outline:2px solid #16a34a !important;outline-offset:1px;color:#16a34a !important;}' +
    'a.dps-lf-nofollow{outline:2px solid #dc2626 !important;outline-offset:1px;color:#dc2626 !important;}' +
    'a.dps-lf-sponsored{outline:2px solid #9333ea !important;outline-offset:1px;color:#9333ea !important;}' +
    'a.dps-lf-ugc{outline:2px solid #2563eb !important;outline-offset:1px;color:#2563eb !important;}';

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function classify(a) {
    var rel = (a.getAttribute('rel') || '').toLowerCase();
    if (isSponsoredLink(a, rel)) return 'sponsored';
    if (rel.indexOf('ugc') !== -1) return 'ugc';
    if (rel.indexOf('nofollow') !== -1) return 'nofollow';
    return 'dofollow';
  }

  /* Sponsored = rel="sponsored" OR the link sits inside a sponsored /
     advertising block (class/id/data attribute saying "sponsor" or
     "advert"). Paid links that only carry rel="nofollow" are NOT
     guessed as sponsored — that would be a false positive. */
  function isSponsoredLink(a, rel) {
    if (rel.indexOf('sponsored') !== -1) return true;
    var el = a;
    for (var level = 0; level < 6 && el; level++) {
      var cls = (el.className && typeof el.className === 'string') ? el.className.toLowerCase() : '';
      var id = (el.id || '').toLowerCase();
      if (cls.indexOf('sponsor') !== -1 || id.indexOf('sponsor') !== -1) return true;
      if (cls.indexOf('advert') !== -1 || id.indexOf('advert') !== -1) return true;
      if (el.getAttribute && el.getAttribute('data-sponsored') !== null) return true;
      el = el.parentElement;
    }
    return false;
  }

  function isInternal(a) {
    try {
      var u = new URL(a.href, location.href);
      return u.hostname === location.hostname;
    } catch (e) {
      return true;
    }
  }

  /* Scope: 'article' scans only the main article/content area.
     'full' scans the whole page (header, nav, footer, sidebar included). */
  var scope = 'article';
  var articleFound = false;

  function getScopeRoot() {
    if (scope === 'full') {
      articleFound = true;
      return document;
    }
    var selectors = [
      'article',
      'main',
      '[role="main"]',
      '[itemprop="articleBody"]',
      '.article-body',
      '.story-body',
      '.post-content',
      '.entry-content',
      '#main-content'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el && el.querySelectorAll('a[href]').length > 0) {
        articleFound = true;
        return el;
      }
    }
    articleFound = false;
    return document;
  }

  function clearHighlights() {
    var all = document.querySelectorAll('a.dps-lf-dofollow, a.dps-lf-nofollow, a.dps-lf-sponsored, a.dps-lf-ugc');
    for (var i = 0; i < all.length; i++) {
      all[i].classList.remove('dps-lf-dofollow', 'dps-lf-nofollow', 'dps-lf-sponsored', 'dps-lf-ugc');
      all[i].removeAttribute('data-dps-link-type');
    }
  }

  function scan() {
    ensureStyle();
    clearHighlights();
    if (!enabled || !highlightEnabled) return;
    var root = getScopeRoot();
    var links = root.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var type = classify(a);
      a.classList.add('dps-lf-' + type);
      a.setAttribute('data-dps-link-type', type);
    }
  }

  function collect() {
    var out = [];
    var root = getScopeRoot();
    var links = root.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var text = (a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);
      out.push({
        href: a.href,
        text: text || '(no anchor text)',
        rel: (a.getAttribute('rel') || '').toLowerCase(),
        type: classify(a),
        internal: isInternal(a)
      });
    }
    return out;
  }

  function counts(links) {
    var c = { total: links.length, dofollow: 0, nofollow: 0, sponsored: 0, ugc: 0, internal: 0, external: 0, nonSponsored: 0 };
    for (var i = 0; i < links.length; i++) {
      c[links[i].type]++;
      if (links[i].type !== 'sponsored') c.nonSponsored++;
      if (links[i].internal) c.internal++; else c.external++;
    }
    return c;
  }

  function payload() {
    var links = enabled ? collect() : [];
    return { ok: true, enabled: enabled, links: links, counts: counts(links), highlight: highlightEnabled, scope: scope, articleFound: articleFound };
  }

  var highlightEnabled = true;
  var enabled = true;

  function applyHighlight() {
    scan();
  }

  function loadPrefs() {
    if (chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get({ dpsHighlight: true, dpsScope: 'article', dpsEnabled: true }, function (res) {
        highlightEnabled = res.dpsHighlight !== false;
        enabled = res.dpsEnabled !== false;
        scope = res.dpsScope === 'full' ? 'full' : 'article';
        scan();
        applyHighlight();
      });
    } else {
      scan();
    }
  }

  loadPrefs();

  var debounce = null;
  var observer = new MutationObserver(function () {
    clearTimeout(debounce);
    debounce = setTimeout(scan, 400);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
    if (!msg) return;
    if (msg.type === 'DPS_GET_LINKS' || msg.type === 'DPS_RESCAN') {
      scan();
      sendResponse(payload());
      return true;
    }
    if (msg.type === 'DPS_SET_ENABLED') {
      enabled = !!msg.enabled;
      if (chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.set({ dpsEnabled: enabled });
      }
      scan();
      sendResponse(payload());
      return true;
    }
    if (msg.type === 'DPS_SET_HIGHLIGHT') {
      highlightEnabled = !!msg.enabled;
      if (chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.set({ dpsHighlight: highlightEnabled });
      }
      applyHighlight();
      sendResponse({ ok: true, highlight: highlightEnabled });
      return true;
    }
    if (msg.type === 'DPS_SET_SCOPE') {
      scope = msg.scope === 'full' ? 'full' : 'article';
      if (chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.set({ dpsScope: scope });
      }
      scan();
      sendResponse(payload());
      return true;
    }
  });
})();

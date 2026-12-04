/* DPS DoFollow NoFollow Link Checker — popup logic. */
(function () {
  'use strict';

  var allLinks = [];
  var currentFilter = 'all';
  var currentEnabled = true;
  var currentTheme = 'light';
  var tabId = null;

  var els = {};
  ['notice', 'c-total', 'c-dofollow', 'c-nofollow', 'c-sponsored', 'c-nonsponsored', 'c-ugc', 'c-external',
   'highlight-toggle', 'rescan', 'export', 'link-list', 'empty', 'power-toggle', 'theme-toggle'].forEach(function (id) {
    els[id] = document.getElementById(id);
  });

  function showNotice(text) {
    els.notice.textContent = text;
    els.notice.classList.remove('hidden');
  }

  function setCounts(c) {
    els['c-total'].textContent = c.total;
    els['c-dofollow'].textContent = c.dofollow;
    els['c-nofollow'].textContent = c.nofollow;
    els['c-sponsored'].textContent = c.sponsored;
    els['c-nonsponsored'].textContent = c.nonSponsored || 0;
    els['c-ugc'].textContent = c.ugc;
    els['c-external'].textContent = c.external;
  }

  function filteredLinks() {
    if (currentFilter === 'all') return allLinks;
    if (currentFilter === 'external') return allLinks.filter(function (l) { return !l.internal; });
    if (currentFilter === 'internal') return allLinks.filter(function (l) { return l.internal; });
    if (currentFilter === 'nonsponsored') return allLinks.filter(function (l) { return l.type !== 'sponsored'; });
    return allLinks.filter(function (l) { return l.type === currentFilter; });
  }

  function renderList() {
    var list = filteredLinks().slice(0, 200);
    els['link-list'].innerHTML = '';
    els.empty.classList.toggle('hidden', list.length > 0);
    list.forEach(function (l) {
      var li = document.createElement('li');
      var anchor = document.createElement('span');
      anchor.className = 'anchor';
      anchor.textContent = l.text;
      var url = document.createElement('a');
      url.className = 'url';
      url.textContent = l.href;
      url.href = l.href;
      url.target = '_blank';
      var tag = document.createElement('span');
      tag.className = 'tag ' + l.type;
      tag.textContent = l.type.toUpperCase();
      li.appendChild(anchor);
      li.appendChild(url);
      li.appendChild(tag);
      if (!l.internal) {
        var ext = document.createElement('span');
        ext.className = 'tag ext';
        ext.textContent = 'EXTERNAL';
        li.appendChild(ext);
      }
      els['link-list'].appendChild(li);
    });
  }

  function render(data) {
    currentEnabled = data.enabled !== false;
    els['power-toggle'].textContent = currentEnabled ? 'ON' : 'OFF';
    els['power-toggle'].classList.toggle('on', currentEnabled);
    els['power-toggle'].classList.toggle('off', !currentEnabled);
    document.body.classList.toggle('off', !currentEnabled);
    if (!currentEnabled) {
      allLinks = [];
      setCounts({ total: 0, dofollow: 0, nofollow: 0, sponsored: 0, ugc: 0, external: 0, nonSponsored: 0 });
      showNotice('Extension is OFF. Turn it on to scan links.');
      renderList();
      return;
    }
    allLinks = data.links || [];
    setCounts(data.counts || { total: 0, dofollow: 0, nofollow: 0, sponsored: 0, ugc: 0, external: 0 });
    els['highlight-toggle'].checked = data.highlight !== false;
    document.querySelectorAll('.scope-chip').forEach(function (c) {
      c.classList.toggle('active', c.getAttribute('data-scope') === (data.scope || 'article'));
    });
    if (data.scope === 'article' && data.articleFound === false) {
      showNotice('No article area found on this page, so the whole page is being scanned. You can also choose "Full page".');
    } else {
      els.notice.classList.add('hidden');
    }
    renderList();
  }

  function request(type, done) {
    if (tabId === null) return;
    chrome.tabs.sendMessage(tabId, { type: type }, function (res) {
      if (chrome.runtime.lastError || !res || !res.ok) {
        showNotice('Could not scan the links on this page. Reload the page and try again.');
        return;
      }
      if (done) done(res);
    });
  }

  els['power-toggle'].addEventListener('click', function () {
    if (tabId === null) {
      showNotice('Open a website first, then the extension will work. It does not work on Chrome’s own pages.');
      return;
    }
    chrome.tabs.sendMessage(tabId, { type: 'DPS_SET_ENABLED', enabled: !currentEnabled }, function (res) {
      if (chrome.runtime.lastError || !res || !res.ok) {
        showNotice('Could not change the extension state. Reload the page and try again.');
        return;
      }
      render(res);
    });
  });

  function applyTheme(theme) {
    document.body.classList.toggle('dark', theme === 'dark');
    els['theme-toggle'].textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  }
  if (chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get({ dpsTheme: 'light' }, function (res) {
      currentTheme = res.dpsTheme === 'dark' ? 'dark' : 'light';
      applyTheme(currentTheme);
    });
  }
  els['theme-toggle'].addEventListener('click', function () {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
    if (chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set({ dpsTheme: currentTheme });
    }
  });

  els['highlight-toggle'].addEventListener('change', function () {
    chrome.tabs.sendMessage(tabId, { type: 'DPS_SET_HIGHLIGHT', enabled: els['highlight-toggle'].checked });
  });

  els.rescan.addEventListener('click', function () {
    request('DPS_RESCAN', render);
  });

  els.export.addEventListener('click', function () {
    var rows = [['Anchor Text', 'URL', 'Type', 'Rel', 'Internal/External']];
    allLinks.forEach(function (l) {
      rows.push([l.text, l.href, l.type, l.rel || '', l.internal ? 'internal' : 'external']);
    });
    var csv = rows.map(function (r) {
      return r.map(function (cell) {
        return '"' + String(cell).replace(/"/g, '""') + '"';
      }).join(',');
    }).join('\n');
    var blob = new Blob([csv], { type: 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dps-links.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.querySelectorAll('.filters .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('.filters .chip').forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      currentFilter = chip.getAttribute('data-filter');
      renderList();
    });
  });

  document.querySelectorAll('.scope-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var scope = chip.getAttribute('data-scope');
      chrome.tabs.sendMessage(tabId, { type: 'DPS_SET_SCOPE', scope: scope }, function (res) {
        if (chrome.runtime.lastError || !res || !res.ok) {
          showNotice('Scope could not be changed. Reload the page and try again.');
          return;
        }
        render(res);
      });
    });
  });

  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    var tab = tabs && tabs[0];
    if (!tab || !tab.url || !/^https?:/.test(tab.url)) {
      showNotice('Open a website first, then the extension will work. It does not work on Chrome\u2019s own pages.');
      return;
    }
    tabId = tab.id;
    request('DPS_GET_LINKS', render);
  });
})();

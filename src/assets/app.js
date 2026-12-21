// Player5 Studio — search/filter, EN/မြန်မာ toggle, live status, install prompt.
(function () {
  'use strict';

  document.getElementById('year').textContent = new Date().getFullYear();

  // Language toggle: EN default shows English + Burmese sub-lines (as before);
  // မြန်မာ mode hides the English lines and promotes the Burmese ones.
  var toggle = document.getElementById('lang-toggle');
  toggle.addEventListener('click', function () {
    var next = document.body.dataset.lang === 'en' ? 'my' : 'en';
    document.body.dataset.lang = next;
    document.documentElement.lang = next === 'my' ? 'my' : 'en';
    toggle.textContent = next === 'en' ? 'မြန်မာ' : 'English';
    try { localStorage.setItem('p5-lang', next); } catch (e) {}
  });
  try {
    if (localStorage.getItem('p5-lang') === 'my') toggle.click();
  } catch (e) {}

  // Search + category filter over the server-rendered cards.
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var empty = document.getElementById('empty');
  var activeFilter = 'all';
  var query = '';

  function applyFilter() {
    var keyword = query.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var matchesFilter = activeFilter === 'all' || card.dataset.category === activeFilter;
      var matchesQuery = !keyword || card.dataset.search.toLowerCase().indexOf(keyword) !== -1;
      var show = matchesFilter && matchesQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    empty.hidden = visible !== 0;
  }

  document.getElementById('search').addEventListener('input', function (event) {
    query = event.target.value;
    applyFilter();
  });
  document.querySelectorAll('[data-filter]').forEach(function (button) {
    button.addEventListener('click', function () {
      activeFilter = button.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach(function (b) {
        b.classList.toggle('active', b === button);
      });
      applyFilter();
    });
  });

  // Live status with retry: a single failed fetch (cold start / flaky mobile
  // network) must not mark every project Offline. Same-origin /api/status
  // first (Vercel function); on static-only hosting fall back to production.
  var statusEls = document.querySelectorAll('[data-status]');
  var liveCount = document.getElementById('live-count');

  function renderStatuses(projects) {
    var up = 0;
    statusEls.forEach(function (el) {
      var state = projects[el.dataset.status];
      if (state === undefined) { el.hidden = true; return; }
      el.hidden = false;
      el.className = 'status ' + (state ? 'up' : 'down');
      el.innerHTML = '<i></i>' + (state ? 'Live' : 'Offline');
      if (state) up += 1;
    });
    liveCount.textContent = up + ' / ' + statusEls.length;
  }

  function fetchStatuses(url) {
    return fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(6000) })
      .then(function (response) {
        if (!response.ok) throw new Error('status ' + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data.projects || !Object.keys(data.projects).length) {
          throw new Error('empty status payload');
        }
        return data.projects;
      });
  }

  function loadStatuses() {
    var delays = [0, 2000, 5000];
    var attempt = function (index) {
      if (index >= delays.length) {
        var allDown = {};
        statusEls.forEach(function (el) { allDown[el.dataset.status] = false; });
        renderStatuses(allDown);
        return;
      }
      setTimeout(function () {
        fetchStatuses('/api/status?t=' + Date.now())
          .catch(function () {
            return fetchStatuses('https://studio-player5.vercel.app/api/status?t=' + Date.now());
          })
          .then(renderStatuses)
          .catch(function () { attempt(index + 1); });
      }, delays[index]);
    };
    attempt(0);
  }
  loadStatuses();

  // Install prompt (only when the browser offers it, per README).
  var installPrompt = null;
  var installButton = document.getElementById('install');
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });
  installButton.addEventListener('click', function () {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then(function () {
      installPrompt = null;
      installButton.hidden = true;
    });
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
})();

// Liquid Glass pointer light on buttons (subtle)
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
document.addEventListener('pointermove',function(e){var t=e.target.closest('.btn,.top-contact,.lang-toggle,.install,.filters button');if(!t)return;var r=t.getBoundingClientRect();t.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');t.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');},{passive:true});})();

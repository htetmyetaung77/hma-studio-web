// Player5 Studio — search/filter, live status, install prompt.
(function () {
  'use strict';

  document.getElementById('year').textContent = new Date().getFullYear();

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
    document.getElementById('project-grid').classList.toggle(
      'hud-filtering', activeFilter !== 'all' || keyword !== '');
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
document.addEventListener('pointermove',function(e){var t=e.target.closest('.btn,.top-contact,.install,.filters button');if(!t)return;var r=t.getBoundingClientRect();t.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');t.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');},{passive:true});})();

// December snowfall (winter overlay; auto-off outside December)
(function () {
  'use strict';
  if (new Date().getMonth() !== 11) return; // December only
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'snow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return; }

  var W = 0, H = 0, flakes = [], raf = null, last = 0;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;
    var count = Math.max(35, Math.min(90, Math.round(W / 14)));
    flakes = [];
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1 + Math.random() * 2.4,
        speed: 22 + Math.random() * 42,      // px per second
        sway: 10 + Math.random() * 26,       // horizontal sway amplitude
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.5
      });
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed * dt;
      f.phase += dt * 0.9;
      var x = f.x + Math.sin(f.phase) * f.sway * 0.35;
      if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
      if (x < -6) f.x += W + 12;
      if (x > W + 6) f.x -= W + 12;
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(235,248,255,' + f.alpha + ')';
      ctx.fill();
    }
  }

  function start() {
    if (raf === null && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function stop() {
    if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
  }

  resize();
  start();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
})();

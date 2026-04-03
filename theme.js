/* ============================================================
   BloomCare — Theme System  (theme.js)
   Drop <link rel="stylesheet" href="theme.css"> and
       <script src="theme.js"></script>
   into any page's <head> / before </body>.
   No dependencies. No framework.
============================================================ */
(function () {
  'use strict';

  /* ── Theme definitions ── */
  var THEMES = [
    {
      id: 'light',
      name: 'Light Elegant',
      desc: 'Clean & classic',
      swatches: ['#e91e8c', '#9c27b0', '#fdf4f9']
    },
    {
      id: 'dark',
      name: 'Dark Premium',
      desc: 'Bold neon glow',
      swatches: ['#e040fb', '#7c4dff', '#0f0a14']
    },
    {
      id: 'pastel',
      name: 'Feminine Pastel',
      desc: 'Soft & dreamy',
      swatches: ['#f06292', '#ce93d8', '#fff0f6']
    },
    {
      id: 'nature',
      name: 'Nature Calm',
      desc: 'Earthy & fresh',
      swatches: ['#2e7d32', '#558b2f', '#f1f8f1']
    },
    {
      id: 'sunset',
      name: 'Sunset Glow',
      desc: 'Warm & vibrant',
      swatches: ['#f4511e', '#e91e8c', '#fff8f0']
    },
    {
      id: 'ocean',
      name: 'Ocean Blue',
      desc: 'Cool & serene',
      swatches: ['#0288d1', '#00bcd4', '#e8f4fd']
    }
  ];

  var STORAGE_KEY = 'bloom-theme';
  var AUTO_KEY    = 'bloom-theme-auto';
  var currentTheme = 'light';
  var autoMode     = false;

  /* ── Apply theme to <html> ── */
  function applyTheme(id) {
    currentTheme = id;
    document.documentElement.setAttribute('data-theme', id);
    try { localStorage.setItem(STORAGE_KEY, id); } catch (e) {}
    updateCards();
  }

  /* ── Detect system preference ── */
  function systemTheme() {
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
      ? 'dark' : 'light';
  }

  /* ── Auto mode ── */
  function setAutoMode(on) {
    autoMode = on;
    try { localStorage.setItem(AUTO_KEY, on ? '1' : '0'); } catch (e) {}
    if (on) applyTheme(systemTheme());
    var toggle = document.getElementById('bt-auto-toggle');
    if (toggle) toggle.checked = on;
  }

  /* ── Update card active states ── */
  function updateCards() {
    document.querySelectorAll('.bt-card').forEach(function (card) {
      var active = card.dataset.themeId === currentTheme;
      card.classList.toggle('bt-card--active', active);
    });
  }

  /* ── Build panel HTML ── */
  function buildPanel() {
    if (document.getElementById('bt-panel')) return; /* already injected */

    /* FAB */
    var fab = document.createElement('button');
    fab.id = 'bt-fab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Open theme selector');
    fab.textContent = '🎨';
    fab.addEventListener('click', togglePanel);
    document.body.appendChild(fab);

    /* Panel */
    var panel = document.createElement('div');
    panel.id = 'bt-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Theme selector');

    /* Header */
    var header = document.createElement('div');
    header.className = 'bt-panel__header';
    header.innerHTML =
      '<span class="bt-panel__title">🎨 Choose Theme</span>' +
      '<button class="bt-panel__close" id="bt-close" type="button" aria-label="Close theme panel">✕</button>';
    panel.appendChild(header);

    /* Auto mode row */
    var autoRow = document.createElement('div');
    autoRow.className = 'bt-auto-row';
    autoRow.innerHTML =
      '<div>' +
        '<div class="bt-auto-label">Auto Mode</div>' +
        '<div class="bt-auto-sub">Follow system dark/light</div>' +
      '</div>' +
      '<label class="bt-toggle" aria-label="Auto mode toggle">' +
        '<input type="checkbox" id="bt-auto-toggle" />' +
        '<span class="bt-toggle__track"></span>' +
      '</label>';
    panel.appendChild(autoRow);

    /* Theme grid */
    var grid = document.createElement('div');
    grid.className = 'bt-grid';

    THEMES.forEach(function (t) {
      var card = document.createElement('div');
      card.className = 'bt-card';
      card.dataset.themeId = t.id;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', 'Select ' + t.name + ' theme');

      var swatchHtml = t.swatches.map(function (c) {
        return '<span class="bt-swatch" style="background:' + c + '"></span>';
      }).join('');

      card.innerHTML =
        '<span class="bt-card__check" aria-hidden="true">✓</span>' +
        '<div class="bt-card__swatches">' + swatchHtml + '</div>' +
        '<div class="bt-card__name">' + t.name + '</div>' +
        '<div class="bt-card__desc">' + t.desc + '</div>';

      card.addEventListener('click', function () {
        setAutoMode(false);
        applyTheme(t.id);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAutoMode(false); applyTheme(t.id); }
      });

      grid.appendChild(card);
    });

    panel.appendChild(grid);
    document.body.appendChild(panel);

    /* Wire close button */
    document.getElementById('bt-close').addEventListener('click', closePanel);

    /* Wire auto toggle */
    document.getElementById('bt-auto-toggle').addEventListener('change', function () {
      setAutoMode(this.checked);
    });

    /* Close on outside click */
    document.addEventListener('click', function (e) {
      var p = document.getElementById('bt-panel');
      var f = document.getElementById('bt-fab');
      if (p && p.classList.contains('bt-open') && !p.contains(e.target) && e.target !== f) {
        closePanel();
      }
    });

    /* Close on Escape */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePanel();
    });

    /* Sync system preference changes */
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
        if (autoMode) applyTheme(systemTheme());
      });
    }

    updateCards();
    if (autoMode) document.getElementById('bt-auto-toggle').checked = true;
  }

  function openPanel() {
    var p = document.getElementById('bt-panel');
    if (p) p.classList.add('bt-open');
  }

  function closePanel() {
    var p = document.getElementById('bt-panel');
    if (p) p.classList.remove('bt-open');
  }

  function togglePanel() {
    var p = document.getElementById('bt-panel');
    if (!p) { buildPanel(); openPanel(); return; }
    p.classList.contains('bt-open') ? closePanel() : openPanel();
  }

  /* ── Init ── */
  function init() {
    /* Restore auto mode */
    try {
      var savedAuto = localStorage.getItem(AUTO_KEY);
      if (savedAuto === '1') { autoMode = true; }
    } catch (e) {}

    /* Restore or detect theme */
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}

    if (autoMode) {
      applyTheme(systemTheme());
    } else if (saved && THEMES.some(function (t) { return t.id === saved; })) {
      applyTheme(saved);
    } else {
      applyTheme('light');
    }

    /* Build UI after DOM is ready */
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', buildPanel);
    } else {
      buildPanel();
    }
  }

  init();

}());

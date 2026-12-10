(function () {
  var root = document.documentElement;

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { return null; }
  }

  // Theme buttons in the settings panel
  var themeSet = Array.prototype.slice.call(document.querySelectorAll('[data-theme-set]'));
  function syncThemeSet() {
    themeSet.forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.themeSet === root.dataset.theme ? 'true' : 'false');
    });
  }
  themeSet.forEach(function (b) {
    b.addEventListener('click', function () {
      root.dataset.theme = b.dataset.themeSet;
      store('c4p-theme', root.dataset.theme);
      syncThemeSet();
    });
  });
  syncThemeSet();

  // Settings menu
  var settingsBtn = document.querySelector('.settings-btn');
  var panel = document.getElementById('settings-panel');
  if (settingsBtn && panel) {
    var setOpen = function (open) {
      panel.hidden = !open;
      settingsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    settingsBtn.addEventListener('click', function () { setOpen(panel.hidden); });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !settingsBtn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { setOpen(false); settingsBtn.focus(); }
    });
  }

  // Chords toggle
  var chordsBtn = document.querySelector('.chords-btn');
  function syncChords() {
    chordsBtn.setAttribute('aria-pressed', root.dataset.chords === 'off' ? 'false' : 'true');
  }
  if (chordsBtn) {
    syncChords();
    chordsBtn.addEventListener('click', function () {
      root.dataset.chords = root.dataset.chords === 'off' ? 'on' : 'off';
      store('c4p-chords', root.dataset.chords);
      syncChords();
    });
  }

  // Twinkling lights toggle
  var twinkleBtn = document.querySelector('.twinkle-btn');
  if (twinkleBtn) {
    var syncTwinkle = function () {
      twinkleBtn.setAttribute('aria-pressed', root.dataset.twinkle === 'off' ? 'false' : 'true');
    };
    syncTwinkle();
    twinkleBtn.addEventListener('click', function () {
      root.dataset.twinkle = root.dataset.twinkle === 'off' ? 'on' : 'off';
      store('c4p-twinkle', root.dataset.twinkle);
      syncTwinkle();
    });
  }

  // Text size
  var smaller = document.querySelector('[data-size-step="-1"]');
  var larger = document.querySelector('[data-size-step="1"]');
  function syncSize() {
    var s = Number(root.dataset.size || 0);
    if (smaller) smaller.disabled = s <= 0;
    if (larger) larger.disabled = s >= 2;
  }
  [smaller, larger].forEach(function (btn) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      var s = Math.max(0, Math.min(2, Number(root.dataset.size || 0) + Number(btn.dataset.sizeStep)));
      root.dataset.size = String(s);
      store('c4p-size', root.dataset.size);
      syncSize();
    });
  });
  syncSize();

  // Song search
  var find = document.getElementById('find');
  if (find) {
    var groups = Array.prototype.slice.call(document.querySelectorAll('.group'));
    var noMatch = document.querySelector('.no-match');
    var noMatchQ = document.querySelector('.no-match-q');
    var norm = function (s) {
      return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '');
    };
    var filter = function () {
      var q = norm(find.value.trim());
      var any = false;
      groups.forEach(function (g) {
        var n = 0;
        g.querySelectorAll('li').forEach(function (li) {
          var show = !q || norm(li.dataset.title).indexOf(q) !== -1;
          li.hidden = !show;
          if (show) n++;
        });
        g.hidden = n === 0;
        g.querySelector('.count').textContent = n + (n === 1 ? ' song' : ' songs');
        if (n) any = true;
      });
      noMatch.hidden = any;
      noMatchQ.textContent = find.value.trim();
    };
    find.addEventListener('input', filter);
    if (find.value) filter();
  }
})();

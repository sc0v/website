/* Page interactions for the homepage and the schedule pages: the 3D hero,
   countdown, traditions card fan, prize wheel, schedule day tabs and the
   photo reel. Each part runs only when its elements are on the page, and
   Three.js is fetched only where the hero canvas exists. No dependencies.
   Everything here is an enhancement: without JavaScript the pages show a
   static red hero, all three traditions, every day's events and a
   scrollable photo strip. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var byId = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---- 3D hero ----------------------------------------------------------
     Three.js (~600 KB) is fetched only when WebGL works. Until the scene is
     running the hero keeps its static title (.hero--static). */
  var hero = document.querySelector('.hero');
  var canvas = byId('carnival-canvas');
  var scene = null;

  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
  function loadScript(src, done) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = done;
    s.onerror = function () { console.warn('Could not load ' + src + '; keeping the static hero.'); };
    document.body.appendChild(s);
  }
  function startScene() {
    try {
      scene = window.initCarnivalScene(canvas, hero, window.THREE);
      hero.classList.remove('hero--static');
    } catch (e) {
      console.warn('3D scene failed to start; keeping the static hero.', e);
    }
  }
  if (hero && canvas && hasWebGL()) {
    loadScript('js/vendor/three.min.js', function () { loadScript('js/carnival-scene.js', startScene); });
  }
  var rollBtn = byId('roll-btn');
  if (rollBtn) rollBtn.addEventListener('click', function () { if (scene) scene.roll(); });

  /* ---- Countdown to the Midway opening: 3pm on April 15, 2027 in
     Pittsburgh (EDT, UTC-4), so 19:00 UTC for every visitor. Months are
     0-based: 3 = April. */
  var target = Date.UTC(2027, 3, 15, 19, 0, 0);
  var cdDays = byId('cd-days'), cdHours = byId('cd-hours'), cdMins = byId('cd-mins');
  function tick() {
    var ms = Math.max(0, target - Date.now());
    var d = Math.floor(ms / 86400000); ms -= d * 86400000;
    var h = Math.floor(ms / 3600000); ms -= h * 3600000;
    var m = Math.floor(ms / 60000);
    cdDays.textContent = String(d);
    cdHours.textContent = String(h).padStart(2, '0');
    cdMins.textContent = String(m).padStart(2, '0');
  }
  if (cdDays) { tick(); setInterval(tick, 30000); }

  /* ---- Traditions: a fanned hand of cards -------------------------------
     Each card shows its matching .pick panel. The spread narrows to fit. */
  var fan = byId('fan');
  if (fan) {
    var cards = all('.card', fan);
    var picks = all('.pick');
    var selected = 0;
    var layout = function () {
      var spread = Math.max(56, Math.min(130, (fan.clientWidth - cards[0].offsetWidth) / 2 + 10));
      cards.forEach(function (c, i) {
        var d = i - 1, on = i === selected;
        c.style.transform = 'translateX(' + (d * spread) + 'px) translateY(' + (on ? -26 : Math.abs(d) * 14) + 'px) rotate(' + (on ? 0 : d * 10) + 'deg) scale(' + (on ? 1.06 : 1) + ')';
        c.style.zIndex = String(on ? 10 : 5 - Math.abs(i - selected));
      });
    };
    var pick = function (i) {
      selected = i;
      cards.forEach(function (c, j) { c.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      picks.forEach(function (p, j) { p.hidden = j !== i; });
      layout();
    };
    cards.forEach(function (c, i) { c.addEventListener('click', function () { pick(i); }); });
    window.addEventListener('resize', layout);
    fan.classList.add('fan--live');
    pick(0);
  }

  /* ---- Prize wheel: slice i is centred i * 60deg clockwise from the pointer */
  var wheel = byId('wheel-svg'), result = byId('wheel-result'), spinBtn = byId('spin-btn');
  if (wheel && spinBtn) {
    var labels = all('text', wheel).map(function (t) { return t.textContent.charAt(0) + t.textContent.slice(1).toLowerCase(); });
    var rot = 0, wheelTimer = 0;
    spinBtn.addEventListener('click', function () {
      rot += 1440 + Math.floor(Math.random() * 360);
      var idx = Math.round(((360 - (rot % 360)) % 360) / 60) % labels.length;
      wheel.style.transform = 'rotate(' + rot + 'deg)';
      clearTimeout(wheelTimer);
      result.textContent = reduce ? '' : 'Spinning…';
      wheelTimer = setTimeout(function () { result.textContent = 'Start with: ' + labels[idx] + '!'; }, reduce ? 0 : 3700);
    });
  }

  /* ---- Schedule: day tickets become tabs over the day panels ------------ */
  var days = byId('days');
  if (days) {
    var tabs = all('.day', days);
    days.setAttribute('role', 'tablist');
    days.setAttribute('aria-label', 'Carnival days');
    var select = function (i, focus) {
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        byId(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.setAttribute('role', 'tab');
      var panel = byId(t.getAttribute('aria-controls'));
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', t.id);
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        select((n + tabs.length) % tabs.length, true);
      });
    });
    days.hidden = false;
    select(0);
  }

  /* ---- Photo reel: previous / next buttons over a scroll-snap strip ------ */
  var track = byId('reel-track');
  if (track) {
    var prev = byId('reel-prev'), next = byId('reel-next');
    var step = function () {
      var first = track.querySelector('li');
      return first ? first.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth;
    };
    var update = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    };
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    byId('reel-controls').hidden = false;
    update();
  }
})();

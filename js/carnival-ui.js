/* Page interactions for the homepage and the schedule pages: the painted hero,
   countdown, traditions card fan, prize wheel and schedule day tabs.
   Each part runs only when its elements are on the page.
   No dependencies.
   Everything here is an enhancement: without JavaScript the pages show a
   static hero, all three traditions, and every day's events. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var byId = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---- Painted hero -----------------------------------------------------
     Until the scene is running the hero keeps its static title
     (.hero--static). */
  var hero = document.querySelector('.hero');
  var canvas = byId('carnival-canvas');
  // For choosing which rides to keep. Hidden: open localhost:8000/?rides to
  // see it. Never appears on the live site. Choices last until the page is reloaded.
  function addRideToggles(scene) {
    var bar = document.createElement('div');
    bar.className = 'ride-toggles';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Show or hide rides (preview only)');
    [['carousel', 'carousel'], ['coaster', 'roller coaster'], ['wheel', 'Ferris wheel'], ['tent', 'tent']].forEach(function (ride) {
      var btn = document.createElement('button'), on = scene.isVisible(ride[0]);
      var label = function () {
        btn.textContent = (on ? 'Hide ' : 'Show ') + ride[1];
        btn.classList.toggle('is-off', !on);
      };
      btn.type = 'button';
      btn.addEventListener('click', function () { on = !on; scene.setVisible(ride[0], on); label(); });
      label();
      bar.appendChild(btn);
    });
    document.body.appendChild(bar);
  }
  if (hero && canvas) {
    var script = document.createElement('script');
    script.src = 'js/carnival-scene-2d.js';
    script.onload = function () {
      try {
        var scene = window.initCarnivalScene2D(canvas, hero);
        hero.classList.remove('hero--static');
        if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && /[?&]rides\b/.test(location.search)) addRideToggles(scene);
      } catch (e) {
        console.warn('The hero scene failed to start; keeping the static hero.', e);
      }
    };
    script.onerror = function () { console.warn('Could not load the hero scene; keeping the static hero.'); };
    document.body.appendChild(script);
  }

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
      var spread = Math.max(48, Math.min(130, (fan.clientWidth - cards[0].offsetWidth) / 2 - 10));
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
})();

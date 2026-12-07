/* Booth Status (downtime.shtml): polls the booth downtime feed every 30
   seconds and shows each booth as a card with an Open or Closed pill.
   A booth counts as open only while Midway is open and its organization
   has not marked downtime. Midway hours are checked in Pittsburgh time,
   whatever the visitor's time zone. No dependencies. */
(function () {
  var FEED = 'https://binder.springcarnival.org/downtime.json';

  // Day of week (0 = Sunday) -> Midway hours, 24-hour clock
  var midwayHours = {
    4: { open: 15, close: 23 }, // thursday 3pm-11pm
    5: { open: 11, close: 22 }, // friday 11am-10pm
    6: { open: 11, close: 23 }  // saturday 11am-11pm
  };

  // Organization (as named in the feed) -> booth theme. Organizations not
  // listed here are not shown.
  var boothNames = {
    'SSA/HKSA/FSA/KASA': "Monster's Inc",
    'Society of Women Engineers': 'Pitch Perfect',
    'KGB/PRISM': 'Sharknado',
    'MENASA/Spirit': 'Aladdin',
    'American Society of Civil Engineers': 'The Lego Movie',
    'Sustainable Earth/Theme Park Engineering Group': 'Jurassic Park',

    'Alpha Chi Omega': 'Inside Out',
    'Fringe': "Muppet's Movie",
    'Delta Delta Delta': 'Jaws',
    'Alpha Phi': 'Barbie',
    'Chinese Students Association': 'Mulan',
    'Taiwanese Students Association': 'La La Land',
    'Alpha Phi Omega': 'Concessions',
    'Student Dormitory Council': 'Wall-E',

    'Delta Gamma': 'Charlie and the Chocolate Factory',
    'Phi Delta Theta': 'Men in Black',
    'Asian Student Association': "Howl's Moving Castle",
    'Sigma Phi Epsilon': 'Indiana Jones',
    'Kappa Alpha Theta': 'Interstellar',
    'Kappa Kappa Gamma': 'Toy Story',
    'Alpha Epsilon Pi': "The Simpson's Movie/Universe"
  };

  var grid = document.getElementById('booth-status');
  var notice = document.getElementById('midway-notice');
  var meta = document.getElementById('status-meta');
  if (!grid) return;

  var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function pittsburghNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date())
      .forEach(function (p) { parts[p.type] = p.value; });
    return { day: DAYS[parts.weekday], hour: parseInt(parts.hour, 10) };
  }

  function isMidwayOpen() {
    var now = pittsburghNow();
    var hours = midwayHours[now.day];
    return !!hours && now.hour >= hours.open && now.hour < hours.close;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function render(data) {
    var midwayOpen = isMidwayOpen();
    notice.hidden = midwayOpen;
    var openCount = 0, total = 0;
    var frag = document.createDocumentFragment();

    Object.keys(data).sort().forEach(function (org) {
      var booth = boothNames[org];
      if (!booth) return;
      var isOpen = !!data[org] && midwayOpen;
      total++; if (isOpen) openCount++;

      var li = el('li', 'status-card' + (isOpen ? '' : ' status-card--closed'));
      li.appendChild(el('h2', 'status-card__booth', booth));
      if (booth !== org) li.appendChild(el('p', 'status-card__org', 'By ' + org));
      var pill = el('p', 'status-pill ' + (isOpen ? 'status-pill--open' : 'status-pill--closed'));
      pill.appendChild(el('span', 'status-pill__dot'));
      pill.appendChild(document.createTextNode(isOpen ? 'Open' : 'Closed'));
      li.appendChild(pill);
      frag.appendChild(li);
    });

    grid.replaceChildren(frag);
    grid.setAttribute('aria-busy', 'false');
    var time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    meta.textContent = openCount + ' of ' + total + ' booths open · Updated ' + time;
  }

  function load() {
    fetch(FEED, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(render)
      .catch(function (err) {
        console.error('Error fetching downtime data:', err);
        meta.textContent = "Couldn't load booth status. Trying again in 30 seconds.";
      });
  }

  load();
  setInterval(load, 30000);
})();

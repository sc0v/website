/* Site navigation: dropdown disclosures and the phone menu. No dependencies.
   Markup lives in html/navigation.html; styles in css/carnival.css. */
(function () {
  var nav = document.getElementById('site-nav');
  if (!nav) return;
  nav.classList.add('js');

  var toggle = nav.querySelector('.site-nav__toggle');
  var groups = Array.prototype.slice.call(nav.querySelectorAll('.site-nav__group'));

  function isOpen(btn) { return btn.getAttribute('aria-expanded') === 'true'; }
  function setGroup(btn, open) { btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  function closeGroups(except) {
    groups.forEach(function (btn) { if (btn !== except) setGroup(btn, false); });
  }
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('is-open', open);
    if (!open) closeGroups();
  }

  groups.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = !isOpen(btn);
      closeGroups(btn);
      setGroup(btn, open);
    });
    // Close a dropdown when keyboard focus moves to something outside it.
    // (relatedTarget is null for mouse clicks in Safari; the document click
    // handler below covers those.)
    btn.parentNode.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !btn.parentNode.contains(e.relatedTarget)) setGroup(btn, false);
    });
  });

  toggle.addEventListener('click', function () { setMenu(!isOpen(toggle)); });

  document.addEventListener('click', function (e) {
    if (nav.contains(e.target)) return;
    closeGroups();
    if (isOpen(toggle)) setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    var open = groups.filter(isOpen)[0];
    if (open) {
      var hadFocus = open.parentNode.contains(document.activeElement);
      setGroup(open, false);
      if (hadFocus) open.focus();
    } else if (isOpen(toggle)) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Leaving the phone layout resets the menu.
  var narrow = window.matchMedia('(max-width: 960px)');
  var onChange = function () { setMenu(false); };
  if (narrow.addEventListener) narrow.addEventListener('change', onChange);
  else if (narrow.addListener) narrow.addListener(onChange);

  // Mark where we are: the link for this page, and the group it sits in.
  // Pages not yet rebuilt also flag their group with jQuery ($('#nav-schedule')
  // .addClass('active')), so read those once the page has finished parsing.
  function markCurrent() {
    var here = location.pathname.split('/').pop() || 'index.shtml';
    Array.prototype.forEach.call(nav.querySelectorAll('a[href]'), function (a) {
      var href = a.getAttribute('href');
      if (href === here || (href === '/' && here === 'index.shtml')) a.setAttribute('aria-current', 'page');
    });
    groups.forEach(function (btn) {
      var sub = document.getElementById(btn.getAttribute('aria-controls'));
      if (btn.classList.contains('active') || (sub && sub.querySelector('[aria-current="page"]'))) {
        btn.classList.add('has-current');
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', markCurrent);
  else markCurrent();
})();

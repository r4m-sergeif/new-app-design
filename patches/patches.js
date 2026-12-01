/*!
 * Screen patches that CSS cannot do alone (companion of patches.css).
 * Destination group: screens that show one destination (Destination Actions, ...) get data-grp="drop|pickup|done" on .phone__screen,
 * read from the destination card text, so patches.css can colour the action icons by group:
 * Drop-Off blue, To Pick Up grey, Done green. No hint on the screen = a delivery (drop).
 */
(function () {
  'use strict';
  if (window.__patchesJs) return; window.__patchesJs = true;
  var T = 0;
  function groupOf(txt) {
    if (/\b(delivered|dropped off|picked up|completed|done)\b/i.test(txt)) return 'done';
    if (/\bpick\s?-?up\b|\bpickup\b/i.test(txt)) return 'pickup';
    return 'drop';
  }
  function pass() {
    T = 0;
    document.querySelectorAll('.phone__screen').forEach(function (s) {
      var hero = s.querySelector('.dest--hero .hero, .dest--hero .status ~ *, .dest__hint, .dest .tag');
      if (!hero || !s.querySelector('.action')) { if (s.hasAttribute('data-grp')) s.removeAttribute('data-grp'); return; }
      var tag = s.querySelector('.dest--hero .tag, .dest--hero [class*="badge"], .dest--hero [class*="kind"]');
      var g = groupOf((tag ? tag.textContent : '') + ' ' + (s.querySelector('.dest--hero') || s).textContent.slice(0, 400));
      if (s.getAttribute('data-grp') !== g) s.setAttribute('data-grp', g);
    });
  }
  /* Map tool stack (Destination List, Edit Route and its menus): the three buttons show Sound, Settings and Pin instead of
   * Frame (full screen), Route sign (re-center) and Crosshair (my location). Filled icons (Material Design Icons glyphs, 24px grid). */
  var G = {
    'Full screen map': ['vol', '<path d="M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z"/>'],
    'Re-center on route': ['cog', '<path d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/>'],
    'My location': ['pin', '<path fill-rule="evenodd" clip-rule="evenodd" d="M11.6221 2C15.8288 2 19.2442 5.58971 19.2442 10.0115C19.2442 11.2637 18.9701 12.4493 18.482 13.5056C16.4313 17.9415 13.0295 20.9924 11.9568 21.8828C11.7586 22.039 11.4852 22.039 11.2874 21.8831C10.2147 20.9924 6.81288 17.9415 4.76221 13.5056C4.27406 12.4493 4 11.2637 4 10.0115C4 5.58971 7.41536 2 11.6221 2ZM11.6221 5.1002C14.1828 5.1002 16.2616 7.26417 16.2616 9.92971C16.2616 12.5953 14.1828 14.7592 11.6221 14.7592C9.0614 14.7592 6.98256 12.5953 6.98256 9.92971C6.98256 7.26417 9.0614 5.1002 11.6221 5.1002Z"/>']
  };
  var T2 = 0;
  function tools() {
    T2 = 0;
    document.querySelectorAll('.tools__stack .tool').forEach(function (b) {
      var g = G[b.getAttribute('aria-label')], sv = b.querySelector('svg'); if (!g || !sv) return;
      if (sv.querySelector('[data-r4m="' + g[0] + '"]')) return;
      ['data-tf-orig', 'data-tf-od', 'data-tf-ph', 'data-tf-icon', 'data-tf-fs', 'data-tf-vdots'].forEach(function (a) { sv.removeAttribute(a); });
      sv.style.removeProperty('fill');
      sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('fill', 'currentColor'); sv.setAttribute('stroke', 'none');
      ['stroke-width', 'stroke-linecap', 'stroke-linejoin'].forEach(function (a) { sv.removeAttribute(a); });
      sv.innerHTML = '<g data-r4m="' + g[0] + '">' + g[1] + '</g>';
    });
  }
  function scheduleTools() { if (!T2) T2 = setTimeout(tools, 150); }
  new MutationObserver(scheduleTools).observe(document.documentElement, { childList: true, subtree: true });
  scheduleTools();
  /* Home and Route icons: one glyph each everywhere (Start row, origin, home field, search start, settings rows ...), in the colour the icon already has. */
  var HOME_SIG = 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z';
  var HOME_D = 'M10.3033 3.11191C10.129 2.96276 9.87104 2.96266 9.69667 3.11181L3 8.85195V16.1797C3 16.6327 3.36371 17 3.81238 17L6.53333 16.9999C6.6571 16.9999 6.7758 16.9508 6.86332 16.8633C6.95083 16.7757 7 16.657 7 16.5333V13.7333C7 13.6154 7 13.4421 7 13.2604C7 12.8074 7.36373 12.4401 7.8124 12.4401H12.1876C12.6363 12.4401 13 12.8074 13 13.2604C13 13.4421 13 13.6154 13 13.7333V16.5333C13 16.657 13.0492 16.7757 13.1367 16.8633C13.2242 16.9508 13.3429 16.9999 13.4667 16.9999L16.1876 17C16.6363 17 17 16.6327 17 16.1796V8.85195L10.3033 3.11191Z';
  var ROUTE_SIG = 'M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM6 16V10a4 4 0 0 1 4-4h6M18 8v6a4 4 0 0 1-4 4H8';
  var ROUTE_D = 'M10.2538 9.43648C10.535 8.15367 10.2807 6.05461 7.62192 6.05461C4.45129 6.05461 3.7291 7.79836 3.2666 9.4893C2.78348 11.2568 1.82129 14.7762 1.42442 16.2277C1.38223 16.3821 1.41442 16.5474 1.5116 16.6749C1.60879 16.8021 1.75973 16.8768 1.92004 16.8768C2.56317 16.8768 3.5116 16.8768 4.04035 16.8768C4.27254 16.8768 4.47598 16.7212 4.53629 16.4968C4.82817 15.4146 5.6841 12.2418 6.31504 9.9018C6.50254 9.20742 6.88129 8.95398 7.17192 8.95148C7.68004 8.94742 7.64629 9.36367 7.46973 10.009C7.36598 10.3893 7.2316 10.8971 7.09692 11.4018C6.3816 14.0793 8.4466 14.8599 10.2469 14.8718C12.0472 14.8834 13.406 14.0912 13.8585 12.3487C14.2507 10.8443 15.7625 5.61492 15.7625 5.61492L18.1219 5.60148L15.1722 1.35742L10.2313 5.64742L12.7313 5.63273C12.7313 5.63273 11.7254 9.46117 11.2285 11.2952C11.0991 11.8168 10.8591 12.0765 10.3219 12.0768C10.0035 12.0771 9.8116 11.8312 9.88035 11.374C9.9441 10.9565 10.0879 10.1924 10.2538 9.43648Z';
  var T3 = 0;
  function homes() {
    T3 = 0;
    document.querySelectorAll('.r4m-next svg').forEach(function (sv) {
      if (sv.querySelector('[data-r4m-home]')) return;
      var sig = sv.getAttribute('data-tf-od');
      if (!sig) { var p = sv.querySelector('path'); sig = p && sv.querySelectorAll('path').length === 1 ? p.getAttribute('d') : ''; }
      var d = sig === HOME_SIG ? HOME_D : sig === ROUTE_SIG ? ROUTE_D : null; if (!d) return;
      ['data-tf-orig', 'data-tf-od', 'data-tf-ph', 'data-tf-icon', 'data-tf-fs', 'data-tf-vdots'].forEach(function (a) { sv.removeAttribute(a); });
      sv.style.removeProperty('fill');
      sv.setAttribute('viewBox', '0 0 20 20'); sv.setAttribute('fill', 'currentColor'); sv.setAttribute('stroke', 'none');
      ['stroke-width', 'stroke-linecap', 'stroke-linejoin'].forEach(function (a) { sv.removeAttribute(a); });
      sv.innerHTML = '<path data-r4m-home="1" d="' + d + '" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>';
    });
  }
  function scheduleHomes() { if (!T3) T3 = setTimeout(homes, 150); }
  new MutationObserver(scheduleHomes).observe(document.documentElement, { childList: true, subtree: true });
  scheduleHomes();
  /* Side menu: Help uses the same question-mark glyph as every other help icon (design-system help icon, 20px grid, filled). */
  var HELP_D = 'M10 1.66663C14.5999 1.66663 18.3338 5.39978 18.334 9.99963C18.334 14.5996 14.6 18.3336 10 18.3336C5.40015 18.3334 1.66699 14.5995 1.66699 9.99963C1.66717 5.39989 5.40026 1.6668 10 1.66663ZM9.16699 15.8336H10.834V14.1666H9.16699V15.8336ZM10 4.16663C8.15859 4.1668 6.66717 5.65823 6.66699 7.49963H8.33398C8.33416 6.58322 9.08359 5.8338 10 5.83362C10.9166 5.83362 11.6668 6.58312 11.667 7.49963C11.667 7.95796 11.4841 8.37542 11.1758 8.67542L10.1416 9.72522C9.54179 10.3335 9.16699 11.1671 9.16699 12.0836V12.4996H10.834C10.834 11.2499 11.2086 10.7495 11.8086 10.1412L12.5586 9.37463C13.0335 8.89964 13.334 8.2329 13.334 7.49963C13.3338 5.65812 11.8416 4.16663 10 4.16663Z';
  var T4 = 0;
  function buoys() {
    T4 = 0;
    document.querySelectorAll('.md__item').forEach(function (it) {
      if (!/^\s*Help\b/.test(it.textContent)) return;
      var sv = it.querySelector('svg'); if (!sv || sv.querySelector('[data-r4m-help]')) return;
      ['data-tf-orig', 'data-tf-od', 'data-tf-ph', 'data-tf-icon', 'data-tf-fs', 'data-tf-vdots'].forEach(function (a) { sv.removeAttribute(a); });
      sv.style.removeProperty('fill'); sv.setAttribute('viewBox', '0 0 20 20'); sv.setAttribute('fill', 'currentColor'); sv.setAttribute('stroke', 'none');
      ['stroke-width', 'stroke-linecap', 'stroke-linejoin'].forEach(function (a) { sv.removeAttribute(a); });
      sv.innerHTML = '<path data-r4m-help="1" fill-rule="evenodd" clip-rule="evenodd" d="' + HELP_D + '"/>';
    });
  }
  function scheduleBuoys() { if (!T4) T4 = setTimeout(buoys, 150); }
  new MutationObserver(scheduleBuoys).observe(document.documentElement, { childList: true, subtree: true });
  scheduleBuoys();
  /* Back button in the screen header ("‹ My Routes"): the INK of the chevron (not its 24px box, not the button's padding) starts at the same x as the title below it.
   * The chevron's own left space is measured from the drawn geometry (works for the default stroke icon and for every icon set), and cancelled with a negative margin;
   * the button's left padding is 0 (patches.css). Skipped while "Back button hangs left" is on, which has its own layout. */
  var T5 = 0;
  function backInk() {
    T5 = 0;
    document.querySelectorAll('.screen-header__back > svg').forEach(function (sv) {
      try {
        var w = parseFloat(getComputedStyle(sv).width), vb = sv.viewBox && sv.viewBox.baseVal;
        if (!w || !vb || !vb.width) return;
        var key = sv.innerHTML.length + '|' + sv.getAttribute('viewBox') + '|' + sv.getAttribute('stroke-width') + '|' + sv.getAttribute('stroke') + '|' + Math.round(w);
        if (sv.getAttribute('data-ink') === key) return;
        var bx = Infinity; sv.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse').forEach(function (el) { var b = el.getBBox(); if (b.width || b.height) bx = Math.min(bx, b.x); }); if (!isFinite(bx)) return; var bb = { x: bx }, sw = sv.getAttribute('stroke') && sv.getAttribute('stroke') !== 'none' ? (parseFloat(sv.getAttribute('stroke-width')) || 0) / 2 : 0;
        var ink = Math.max(0, (bb.x - vb.x - sw) * (w / vb.width));
        sv.style.marginLeft = (-Math.round(ink * 100) / 100) + 'px';
        sv.setAttribute('data-ink', key);
      } catch (e) { /* not rendered yet */ }
    });
  }
  function scheduleBack() { if (!T5) T5 = setTimeout(backInk, 150); }
  new MutationObserver(scheduleBack).observe(document.documentElement, { childList: true, subtree: true });
  scheduleBack();
  function schedule() { if (!T) T = setTimeout(pass, 120); }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  schedule();
})();

/*!
 * Tablet landscape layer for R4M Next.
 * Standalone module (same idea as typeface/typeface.js): it does not touch the app bundle.
 *
 *  - Top-left switcher: phone / tablet. Tablet turns every phone screen into a tablet in landscape:
 *    the phone screen becomes the left panel, the map fills the rest.
 *  - Panel: floating (a window over the map) or sidebar (full height, docked to the left edge).
 *  - Width: drag the right edge of the panel on the mockup, or use the slider in the settings. Both are one value.
 *  - Settings (gear next to the switcher, or the "\" key): declarative schema in SCHEMA below.
 *    Add a default + a control there and the setting appears.
 *  - State lives in localStorage ("r4m-next.tablet.v1"). Reset restores DEFAULTS, Copy JSON copies the config.
 *    To make a copied JSON the new default, paste it into DEFAULTS.
 */
(function () {
  'use strict';
  if (window.__tablet) return;
  window.__tablet = {};

  var KEY = 'r4m-next.tablet.v1';
  var UI_KEY = 'r4m-next.tablet.ui.v1';
  var MASTER_KEY = 'r4m-next.tablet.map.v1';
  var MASTER_NODE = 'route-overview-planned'; // screen whose map mosaic + route is reused as the tablet map
  var COL_GAP = 250;                          // gap between frames on the board (the phone board uses 640 - 390)
  var COL_PHONE = 640;

  /* ───────── Defaults and device presets ───────── */
  var DEFAULTS = {
    mode: 'phone',                // phone | tablet
    device: 'reference', customWidth: 1200, customHeight: 800, showBezel: true, systemBars: 'ios',
    panelMode: 'floating',        // floating | sidebar
    panelWidth: 414, panelInset: 16, panelTopInset: 16, panelRadius: 8, sidebarEdge: 'line',
    showResizeHandle: true,
    mapSource: 'esri', mapPadding: 24
  };
  var DEVICES = {
    reference: { label: 'Reference 1283×861', w: 1283, h: 861 },
    galaxy:    { label: 'Galaxy Tab S9 1280×800', w: 1280, h: 800 },
    android10: { label: 'Android 10″ 1280×752', w: 1280, h: 752 },
    ipad11:    { label: 'iPad 11″ 1180×820', w: 1180, h: 820 },
    ipadmini:  { label: 'iPad mini 1133×744', w: 1133, h: 744 },
    ipad13:    { label: 'iPad Pro 13″ 1366×1024', w: 1366, h: 1024 },
    custom:    { label: 'Custom', w: 0, h: 0 }
  };
  // No keys in the code: only keyless sources. (CARTO basemaps now require an API key.)
  var TILE_SOURCES = {
    'esri':        { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', filter: 'none' },
    'esri-street': { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', filter: 'saturate(.6) brightness(1.03)' },
    'osm':         { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', filter: 'grayscale(.6) brightness(1.07) contrast(.9)' }
  };
  var BARS = { ios: { top: 24, bottom: 0 }, android: { top: 32, bottom: 42 }, none: { top: 0, bottom: 0 } };
  var PANEL_MIN = 320, PANEL_MAX = 600;
  var BEZEL = 14, FRAME_RADIUS = 28;

  /* ───────── Settings schema (declarative) ─────────
   * type: seg | range | select | check
   * when(cfg)     -> false hides the control (not needed in this mode)
   * disabled(cfg) -> string reason: control stays visible but inactive, with the reason below it */
  function opt(map) { return Object.keys(map).map(function (k) { return [k, map[k]]; }); }
  var SCHEMA = [
    { section: 'Mobile panel' },
    { key: 'panelMode', type: 'seg', label: 'Layout', options: [['floating', 'Floating'], ['sidebar', 'Sidebar']] },
    { key: 'panelWidth', type: 'range', label: 'Width', min: PANEL_MIN, max: PANEL_MAX, step: 1, unit: 'px' },
    { key: 'panelInset', type: 'range', label: 'Inset (side, bottom)', min: 0, max: 48, step: 1, unit: 'px', when: function (c) { return c.panelMode === 'floating'; } },
    { key: 'panelTopInset', type: 'range', label: 'Inset under status bar', min: 0, max: 48, step: 1, unit: 'px', when: function (c) { return c.panelMode === 'floating'; } },
    { key: 'panelRadius', type: 'range', label: 'Radius', min: 0, max: 32, step: 1, unit: 'px', when: function (c) { return c.panelMode === 'floating'; } },
    { key: 'sidebarEdge', type: 'seg', label: 'Edge', options: [['line', 'Line'], ['shadow', 'Shadow'], ['none', 'None']], when: function (c) { return c.panelMode === 'sidebar'; } },
    { key: 'showResizeHandle', type: 'check', label: 'Resize handle on the mockup' },
    { section: 'Device' },
    { key: 'device', type: 'select', label: 'Device', options: opt(Object.keys(DEVICES).reduce(function (m, k) { m[k] = DEVICES[k].label; return m; }, {})) },
    { key: 'customWidth', type: 'range', label: 'Custom width', min: 900, max: 1600, step: 1, unit: 'px', disabled: function (c) { return c.device === 'custom' ? null : 'Pick "Custom" in Device'; } },
    { key: 'customHeight', type: 'range', label: 'Custom height', min: 600, max: 1200, step: 1, unit: 'px', disabled: function (c) { return c.device === 'custom' ? null : 'Pick "Custom" in Device'; } },
    { key: 'systemBars', type: 'seg', label: 'System bars', options: [['ios', 'iOS'], ['android', 'Android'], ['none', 'None']] },
    { key: 'showBezel', type: 'check', label: 'Show bezel' },
    { section: 'Map' },
    { key: 'mapSource', type: 'select', label: 'Map tiles', options: [['esri', 'Esri Light Gray'], ['esri-street', 'Esri Streets'], ['osm', 'OpenStreetMap (desaturated)']] },
    { key: 'mapPadding', type: 'range', label: 'Route padding', min: 0, max: 120, step: 1, unit: 'px' }
  ];

  /* ───────── State ───────── */
  var cfg = load();
  function load() {
    var out = JSON.parse(JSON.stringify(DEFAULTS));
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      Object.keys(out).forEach(function (k) {
        if (k in raw && typeof raw[k] === typeof out[k]) out[k] = raw[k]; // unknown keys / wrong types are dropped
      });
    } catch (e) {}
    return sanitize(out);
  }
  function sanitize(c) {
    if (c.mode !== 'tablet') c.mode = 'phone';
    if (!DEVICES[c.device]) c.device = DEFAULTS.device;
    if (!BARS[c.systemBars]) c.systemBars = DEFAULTS.systemBars;
    if (c.panelMode !== 'sidebar') c.panelMode = 'floating';
    if (!TILE_SOURCES[c.mapSource]) c.mapSource = DEFAULTS.mapSource;
    if (['line', 'shadow', 'none'].indexOf(c.sidebarEdge) < 0) c.sidebarEdge = DEFAULTS.sidebarEdge;
    c.panelWidth = clamp(c.panelWidth, PANEL_MIN, PANEL_MAX);
    return c;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }
  function clamp(v, a, b) { v = +v; if (isNaN(v)) v = a; return Math.max(a, Math.min(b, v)); }
  function set(patch) { if ('mapSource' in patch && patch.mapSource !== cfg.mapSource) resetGround(); Object.assign(cfg, patch); sanitize(cfg); save(); apply(); renderPanel(); }

  // Windows (the settings panel can be opened elsewhere) stay in sync through the storage event
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { cfg = load(); apply(); renderPanel(); }
  });

  /* ───────── Geometry -> CSS variables ───────── */
  function device() {
    var d = DEVICES[cfg.device];
    return cfg.device === 'custom' ? { w: cfg.customWidth, h: cfg.customHeight } : { w: d.w, h: d.h };
  }
  function geometry() {
    var d = device(), bars = BARS[cfg.systemBars], sb = cfg.panelMode === 'sidebar';
    var inset = sb ? 0 : cfg.panelInset;
    var g = {
      dw: d.w, dh: d.h, bz: cfg.showBezel ? BEZEL : 0, sbt: bars.top, sbb: bars.bottom,
      pw: cfg.panelWidth, pl: inset,
      pt: bars.top + (sb ? 0 : cfg.panelTopInset),
      pb: bars.bottom + inset,
      pr: sb ? 0 : cfg.panelRadius
    };
    g.frameW = g.dw + 2 * g.bz;
    g.k = (g.frameW + COL_GAP) / COL_PHONE;
    return g;
  }
  var root = document.documentElement;
  function apply() {
    var tab = cfg.mode === 'tablet';
    root.classList.toggle('tb-on', tab);
    root.setAttribute('data-tb-mode', cfg.panelMode);
    root.setAttribute('data-tb-edge', cfg.sidebarEdge);
    root.setAttribute('data-tb-handle', cfg.showResizeHandle ? 'on' : 'off');
    var g = geometry(), s = root.style;
    s.setProperty('--tb-dw', g.dw + 'px'); s.setProperty('--tb-dh', g.dh + 'px');
    s.setProperty('--tb-bz', g.bz + 'px'); s.setProperty('--tb-fr', (g.bz ? FRAME_RADIUS : 12) + 'px');
    s.setProperty('--tb-sbt', g.sbt + 'px'); s.setProperty('--tb-sbb', g.sbb + 'px');
    s.setProperty('--tb-pw', g.pw + 'px'); s.setProperty('--tb-pl', g.pl + 'px');
    s.setProperty('--tb-pt', g.pt + 'px'); s.setProperty('--tb-pb', g.pb + 'px');
    s.setProperty('--tb-pr', g.pr + 'px'); s.setProperty('--tb-k', g.k);
    s.setProperty('--tb-pshadow', 'var(--shadow-float, 0 2px 6px rgba(0,0,0,.2)), 0 12px 32px rgba(0,0,0,.18)');
    syncSwitch();
    if (tab) { positionNodes(g); decorate(); layoutMap(g); fitSolo(); }
  }

  /* ───────── Board: spread columns so wider frames do not overlap ───────── */
  var origLeft = {}; // data-node -> original left from the phone board
  var posStyle = document.createElement('style'); posStyle.id = 'tb-pos'; document.head.appendChild(posStyle);
  function positionNodes(g) {
    var nodes = document.querySelectorAll('.node[data-node]'), css = '';
    nodes.forEach(function (n) {
      var id = n.dataset.node;
      if (!(id in origLeft)) { var l = parseFloat(n.style.left); if (!isNaN(l)) origLeft[id] = l; }
      if (id in origLeft) css += 'html.tb-on .node[data-node="' + id + '"]{left:' + Math.round(origLeft[id] * g.k) + 'px!important}';
    });
    posStyle.textContent = css;
  }

  /* ───────── Real map ground ─────────
   * The phone maps are small crops of Manhattan. The route and pins (svg) are kept as they are; the ground under
   * them is rebuilt from CARTO tiles once into one canvas and shared by every frame as a background image.
   * Calibration: the phone map is ~zoom 12.06, 20 W 34th St (route start) sits at px (139.69, 278.82). */
  var GEO = { lat: 40.7484, lng: -73.9857, px: [139.69, 278.82], zoom: 12.0615 };
  var TILE_Z = 13;

  var GROUND = { w: 1200, h: 900 }; // canvas size in phone px, centered on the route
  var ground = { state: 'idle', x0: 0, y0: 0 };
  function resetGround() { ground = { state: 'idle', x0: 0, y0: 0 }; root.classList.remove('tb-ground', 'tb-ground-failed'); }
  function worldPx(lat, lng, z) { // web mercator at a (fractional) zoom, 256px tiles
    var W = 256 * Math.pow(2, z), s = Math.sin(lat * Math.PI / 180);
    return [(lng + 180) / 360 * W, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * W];
  }
  function buildGround(m) {
    if (ground.state !== 'idle' || !m) return;
    ground.state = 'loading'; var mine = cfg.mapSource, order = [mine].concat(Object.keys(TILE_SOURCES).filter(function (k) { return k !== mine; }));
    tryGround(m, order, 0, mine);
  }
  function tryGround(m, order, at, mine) {
    if (at >= order.length) { ground.state = 'failed'; root.classList.add('tb-ground-failed'); return; } // offline: the original mosaic is shown
    var src = TILE_SOURCES[order[at]];
    var wa = worldPx(GEO.lat, GEO.lng, GEO.zoom), ox = wa[0] - GEO.px[0], oy = wa[1] - GEO.px[1]; // phone px + o = world px
    var cx = (m.route[0] + m.route[2]) / 2, cy = (m.route[1] + m.route[3]) / 2;
    var x0 = Math.round(cx - GROUND.w / 2), y0 = Math.round(cy - GROUND.h / 2);
    var k = Math.pow(2, TILE_Z - GEO.zoom);                    // phone px -> tile-zoom world px
    var wx0 = (x0 + ox) * k, wy0 = (y0 + oy) * k, wx1 = (x0 + GROUND.w + ox) * k, wy1 = (y0 + GROUND.h + oy) * k;
    var tx0 = Math.floor(wx0 / 256), ty0 = Math.floor(wy0 / 256), tx1 = Math.floor(wx1 / 256), ty1 = Math.floor(wy1 / 256);
    var cv = document.createElement('canvas');
    cv.width = (tx1 - tx0 + 1) * 256; cv.height = (ty1 - ty0 + 1) * 256;
    var g = cv.getContext('2d'), left = 0, failed = 0, total = (tx1 - tx0 + 1) * (ty1 - ty0 + 1);
    function done() {
      if (--left > 0) return;
      if (mine !== cfg.mapSource) return; // source changed while loading
      if (failed > total / 2) { tryGround(m, order, at + 1, mine); return; } // this source is blocked: try the next one // offline: the original mosaic stays
      cv.toBlob(function (blob) {
        if (!blob) { tryGround(m, order, at + 1, mine); return; }
        // canvas origin = tile corner (tx0, ty0); express it in phone px, then size in phone px
        var px0 = tx0 * 256 / k - ox, py0 = ty0 * 256 / k - oy;
        var st = root.style; st.setProperty('--tb-tfilter', src.filter);
        st.setProperty('--tb-turl', 'url("' + URL.createObjectURL(blob) + '")');
        st.setProperty('--tb-tx0', px0.toFixed(2) + 'px'); st.setProperty('--tb-ty0', py0.toFixed(2) + 'px');
        st.setProperty('--tb-tw', (cv.width / k).toFixed(2) + 'px'); st.setProperty('--tb-th', (cv.height / k).toFixed(2) + 'px');
        ground = { state: 'ready', x0: px0, y0: py0, w: cv.width / k, h: cv.height / k };
        root.classList.remove('tb-ground-failed'); root.classList.add('tb-ground'); apply();
      });
    }
    for (var ty = ty0; ty <= ty1; ty++) for (var tx = tx0; tx <= tx1; tx++) (function (tx, ty) {
      left++;
      var img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = function () { g.drawImage(img, (tx - tx0) * 256, (ty - ty0) * 256); done(); };
      img.onerror = function () { failed++; done(); };
      img.src = src.url.replace('{z}', TILE_Z).replace('{x}', tx).replace('{y}', ty);
    })(tx, ty);
  }

  /* ───────── Map: the master mosaic is cloned under every screen ───────── */
  var master = null; // { html, bbox:[x0,y0,x1,y1], route:[x0,y0,x1,y1] }
  function readMaster() {
    if (master) return master;
    var n = document.querySelector('.node[data-node="' + MASTER_NODE + '"] .rm');
    if (!n) { // the board is not rendered (Solo / Flow view on load): use the saved light copy (route + pins, no tiles)
      try { var saved = JSON.parse(localStorage.getItem(MASTER_KEY) || 'null'); if (saved && saved.html) master = saved; } catch (e) {}
      return master;
    }
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    n.querySelectorAll('img').forEach(function (i) {
      var w = parseFloat(i.style.width);
      if (w > 300) return; // the zoomed-out underlay tiles are not part of the mosaic
      var l = parseFloat(i.style.left), t = parseFloat(i.style.top);
      x0 = Math.min(x0, l); y0 = Math.min(y0, t); x1 = Math.max(x1, l + w); y1 = Math.max(y1, t + w);
    });
    var rx0 = 1e9, ry0 = 1e9, rx1 = -1e9, ry1 = -1e9, pl = n.querySelector('polyline');
    if (pl) (pl.getAttribute('points') || '').trim().split(/\s+/).forEach(function (p) {
      var xy = p.split(',').map(parseFloat);
      if (xy.length === 2 && !isNaN(xy[0])) { rx0 = Math.min(rx0, xy[0]); ry0 = Math.min(ry0, xy[1]); rx1 = Math.max(rx1, xy[0]); ry1 = Math.max(ry1, xy[1]); }
    });
    master = { html: n.outerHTML, bbox: [x0, y0, x1, y1], route: rx0 < 1e9 ? [rx0, ry0, rx1, ry1] : [x0, y0, x1, y1] };
    try {
      var lite = n.cloneNode(true); lite.querySelectorAll('img').forEach(function (i) { i.remove(); });
      localStorage.setItem(MASTER_KEY, JSON.stringify({ html: lite.outerHTML, bbox: master.bbox, route: master.route }));
    } catch (e) {}
    return master;
  }
  // Fit the route into the part of the map that no panel covers, and keep the tiles covering that part
  function layoutMap(g) {
    var m = readMaster(); if (!m) return;
    var visL = cfg.panelMode === 'sidebar' ? g.pl + g.pw : g.pl + g.pw + 16;
    var visT = g.sbt, visR = g.dw, visB = g.dh - g.sbb;
    var visW = visR - visL, visH = visB - visT, pad = cfg.mapPadding;
    var b = ground.state === 'ready' ? [ground.x0, ground.y0, ground.x0 + ground.w, ground.y0 + ground.h] : m.bbox;
    var r = m.route, bw = b[2] - b[0], bh = b[3] - b[1], rw = Math.max(r[2] - r[0], 1), rh = Math.max(r[3] - r[1], 1);
    var cover = Math.max(visW / bw, visH / bh);
    var fit = Math.min((visW - 2 * pad) / rw, (visH - 2 * pad) / rh);
    var s = Math.max(cover, Math.min(fit, 2.2));
    var tx = visL + visW / 2 - ((r[0] + r[2]) / 2) * s, ty = visT + visH / 2 - ((r[1] + r[3]) / 2) * s;
    tx = clamp(tx, visR - b[2] * s, visL - b[0] * s);   // tiles keep covering the visible part
    ty = clamp(ty, visB - b[3] * s, visT - b[1] * s);
    var st = root.style;
    st.setProperty('--tb-map-s', s.toFixed(4)); st.setProperty('--tb-map-tx', tx.toFixed(1) + 'px'); st.setProperty('--tb-map-ty', ty.toFixed(1) + 'px');
  }

  /* ───────── Per-screen decoration: map, system bars, resize handle ───────── */
  var ICONS = '<svg viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx=".8"/><rect x="4.7" y="5" width="3" height="6" rx=".8"/><rect x="9.4" y="2.5" width="3" height="8.5" rx=".8"/><rect x="14" y="0" width="3" height="11" rx=".8"/></svg>' +
    '<svg viewBox="0 0 16 11" fill="currentColor"><path d="M8 2.2c2.1 0 4 .8 5.5 2.2l1-1.1A9.5 9.5 0 0 0 8 .7 9.5 9.5 0 0 0 1.5 3.3l1 1.1A7.9 7.9 0 0 1 8 2.2zm0 3.4c1.2 0 2.3.5 3.1 1.2l1-1.1A6.2 6.2 0 0 0 8 4.1c-1.6 0-3 .6-4.100 1.600l1 1.100c.8-.7 1.900-1.200 3.100-1.200zM8 9a1.600 1.600 0 1 0 0-3.200A1.600 1.600 0 0 0 8 9z"/></svg>' +
    '<svg viewBox="0 0 26 12" fill="none" stroke="currentColor"><rect x=".5" y=".5" width="22" height="11" rx="3.200" opacity=".5"/><rect x="2" y="2" width="19" height="8" rx="1.800" fill="currentColor" stroke="none"/><path d="M24 4v4" stroke-linecap="round" opacity=".6"/></svg>';
  function lum(css) { // luminance of an rgb()/rgba() string, null if (almost) transparent
    var m = /rgba?\(([^)]+)\)/.exec(css); if (!m) return null;
    var p = m[1].split(',').map(parseFloat); if (p.length > 3 && p[3] < .5) return null;
    return p[0] * .3 + p[1] * .59 + p[2] * .11;
  }
  function isDark(scr) { // the screen's own background decides (dark screens set their palette on a class, not on .phone)
    var r = scr.querySelector(':scope>.r4m-next'); if (!r) return false;
    var c = [r, r.firstElementChild];
    for (var i = 0; i < c.length; i++) { if (!c[i]) continue; var l = lum(getComputedStyle(c[i]).backgroundColor); if (l != null) return l < 90; }
    return !!scr.querySelector('.rm--dark');
  }
  var MAP_OVERLAYS = [ // [selector in the phone screen, corner of the map it moves to]
    { sel: '.tools', at: 'tr' }, { sel: '.nx-group', at: 'tr' }, { sel: '.nx-speed', at: 'bl' },
    { sel: '.nx-attrib', at: 'br' }, { sel: '.lc__pin', at: 'c' }
  ];
  function decorate() {
    var m = readMaster(); buildGround(m);
    document.querySelectorAll('.phone__screen').forEach(function (scr) {
      var phone = scr.parentElement;
      if (!scr.querySelector(':scope>.tb-map') && m) {
        var map = document.createElement('div'); map.className = 'tb-map'; map.innerHTML = '<div class="tb-tiles"></div>' + m.html;
        var rm = map.querySelector('.rm'); rm.classList.remove('lc__map');
        scr.insertBefore(map, scr.firstChild);
      }
      if (!scr.querySelector(':scope>.tb-ov')) { // map controls of the phone screen live on the map in tablet mode
        var ov = document.createElement('div'); ov.className = 'tb-ov'; var found = false;
        MAP_OVERLAYS.forEach(function (o) {
          var src = scr.querySelector('.r4m-next ' + o.sel); if (!src) return;
          var slot = document.createElement('div'); slot.className = 'tb-ov__' + o.at; slot.innerHTML = src.outerHTML; ov.appendChild(slot); found = true;
        });
        if (found) scr.insertBefore(ov, scr.querySelector(':scope>.r4m-next')); else { scr.insertBefore(ov, scr.querySelector(':scope>.r4m-next')); }
      }
      var dark = isDark(scr), mp = scr.querySelector(':scope>.tb-map .rm');
      if (mp) mp.classList.toggle('rm--dark', dark);
      scr.classList.toggle('tb-dark', dark);
      scr.style.setProperty('--tb-sys-ink', dark ? '#fff' : '#1b1d20');
      if (!scr.querySelector(':scope>.tb-sys--top')) {
        var t = document.createElement('div'); t.className = 'tb-sys tb-sys--top';
        t.innerHTML = '<span>9:41</span><span class="tb-sys__icons">' + ICONS + '</span>';
        var b = document.createElement('div'); b.className = 'tb-sys tb-sys--bottom'; b.innerHTML = '<i></i><i></i><i></i>';
        var h = document.createElement('div'); h.className = 'tb-handle'; h.setAttribute('role', 'separator'); h.setAttribute('aria-label', 'Resize panel');
        scr.appendChild(t); scr.appendChild(b); scr.appendChild(h);
      }
      var bars = BARS[cfg.systemBars];
      scr.querySelector(':scope>.tb-sys--top').style.display = bars.top ? '' : 'none';
      scr.querySelector(':scope>.tb-sys--bottom').style.display = bars.bottom ? '' : 'none';
    });
  }

  /* ───────── Drag the panel edge on the mockup ───────── */
  var drag = null;
  document.addEventListener('pointerdown', function (e) {
    var h = e.target.closest && e.target.closest('.tb-handle'); if (!h || e.button) return;
    var scale = h.getBoundingClientRect().height / h.offsetHeight || 1; // the board canvas is CSS-scaled
    drag = { h: h, x: e.clientX, w: cfg.panelWidth, scale: scale };
    h.classList.add('is-drag'); root.classList.add('tb-drag');
    h.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation();
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!drag) return;
    cfg.panelWidth = clamp(Math.round(drag.w + (e.clientX - drag.x) / drag.scale), PANEL_MIN, PANEL_MAX);
    apply(); renderPanel(true);
  });
  function endDrag() { if (!drag) return; drag.h.classList.remove('is-drag'); root.classList.remove('tb-drag'); drag = null; save(); }
  document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

  /* ───────── UI: switcher ───────── */
  var PHONE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.500 18.500h3"/></svg>';
  var TABLET_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M18.500 10.500v3"/></svg>';
  var GEAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.1a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.1a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z"/></svg>';
  var sw = document.createElement('div'); sw.className = 'tb-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Device');
  sw.innerHTML = '<button class="tb-switch__btn" data-mode="phone" title="Phone" aria-label="Phone">' + PHONE_SVG + '</button>' +
    '<button class="tb-switch__btn" data-mode="tablet" title="Tablet landscape" aria-label="Tablet landscape">' + TABLET_SVG + '</button>' +
    '<button class="tb-switch__btn tb-switch__gear" data-gear title="Tablet settings (\\)" aria-label="Tablet settings">' + GEAR_SVG + '</button>';
  sw.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mode) set({ mode: b.dataset.mode }); else togglePanel();
  });
  function syncSwitch() {
    sw.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === cfg.mode)); });
  }

  /* ───────── UI: settings panel ───────── */
  var panel = document.createElement('div'); panel.className = 'tb-panel';
  var ui = { open: false };
  try { ui = Object.assign(ui, JSON.parse(localStorage.getItem(UI_KEY) || '{}')); } catch (e) {}
  function togglePanel(force) {
    ui.open = typeof force === 'boolean' ? force : !ui.open;
    try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) {}
    panel.hidden = !ui.open || cfg.mode !== 'tablet'; if (!panel.hidden) renderPanel();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== '\\' || e.metaKey || e.ctrlKey || /input|textarea|select/i.test((e.target.tagName || ''))) return;
    if (cfg.mode !== 'tablet') set({ mode: 'tablet' });
    togglePanel(); e.preventDefault();
  });
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function renderPanel(light) {
    panel.hidden = !ui.open || cfg.mode !== 'tablet';
    if (panel.hidden) return;
    var d = DEFAULTS;
    if (light) { // while dragging only the numbers change: do not rebuild the DOM under the pointer
      panel.querySelectorAll('[data-k="panelWidth"]').forEach(function (n) { n.value = cfg.panelWidth; });
      return;
    }
    var top = panel.scrollTop; panel.textContent = '';
    var head = el('div', 'tb-panel__head', '<span class="tb-panel__title">Tablet layout</span>');
    var copy = el('button', 'tb-btn', 'Copy JSON'), reset = el('button', 'tb-btn', 'Reset');
    copy.onclick = function () {
      var txt = JSON.stringify(cfg, null, 2);
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).catch(function () {
        var ta = el('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }); copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy JSON'; }, 1200);
    };
    reset.onclick = function () { var mode = cfg.mode; cfg = JSON.parse(JSON.stringify(d)); cfg.mode = mode; save(); apply(); renderPanel(); };
    head.appendChild(copy); head.appendChild(reset); panel.appendChild(head);
    SCHEMA.forEach(function (c) {
      if (c.section) { panel.appendChild(el('div', 'tb-sec', c.section)); return; }
      if (c.when && !c.when(cfg)) return;
      var why = c.disabled ? c.disabled(cfg) : null, f = el('div', 'tb-field' + (why ? ' tb-field--off' : ''));
      var v = cfg[c.key];
      if (c.type === 'check') {
        var lab = el('label', 'tb-check'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!v;
        cb.onchange = function () { var p = {}; p[c.key] = cb.checked; set(p); };
        lab.appendChild(cb); lab.appendChild(document.createTextNode(c.label)); f.appendChild(lab);
      } else {
        f.appendChild(el('div', 'tb-field__label', '<span>' + c.label + '</span>'));
        if (c.type === 'seg') {
          var seg = el('div', 'tb-seg');
          c.options.forEach(function (o) {
            var b = el('button', '', o[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(v === o[0]));
            b.onclick = function () { var p = {}; p[c.key] = o[0]; set(p); }; seg.appendChild(b);
          }); f.appendChild(seg);
        } else if (c.type === 'select') {
          var sel = el('select', 'tb-sel');
          c.options.forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; op.selected = v === o[0]; sel.appendChild(op); });
          sel.onchange = function () { var p = {}; p[c.key] = sel.value; set(p); }; f.appendChild(sel);
        } else {
          var row = el('div', 'tb-range'), rg = el('input'), nm = el('input', 'tb-num');
          rg.type = 'range'; nm.type = 'number';
          [rg, nm].forEach(function (i) { i.min = c.min; i.max = c.max; i.step = c.step || 1; i.value = v; i.setAttribute('data-k', c.key); });
          rg.oninput = function () { var p = {}; p[c.key] = +rg.value; set(p); };
          nm.onchange = function () { var p = {}; p[c.key] = clamp(nm.value, c.min, c.max); set(p); };
          row.appendChild(rg); row.appendChild(nm); f.appendChild(row);
        }
      }
      if (why) f.appendChild(el('div', 'tb-field__why', why));
      panel.appendChild(f);
    });
    panel.scrollTop = top;
  }

  /* ───────── Solo view: fit the (much wider) tablet frame into the stage ───────── */
  function fitSolo() {
    var ph = document.querySelector('.solo__phone'), page = document.querySelector('.proto-shell__page');
    if (!ph || !page || cfg.mode !== 'tablet') return;
    var g = geometry(), fw = g.dw + 2 * g.bz, fh = g.dh + 2 * g.bz;
    var z = Math.min((page.clientWidth - 48) / fw, (page.clientHeight - 130) / fh, 1);
    root.style.setProperty('--tb-solo-zoom', Math.max(.2, z).toFixed(4));
  }
  window.addEventListener('resize', fitSolo);

  /* ───────── Boot ───────── */
  function boot() {
    document.body.appendChild(sw); document.body.appendChild(panel);
    apply(); renderPanel();
    // The board re-renders when the view changes (Board / Solo / Flow): decorate whatever is new
    var raf = 0;
    new MutationObserver(function () {
      if (!readMaster() && !raf) { /* map source not rendered yet */ }
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; readMaster(); if (cfg.mode === 'tablet') apply(); });
    }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.__tablet = { get config() { return JSON.parse(JSON.stringify(cfg)); }, set: set, DEFAULTS: DEFAULTS, SCHEMA: SCHEMA };
})();

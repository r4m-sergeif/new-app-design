/*!
 * Canvas layer: keeps the dot grid in step with the board's pan / zoom.
 * Reads the transform of .board__canvas (translate + scale) and moves the board's own background
 * (background-size / -position). It deliberately does NOT use CSS custom properties: they inherit,
 * and rewriting one on .board every frame re-styles every screen inside it (slow panning).
 * The grid doubles / halves with the zoom so the dots stay 16-40px apart on screen.
 */
(function () {
  'use strict';
  if (window.__canvasLayer) return;
  window.__canvasLayer = true;

  var BASE = 32; // grid step in board px at scale 1
  var T = /translate\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px\s*\)\s*scale\(\s*(-?[\d.]+)/;
  var board = null, canvas = null, last = '', lastStep = 0, lastX = NaN, lastY = NaN;
  var mo = null;

  function sync() {
    if (!board || !canvas || !board.isConnected || !canvas.isConnected) return;
    var tr = canvas.style.transform || '';
    if (tr === last) return;
    last = tr;
    var m = T.exec(tr), x = 0, y = 0, k = 1;
    if (m) { x = +m[1]; y = +m[2]; k = +m[3] || 1; }
    var step = BASE * k;
    while (step < 16) step *= 2;
    while (step > 40) step /= 2;
    var s = board.style;
    if (step !== lastStep) { s.backgroundSize = step.toFixed(2) + 'px ' + step.toFixed(2) + 'px'; lastStep = step; }
    var px = (x % step) - step / 2, py = (y % step) - step / 2;
    if (px !== lastX || py !== lastY) { s.backgroundPosition = px.toFixed(2) + 'px ' + py.toFixed(2) + 'px'; lastX = px; lastY = py; }
  }

  function attach() {
    var b = document.querySelector('.board'), c = document.querySelector('.board__canvas');
    if (b === board && c === canvas) return;
    if (mo) mo.disconnect();
    board = b; canvas = c; last = ''; lastStep = 0; lastX = lastY = NaN;
    if (!canvas) return;
    mo = new MutationObserver(sync);
    mo.observe(canvas, { attributes: true, attributeFilter: ['style'] });
    sync();
  }

  /* ───────── Flow arrow labels: no label on a screen, no label on another label ─────────
   * The bundle puts every label at the middle of its arrow. Arrows that skip screens, or run both ways on one row,
   * get the same middle point and the labels land on top of each other (or on a phone). Each label keeps its
   * place when it is free, otherwise it slides along its own arrow to the nearest free point. */
  var measure = document.createElement('canvas').getContext('2d');
  var seen = new WeakSet();

  /* ───────── Flow arrows: route them around the screens ─────────
   * The bundle draws every arrow from the right edge of the source to the left edge of the target, as one curve.
   * That is right for neighbours in a row. When the target is further along the row, or to the left, or in another row,
   * the curve runs through the screens in between and ends on the target's left edge pointing the wrong way.
   * Those arrows are re-routed through the free space: down into the corridor under the source's row, along it, up or down
   * the gutter to the left of the target, and in through the target's left edge (arrow head pointing right, like every other arrow).
   * Neighbouring arrows (and any arrow that crosses nothing) are left exactly as drawn. */
  var NODE_W = 390, PHONE_TOP = 76, MID_Y = 498, ROW_H = 1260, COL_W = 640;
  function routeEdges() {
    var svg = document.querySelector('.board__edges');
    if (!svg) return false;
    var nodes = Array.prototype.map.call(document.querySelectorAll('.board__canvas .node'), function (n) {
      return { l: n.offsetLeft, t: n.offsetTop, r: n.offsetLeft + n.offsetWidth, b: n.offsetTop + n.offsetHeight };
    });
    if (!nodes.length) return false;
    var groups = Array.prototype.filter.call(svg.querySelectorAll('g'), function (g) { return g.querySelector('path[marker-end]'); });
    if (!groups.length || groups.every(function (g) { return g.querySelector('path').hasAttribute('data-cv-d'); })) return false;
    var RE = /^M\s*(-?[\d.]+),(-?[\d.]+)\s*C\s*(-?[\d.]+),(-?[\d.]+)\s+(-?[\d.]+),(-?[\d.]+)\s+(-?[\d.]+),(-?[\d.]+)$/;
    function nodeAt(x, y, side) {
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (Math.abs(x - (side === 'r' ? n.r : n.l)) < 8 && y >= n.t + PHONE_TOP - 8 && y <= n.b + 8) return n;
      }
      return null;
    }
    function crosses(p, a, b) {
      var len = p.getTotalLength();
      for (var i = 0; i <= 90; i++) {
        var pt = p.getPointAtLength(len * i / 90);
        for (var j = 0; j < nodes.length; j++) {
          var n = nodes[j];
          if (n !== a && n !== b && pt.x > n.l + 4 && pt.x < n.r - 4 && pt.y > n.t + PHONE_TOP && pt.y < n.b - 4) return true;
        }
      }
      return false;
    }
    function rounded(pts, rad) {
      var d = 'M' + pts[0][0] + ',' + pts[0][1];
      for (var i = 1; i < pts.length - 1; i++) {
        var a = pts[i - 1], c = pts[i], b = pts[i + 1];
        var l1 = Math.hypot(c[0] - a[0], c[1] - a[1]), l2 = Math.hypot(b[0] - c[0], b[1] - c[1]);
        var r = Math.min(rad, l1 / 2, l2 / 2);
        var p1 = [c[0] - (c[0] - a[0]) / l1 * r, c[1] - (c[1] - a[1]) / l1 * r];
        var p2 = [c[0] + (b[0] - c[0]) / l2 * r, c[1] + (b[1] - c[1]) / l2 * r];
        d += ' L' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + ' Q' + c[0] + ',' + c[1] + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
      }
      var e = pts[pts.length - 1];
      return d + ' L' + e[0] + ',' + e[1];
    }
    var lanes = {}, outIdx = {}, inIdx = {}, changed = false;
    groups.forEach(function (g) {
      var p = g.querySelector('path');
      if (p.hasAttribute('data-cv-d')) return;
      p.setAttribute('data-cv-d', p.getAttribute('d'));
      var m = RE.exec(p.getAttribute('d'));
      if (!m) return;
      var x0 = +m[1], y0 = +m[2], x3 = +m[7], y3 = +m[8];
      var a = nodeAt(x0, y0, 'r'), b = nodeAt(x3, y3, 'l');
      if (!a || !b) return;
      var dc = Math.round((b.l - a.l) / COL_W), dr = Math.round((b.t - a.t) / ROW_H);
      if (dc > 0 && !crosses(p, a, b)) return;              // neighbours and clean forward arrows stay as they are
      var pts, label;
      var ti = (inIdx[b.l + ',' + b.t] = (inIdx[b.l + ',' + b.t] || 0) + 1) - 1;
      var xg = b.l - 70 - (ti % 6) * 22;                    // gutter to the left of the target
      var ty = b.t + MID_Y;
      if (dr >= 0) {                                         // same row or below: down into the corridor under the source's row
        var rowKey = a.t;
        var lane = (lanes[rowKey] = (lanes[rowKey] || 0) + 1) - 1;
        var oi = (outIdx[a.l + ',' + a.t] = (outIdx[a.l + ',' + a.t] || 0) + 1) - 1;
        var xs = a.l + NODE_W / 2 + ((oi % 5) - 2) * 18;
        var yc = a.b + 40 + (lane % 10) * 26;
        pts = [[xs, a.b - 8], [xs, yc], [xg, yc], [xg, ty], [b.l - 2, ty]];
        label = [(xs + xg) / 2, yc];                         // middle of the corridor run
      } else {                                               // target above: out through the left gutter and up
        var oi2 = (outIdx[a.l + ',' + a.t] = (outIdx[a.l + ',' + a.t] || 0) + 1) - 1;
        var ys = a.t + MID_Y + 36 + oi2 * 18;
        pts = [[a.l + 2, ys], [xg, ys], [xg, ty], [b.l - 2, ty]];
        label = [xg - 100, (ys + ty) / 2];                   // beside the vertical run
      }
      p.setAttribute('d', rounded(pts, 14));
      var f = g.querySelector('foreignObject');
      if (f) {
        var fw = +f.getAttribute('width');
        f.setAttribute('x', (label[0] - fw / 2).toFixed(1)); f.setAttribute('y', (label[1] - 28).toFixed(1));
        f.setAttribute('data-cv-x', f.getAttribute('x')); f.setAttribute('data-cv-y', f.getAttribute('y'));
      }
      changed = true;
    });
    if (changed) seen = new WeakSet();
    return changed;
  }
  window.__canvasRouteEdges = routeEdges;

  function layoutLabels() {
    routeEdges();
    var edges = document.querySelector('.board__edges');
    if (!edges) return;
    var fos = Array.prototype.slice.call(edges.querySelectorAll('foreignObject'));
    if (!fos.length || fos.every(function (f) { return seen.has(f); })) return;
    var blocks = Array.prototype.map.call(document.querySelectorAll('.board__canvas .node'), function (n) {
      return { l: n.offsetLeft - 6, r: n.offsetLeft + n.offsetWidth + 6, t: n.offsetTop - 6, b: n.offsetTop + n.offsetHeight + 6 };
    });
    var placed = [];
    function hit(a, b) { return a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b; }
    function rectAt(x, y, w) { return { l: x - w / 2 - 8, r: x + w / 2 + 8, t: y - 26, b: y + 6 }; }
    function free(rc) {
      var i;
      for (i = 0; i < blocks.length; i++) if (hit(rc, blocks[i])) return false;
      for (i = 0; i < placed.length; i++) if (hit(rc, placed[i])) return false;
      return true;
    }
    fos.forEach(function (f) {
      seen.add(f);
      var d = f.querySelector('.elabel'), p = f.parentNode.querySelector('path');
      if (!d || !p) return;
      if (!f.hasAttribute('data-cv-x')) { f.setAttribute('data-cv-x', f.getAttribute('x')); f.setAttribute('data-cv-y', f.getAttribute('y')); }
      var ox = +f.getAttribute('data-cv-x'), oy = +f.getAttribute('data-cv-y'), fw = +f.getAttribute('width');
      measure.font = getComputedStyle(d).font;
      var w = measure.measureText(d.textContent).width;
      var best = { x: ox, y: oy };
      var cx = ox + fw / 2, cy = oy + 28;                     // original label centre on the arrow
      if (!free(rectAt(cx, cy, w))) {
        var len = p.getTotalLength(), found = false;
        // Along the arrow first (nearest to the middle); when a gap is shared, stack labels above / below the line
        var DY = [0, -36, 36, -72, 72];
        for (var di = 0; di < DY.length && !found; di++) {
          for (var k = 0; k <= 48 && !found; k++) {
            for (var s = -1; s <= 1 && !found; s += 2) {
              if (k === 0 && s === 1) continue;
              var pt = p.getPointAtLength(len * (0.5 + s * k * 0.01));
              if (free(rectAt(pt.x, pt.y + DY[di], w))) { best = { x: pt.x - fw / 2, y: pt.y - 28 + DY[di] }; found = true; }
            }
          }
        }
      }
      f.setAttribute('x', best.x.toFixed(1)); f.setAttribute('y', best.y.toFixed(1));
      var c = best.x + fw / 2, m = best.y + 28;
      placed.push(rectAt(c, m, w));
    });
  }
  window.__canvasLayoutLabels = layoutLabels;

  function boot() {
    attach();
    var lraf = 0;
    new MutationObserver(function () {
      if (lraf) return;
      lraf = requestAnimationFrame(function () { lraf = 0; layoutLabels(); });
    }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
    // The board is re-created when the view changes (Board / Solo / Flow). Throttled: one check per frame at most.
    var raf = 0;
    new MutationObserver(function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; attach(); });
    }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  // Safety net for a background tab (no animation frames there)
  [400, 1200, 3000].forEach(function (ms) { setTimeout(layoutLabels, ms); });
})();

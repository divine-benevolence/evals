/* ==========================================================================
   Model Evals — figures (vanilla JS, inline SVG, no dependencies)
   comp     · dataset composition bars
   ruler    · the pass/fail ruler: reference points + best score per size tier
   scatter  · AA score against release date, coloured by size class, running best
   vtok     · visual tokens for one image under three encoder rules (fixed resize, AnyRes tiles, native resolution)
   xy       · a deployment trade-off from an AA board (e.g. accuracy against time to first audio), with its Pareto front
   hist     · best reported score over time with reference lines
   aa-ver   · AA Intelligence Index composition by version (stacked bars)
   ptable   · periodic-table filters, search and detail panel
   Every chart re-draws on theme change; everything degrades to HTML.
   ========================================================================== */
(function () {
  'use strict';
  var EV = window.EV || { base: '' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888'; }
  function el(tag, at, txt) { var n = document.createElementNS(NS, tag); for (var k in at) n.setAttribute(k, at[k]); if (txt != null) n.textContent = txt; return n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(v, u) { if (v == null) return '—'; var s = Math.abs(v) >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10); return s + (u === '%' ? '%' : (u ? ' ' + u : '')); }
  var tip = $('#chartTip');
  function showTip(evt, html) { if (!tip) return; tip.innerHTML = html; tip.hidden = false; var x = evt.pageX + 12, y = evt.pageY + 12; var w = tip.offsetWidth; if (x + w > window.scrollX + window.innerWidth - 8) x = evt.pageX - w - 12; tip.style.left = x + 'px'; tip.style.top = y + 'px'; }
  function hideTip() { if (tip) tip.hidden = true; }
  function tipOn(node, html) { node.addEventListener('mousemove', function (e) { showTip(e, html); }); node.addEventListener('mouseleave', hideTip); node.style.cursor = 'default'; }
  function svgBox(w, h) { return el('svg', { viewBox: '0 0 ' + w + ' ' + h, role: 'img', preserveAspectRatio: 'xMidYMid meet' }); }
  var TIERC = { frontier: '--acc', large: '--c1', medium: '--c2', small: '--c3' };
  var MARKC = { chance: '--ink-3', human: '--c2', sat: '--c5', sota: '--acc', gate: '--c4', expert: '--c6' };

  var dataNode = $('#evData'), D = null;
  if (dataNode) { try { D = JSON.parse(dataNode.textContent); } catch (e) { D = null; } }
  function scale(d) {
    var u = d.unit || d.aaunit || '%', lo = d.lo, hi = d.hi;
    if (lo == null) lo = u === 'Elo' ? 900 : (u === 'pts' ? -100 : 0);
    if (hi == null) hi = u === 'Elo' ? 1900 : 100;
    return { u: u, lo: lo, hi: hi };
  }

  // ---------------------------------------------------------- comp
  function drawComp(box) {
    var c = D && D.comp; if (!c || !c.parts) return;
    var parts = c.parts, W = 640, rowH = 22, padL = 190, H = parts.length * rowH + 16;
    var max = 0; parts.forEach(function (p) { if (+p[1] > max) max = +p[1]; });
    var total = 0; parts.forEach(function (p) { total += +p[1]; });
    var s = svgBox(W, H), col = getComputedStyle(box).getPropertyValue('--ec').trim() || css('--acc');
    parts.forEach(function (p, i) {
      var y = 8 + i * rowH, w = (W - padL - 70) * (+p[1]) / max;
      s.appendChild(el('text', { x: padL - 8, y: y + 14, 'text-anchor': 'end', class: 'lab' }, p[0]));
      var r = el('rect', { x: padL, y: y + 3, width: Math.max(2, w), height: rowH - 8, rx: 3, fill: col, opacity: (0.45 + 0.55 * (+p[1]) / max).toFixed(2) });
      s.appendChild(r);
      s.appendChild(el('text', { x: padL + w + 6, y: y + 14, class: 'val' }, (c.unit === '%' ? p[1] + '%' : Number(p[1]).toLocaleString()) + (c.unit !== '%' && !c.nopct && total ? '  ·  ' + Math.round(100 * p[1] / total) + '%' : '')));
      tipOn(r, '<b>' + esc(p[0]) + '</b><br>' + esc(p[1]) + (c.unit === '%' ? '%' : ' ' + (c.unit || 'items')) + (p[2] ? '<br>' + esc(p[2]) : ''));
    });
    box.innerHTML = ''; box.appendChild(s);
  }

  // ---------------------------------------------------------- ruler
  function tierBest(t) { var o = {}; if (!t) return o; ['frontier', 'large', 'medium', 'small'].forEach(function (k) { var rows = t[k]; if (!Array.isArray(rows) || !rows.length) return; var r = rows[0], b = r.m ? { m: r.m, s: r.s } : { m: r[0], s: r[1] }; if (typeof b.s === 'number' && isFinite(b.s)) o[k] = b; }); return o; }
  // place labels on rows so that none overlap: returns the row index for a [x0, x1] span
  function rowFor(rows, x0, x1) { for (var r = 0; ; r++) { rows[r] = rows[r] || []; if (!rows[r].some(function (b) { return x0 < b[1] + 6 && x1 > b[0] - 6; })) { rows[r].push([x0, x1]); return r; } } }
  function span(x, w, W) { var a = x - w / 2; if (a < 2) a = 2; if (a + w > W - 2) a = W - 2 - w; return [a, a + w]; }
  function drawRuler(box) {
    if (!D || !D.marks) return;
    var sc = scale(D), W = 680, L = 24, R = W - 24, CH = 5.6, LH = 14;
    var X = function (v) { return L + (R - L) * (Math.max(sc.lo, Math.min(sc.hi, v)) - sc.lo) / (sc.hi - sc.lo); };
    var u = sc.u === '%' ? '%' : '';
    // lay out the labels first, then size the picture
    var up = [], rowsU = [];
    D.marks.forEach(function (m) {
      if (typeof m.v !== 'number') return;
      var txt = fmt(m.v, u || (m.u || '')) + ' ' + String(m.l).replace(/[*_`]/g, '');
      if (txt.length > 44) txt = txt.slice(0, 43) + '…';
      var x = X(m.v), sp = span(x, txt.length * CH, W);
      up.push({ x: x, t: txt, a: sp[0], r: rowFor(rowsU, sp[0], sp[1]), k: m.k });
    });
    var tb = tierBest(D.tiers), dn = [], rowsD = [];
    ['frontier', 'large', 'medium', 'small'].forEach(function (k) {
      var b = tb[k]; if (!b) return;
      var txt = k[0].toUpperCase() + k.slice(1) + ' ' + fmt(b.s, u), x = X(b.s), sp = span(x, txt.length * CH, W);
      dn.push({ x: x, t: txt, a: sp[0], r: rowFor(rowsD, sp[0], sp[1]), k: k, b: b });
    });
    var nU = rowsU.length, nD = Math.max(1, rowsD.length), y0 = 16 + nU * LH + 8, H = y0 + 30 + nD * LH + 6;
    var s = svgBox(W, H);
    var g = el('linearGradient', { id: 'rg-' + Math.random().toString(36).slice(2), x1: 0, x2: 1, y1: 0, y2: 0 });
    g.appendChild(el('stop', { offset: '0', 'stop-color': css('--sunk') })); g.appendChild(el('stop', { offset: '1', 'stop-color': css('--acc'), 'stop-opacity': '.55' }));
    var defs = el('defs', {}); defs.appendChild(g); s.appendChild(defs);
    s.appendChild(el('rect', { x: L, y: y0 - 6, width: R - L, height: 12, rx: 6, fill: 'url(#' + g.id + ')', stroke: css('--rule-2') }));
    for (var i = 0; i <= 10; i++) { var v = sc.lo + (sc.hi - sc.lo) * i / 10, x = X(v); s.appendChild(el('line', { x1: x, x2: x, y1: y0 + 6, y2: y0 + 10, class: 'ax' })); if (i % 2 === 0) s.appendChild(el('text', { x: x, y: y0 + 21, 'text-anchor': 'middle' }, fmt(v, u))); }
    up.forEach(function (o) {
      var c = css(MARKC[o.k] || '--ink-3'), ty = 16 + (nU - 1 - o.r) * LH;
      s.appendChild(el('line', { x1: o.x, x2: o.x, y1: ty + 3, y2: y0 + 6, stroke: c, 'stroke-width': 1.3, 'stroke-dasharray': o.k === 'chance' ? '2 2' : '', opacity: '.8' }));
      var t = el('text', { x: o.a, y: ty, class: 'lab' }, o.t); t.setAttribute('style', 'fill:' + c); s.appendChild(t);
    });
    dn.slice().reverse().forEach(function (o) {
      var c = css(TIERC[o.k]), ty = y0 + 36 + o.r * LH;
      var dot = el('circle', { cx: o.x, cy: y0, r: 6.5, fill: c, class: 'pt' }); s.appendChild(dot);
      tipOn(dot, '<b>' + o.k + '</b> tier best<br>' + esc(o.b.m) + ' · <b>' + fmt(o.b.s, sc.u) + '</b>');
      s.appendChild(el('line', { x1: o.x, x2: o.x, y1: y0 + 7, y2: ty - 9, stroke: c, 'stroke-width': 1, opacity: '.5' }));
      var t = el('text', { x: o.a, y: ty, class: 'lab' }, o.t); t.setAttribute('style', 'fill:' + c + ';font-weight:600'); s.appendChild(t);
    });
    box.innerHTML = ''; box.appendChild(s);
  }

  // ---------------------------------------------------------- time axis helpers
  function dnum(d) { if (typeof d === 'number') return d; var p = String(d).split('-'); return +p[0] + ((+p[1] || 1) - 1) / 12 + ((+p[2] || 15) - 1) / 365; }
  function axes(s, X, Y, x0, x1, y0, y1, L, R, T, B, u) {
    for (var i = 0; i <= 4; i++) {
      var v = y0 + (y1 - y0) * i / 4, y = Y(v);
      s.appendChild(el('line', { x1: L, x2: R, y1: y, y2: y, class: 'gr' }));
      s.appendChild(el('text', { x: L - 6, y: y + 3.5, 'text-anchor': 'end' }, fmt(v, u === '%' ? '%' : '')));
    }
    var span = x1 - x0, step = span > 6 ? 2 : span > 2.5 ? 1 : (span > 1 ? 0.5 : 0.25);
    for (var t = Math.ceil(x0 / step) * step; t <= x1 + 1e-9; t += step) {
      var x = X(t), yr = Math.floor(t + 1e-9), mo = Math.round((t - yr) * 12);
      s.appendChild(el('line', { x1: x, x2: x, y1: B, y2: B + 4, class: 'ax' }));
      s.appendChild(el('text', { x: x, y: B + 16, 'text-anchor': 'middle' }, mo ? (['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo] + ' ' + String(yr).slice(2)) : String(yr)));
    }
    s.appendChild(el('line', { x1: L, x2: R, y1: B, y2: B, class: 'ax' }));
  }
  function refLines(s, X, Y, L, R, sc) {
    (D.marks || []).forEach(function (m) {
      if (typeof m.v !== 'number' || (m.k !== 'human' && m.k !== 'chance' && m.k !== 'sat' && m.k !== 'gate' && m.k !== 'expert')) return;
      if (m.v < sc.lo || m.v > sc.hi) return;
      var y = Y(m.v), c = css(MARKC[m.k]);
      s.appendChild(el('line', { x1: L, x2: R, y1: y, y2: y, class: 'ref', stroke: c }));
      var t = el('text', { x: R - 2, y: y - 4, 'text-anchor': 'end', class: 'lab' }, String(m.l).replace(/[*_`]/g, '').slice(0, 40)); t.setAttribute('style', 'fill:' + c); s.appendChild(t);
    });
  }

  // ---------------------------------------------------------- scatter (AA)
  function drawScatter(box) {
    if (!D || !D.pts || !D.pts.length) return;
    var sc = scale(D), pts = D.pts.map(function (p) { return { x: dnum(p[0]), y: p[1], size: p[2], open: p[3], m: p[4], d: p[0] }; });
    var W = 680, H = 300, L = 46, R = W - 12, T = 14, B = H - 30;
    var x0 = Math.min.apply(null, pts.map(function (p) { return p.x; })) - 0.04, x1 = Math.max.apply(null, pts.map(function (p) { return p.x; })) + 0.04;
    var ys = pts.map(function (p) { return p.y; }), ylo = Math.min.apply(null, ys), yhi = Math.max.apply(null, ys);
    var y0 = sc.lo, y1 = sc.hi;
    if (sc.u === 'Elo') { y0 = Math.floor((ylo - 60) / 100) * 100; y1 = Math.ceil((yhi + 60) / 100) * 100; }
    else if (sc.u === 'pts') { y0 = Math.floor((ylo - 10) / 10) * 10; y1 = Math.ceil((yhi + 10) / 10) * 10; }
    else { y0 = Math.max(0, Math.floor((ylo - 8) / 10) * 10); y1 = Math.min(100, Math.ceil((yhi + 6) / 10) * 10); if (y1 - y0 < 20) { y0 = Math.max(0, y1 - 20); } }
    var X = function (v) { return L + (R - L) * (v - x0) / (x1 - x0); }, Y = function (v) { return B - (B - T) * (v - y0) / (y1 - y0); };
    var s = svgBox(W, H);
    axes(s, X, Y, x0, x1, y0, y1, L, R, T, B, sc.u);
    refLines(s, X, Y, L, R, { lo: y0, hi: y1 });
    // running best
    var lower = !!D.lower, best = lower ? Infinity : -Infinity, d = '';
    pts.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (p, i) { if (lower ? p.y < best : p.y > best) { best = p.y; d += (d ? ' H' + X(p.x) + ' V' + Y(p.y) : 'M' + X(p.x) + ' ' + Y(p.y)); } });
    d += ' H' + X(x1);
    s.appendChild(el('path', { d: d, class: 'ln', stroke: css('--acc'), opacity: '.55' }));
    var col = function (p) { return css(p.size === 'small' ? '--c3' : p.size === 'medium' ? '--c2' : (p.open ? '--c1' : '--acc')); };
    pts.forEach(function (p) {
      var c = el('circle', { cx: X(p.x), cy: Y(p.y), r: 5, fill: col(p), class: 'pt', opacity: '.9' });
      s.appendChild(c);
      tipOn(c, '<b>' + esc(p.m) + '</b><br>' + fmt(p.y, sc.u) + ' · released ' + esc(p.d) + '<br>' + esc(p.size || '') + (p.open ? ' · open weights' : ' · closed'));
    });
    box.innerHTML = ''; box.appendChild(s);
    var leg = document.createElement('div'); leg.className = 'chart-leg';
    var unsized = pts.every(function (p) { return p.size === 'unknown'; }), rb = '<span><i class="dash" style="border-color:' + css('--acc') + '"></i>running best' + (lower ? ' (lowest)' : '') + '</span>';
    leg.innerHTML = unsized
      ? '<span><i style="background:' + css('--acc') + '"></i>closed</span><span><i style="background:' + css('--c1') + '"></i>open weights</span>' + rb + '<span>sizes not published</span>'
      : '<span><i style="background:' + css('--acc') + '"></i>large · closed</span><span><i style="background:' + css('--c1') + '"></i>large · open weights</span><span><i style="background:' + css('--c2') + '"></i>medium</span><span><i style="background:' + css('--c3') + '"></i>small</span>' + rb;
    box.appendChild(leg);
  }

  // ---------------------------------------------------------- xy (deployment trade-off, e.g. accuracy vs latency)
  function drawXY(box) {
    if (!D || !D.xy || !D.xy.length) return;
    var lab = D.xylab || ['x', 'y'], pts = D.xy.map(function (p) { return { x: +p[0], y: +p[1], m: p[2] || '' }; });
    var W = 680, H = 300, L = 46, R = W - 12, T = 14, B = H - 34;
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var x0 = 0, x1 = Math.ceil(Math.max.apply(null, xs) + 0.5), y0 = Math.max(0, Math.floor((Math.min.apply(null, ys) - 5) / 10) * 10), y1 = 100;
    var X = function (v) { return L + (R - L) * (v - x0) / (x1 - x0); }, Y = function (v) { return B - (B - T) * (v - y0) / (y1 - y0); };
    var s = svgBox(W, H);
    for (var i = 0; i <= 4; i++) { var v = y0 + (y1 - y0) * i / 4, yy = Y(v); s.appendChild(el('line', { x1: L, x2: R, y1: yy, y2: yy, class: 'gr' })); s.appendChild(el('text', { x: L - 6, y: yy + 3.5, 'text-anchor': 'end' }, fmt(v, '%'))); }
    var st = x1 > 8 ? 2 : 1;
    for (var t = 0; t <= x1 + 1e-9; t += st) { var xx = X(t); s.appendChild(el('line', { x1: xx, x2: xx, y1: B, y2: B + 4, class: 'ax' })); s.appendChild(el('text', { x: xx, y: B + 16, 'text-anchor': 'middle' }, String(t))); }
    s.appendChild(el('line', { x1: L, x2: R, y1: B, y2: B, class: 'ax' }));
    s.appendChild(el('text', { x: (L + R) / 2, y: H - 2, 'text-anchor': 'middle', class: 'lab' }, lab[0]));
    // Pareto front: best y for any x at or below it
    var front = pts.slice().sort(function (a, b) { return a.x - b.x; }), best = -Infinity, d = '';
    front.forEach(function (p) { if (p.y > best) { best = p.y; d += (d ? ' H' + X(p.x) + ' V' + Y(p.y) : 'M' + X(p.x) + ' ' + Y(p.y)); } });
    s.appendChild(el('path', { d: d + ' H' + X(x1), class: 'ln', stroke: css('--acc'), opacity: '.55' }));
    pts.forEach(function (p) {
      var c = el('circle', { cx: X(p.x), cy: Y(p.y), r: 5, fill: css('--c1'), class: 'pt', opacity: '.85' });
      s.appendChild(c);
      tipOn(c, '<b>' + esc(p.m) + '</b><br>' + fmt(p.y, '%') + ' · ' + esc(String(p.x)) + ' ' + esc(lab[2] || ''));
    });
    box.innerHTML = ''; box.appendChild(s);
    var leg = document.createElement('div'); leg.className = 'chart-leg';
    leg.innerHTML = '<span><i style="background:' + css('--c1') + '"></i>' + esc(lab[1]) + '</span><span><i class="dash" style="border-color:' + css('--acc') + '"></i>best score at or below each latency</span>';
    box.appendChild(leg);
  }

  // ---------------------------------------------------------- hist (reported SOTA)
  function drawHist(box) {
    if (!D || !D.hist || !D.hist.length) return;
    var sc = scale(D), pts = D.hist.map(function (h) { return { x: dnum(h[0]), y: +h[1], m: h[2] || '', note: h[3] || '' }; }).sort(function (a, b) { return a.x - b.x; });
    var W = 680, H = 280, L = 46, R = W - 14, T = 16, B = H - 30;
    var x0 = Math.floor(pts[0].x) - 0.1, x1 = Math.max(pts[pts.length - 1].x + 0.3, 2027);
    var y0 = sc.lo, y1 = sc.hi;
    if (sc.u !== '%') { var ys = pts.map(function (p) { return p.y; }); (D.marks || []).forEach(function (m) { if (typeof m.v === 'number') ys.push(m.v); }); var a = Math.min.apply(null, ys), b = Math.max.apply(null, ys), pad = (b - a) * .1 || 1; y0 = sc.lo != null && D.lo != null ? D.lo : a - pad; y1 = D.hi != null ? D.hi : b + pad; }
    var X = function (v) { return L + (R - L) * (v - x0) / (x1 - x0); }, Y = function (v) { return B - (B - T) * (v - y0) / (y1 - y0); };
    var s = svgBox(W, H);
    axes(s, X, Y, x0, x1, y0, y1, L, R, T, B, sc.u);
    refLines(s, X, Y, L, R, { lo: y0, hi: y1 });
    var d = '', labels = []; pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + X(p.x) + ' ' + Y(p.y); });
    s.appendChild(el('path', { d: d, class: 'ln', stroke: css('--acc') }));
    pts.forEach(function (p, i) {
      var c = el('circle', { cx: X(p.x), cy: Y(p.y), r: 5, fill: css('--acc'), class: 'pt' }); s.appendChild(c);
      tipOn(c, '<b>' + esc(p.m) + '</b><br>' + fmt(p.y, sc.u) + ' · ' + Math.floor(p.x) + (p.note ? '<br>' + esc(p.note) : ''));
      var lt = p.m.length > 28 ? p.m.slice(0, 27) + '…' : p.m, w = lt.length * 5.6, end = X(p.x) + w + 8 > R;
      var bx0 = end ? X(p.x) - 6 - w : X(p.x) + 6, done = false;
      [-8, 15, -20, 27].forEach(function (dy) {
        if (done) return; var by = Y(p.y) + dy;
        if (by < T + 4 || by > B - 2) return;
        if (labels.some(function (b) { return bx0 < b[2] && bx0 + w > b[0] && by - 10 < b[3] && by > b[1]; })) return;
        labels.push([bx0, by - 10, bx0 + w, by]); done = true;
        s.appendChild(el('text', { x: bx0, y: by, class: 'lab' }, lt));
      });
    });
    box.innerHTML = ''; box.appendChild(s);
  }


  // ---------------------------------------------------------- explainers: pass@k vs pass^k, and CI width vs n
  function ctlOnce(box, html) {
    var c = box.previousElementSibling;
    if (!c || !c.classList || !c.classList.contains('fig-ctl')) { c = document.createElement('div'); c.className = 'fig-ctl'; c.innerHTML = html; box.parentNode.insertBefore(c, box); }
    return c;
  }
  function drawPassK(box) {
    var c = ctlOnce(box, '<label>Chance of solving one task in one try, <b>p</b> = <output>60%</output> <input type="range" min="5" max="95" step="5" value="60" aria-label="per-try success rate"></label>');
    var inp = c.querySelector('input'), out = c.querySelector('output');
    if (!inp._wired) { inp._wired = true; inp.addEventListener('input', function () { drawPassK(box); }); }
    var p = +inp.value / 100; out.textContent = Math.round(p * 100) + '%';
    var W = 640, H = 250, L = 44, R = W - 110, T = 14, B = H - 30, K = 10, s = svgBox(W, H);
    var X = function (k) { return L + (R - L) * (k - 1) / (K - 1); }, Y = function (v) { return B - (B - T) * v; };
    for (var i = 0; i <= 4; i++) { var y = Y(i / 4); s.appendChild(el('line', { x1: L, x2: R, y1: y, y2: y, class: 'gr' })); s.appendChild(el('text', { x: L - 6, y: y + 3.5, 'text-anchor': 'end' }, (i * 25) + '%')); }
    for (var k = 1; k <= K; k++) { s.appendChild(el('text', { x: X(k), y: B + 16, 'text-anchor': 'middle' }, 'k=' + k)); }
    s.appendChild(el('line', { x1: L, x2: R, y1: B, y2: B, class: 'ax' }));
    var at = function (k) { return 1 - Math.pow(1 - p, k); }, hat = function (k) { return Math.pow(p, k); };
    [[at, '--acc', 'pass@k: at least one of k tries works'], [hat, '--c1', 'pass^k: all k tries work']].forEach(function (f, j) {
      var d = ''; for (var k = 1; k <= K; k++) d += (k === 1 ? 'M' : ' L') + X(k) + ' ' + Y(f[0](k));
      s.appendChild(el('path', { d: d, class: 'ln', stroke: css(f[1]) }));
      for (var k2 = 1; k2 <= K; k2++) { var dot = el('circle', { cx: X(k2), cy: Y(f[0](k2)), r: 3.6, fill: css(f[1]), class: 'pt' }); s.appendChild(dot); tipOn(dot, '<b>' + (j ? 'pass^' : 'pass@') + k2 + '</b> = ' + fmt(f[0](k2) * 100, '%')); }
      var t = el('text', { x: R + 8, y: Y(f[0](K)) + 4, class: 'lab' }, (j ? 'pass^k ' : 'pass@k ') + fmt(f[0](K) * 100, '%')); t.setAttribute('style', 'fill:' + css(f[1]) + ';font-weight:600'); s.appendChild(t);
    });
    box.innerHTML = ''; box.appendChild(s);
    var note = box.nextElementSibling && box.nextElementSibling.classList.contains('fig-note') ? box.nextElementSibling : null;
    if (note) note.innerHTML = 'With <b>p = ' + Math.round(p * 100) + '%</b> per try, giving the model 8 tries makes it look like a <b>' + fmt(at(8) * 100, '%') + '</b> solver (pass@8), while asking it to succeed 8 times in a row gives <b>' + fmt(hat(8) * 100, '%') + '</b> (pass^8). Same model, same tasks: the metric decides the story.';
  }
  var CI_EVALS = [['AIME 2025', 30, 'aime-2025'], ['Terminal-Bench 4.1', 66, 'terminal-bench'], ['FrontierCode', 132, 'frontiercode'], ['GPQA Diamond', 198, 'gpqa'], ['OSWorld', 369, 'osworld'], ['SWE-bench Verified', 500, 'swe-bench'], ['HLE-Diamond', 1000, 'hle-diamond'], ['HLE', 2500, 'hle'], ['MMLU-Pro', 12032, 'mmlu-pro']];
  function drawCI(box) {
    var c = ctlOnce(box, '<label>True accuracy <b>p</b> = <output>50%</output> <input type="range" min="5" max="95" step="5" value="50" aria-label="true accuracy"></label>');
    var inp = c.querySelector('input'), out = c.querySelector('output');
    if (!inp._wired) { inp._wired = true; inp.addEventListener('input', function () { drawCI(box); }); }
    var p = +inp.value / 100; out.textContent = Math.round(p * 100) + '%';
    var W = 640, H = 270, L = 46, R = W - 14, T = 14, B = H - 32, s = svgBox(W, H), lx0 = Math.log10(20), lx1 = Math.log10(20000), ymax = 25;
    var X = function (n) { return L + (R - L) * (Math.log10(n) - lx0) / (lx1 - lx0); }, Y = function (v) { return B - (B - T) * Math.min(v, ymax) / ymax; };
    var hw = function (n) { return 196 * Math.sqrt(p * (1 - p) / n); };
    for (var i = 0; i <= 5; i++) { var y = Y(i * 5); s.appendChild(el('line', { x1: L, x2: R, y1: y, y2: y, class: 'gr' })); s.appendChild(el('text', { x: L - 6, y: y + 3.5, 'text-anchor': 'end' }, '±' + (i * 5))); }
    [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].forEach(function (n) { s.appendChild(el('line', { x1: X(n), x2: X(n), y1: B, y2: B + 4, class: 'ax' })); s.appendChild(el('text', { x: X(n), y: B + 16, 'text-anchor': 'middle' }, n >= 1000 ? (n / 1000) + 'k' : String(n))); });
    s.appendChild(el('line', { x1: L, x2: R, y1: B, y2: B, class: 'ax' }));
    s.appendChild(el('text', { x: R, y: B + 28, 'text-anchor': 'end' }, 'items in the test set (log scale)'));
    var d = ''; for (var lg = lx0; lg <= lx1 + 1e-9; lg += 0.02) { var n = Math.pow(10, lg); d += (d ? ' L' : 'M') + X(n) + ' ' + Y(hw(n)); }
    s.appendChild(el('path', { d: d, class: 'ln', stroke: css('--acc') }));
    var placed = [];
    function free(r) { return !placed.some(function (q) { return r[0] < q[2] + 4 && r[2] > q[0] - 4 && r[1] < q[3] + 1 && r[3] > q[1] - 1; }); }
    CI_EVALS.forEach(function (e) {
      var x = X(e[1]), y = Y(hw(e[1])), dot = el('circle', { cx: x, cy: y, r: 5, fill: css('--c1'), class: 'pt' });
      s.appendChild(dot); tipOn(dot, '<b>' + esc(e[0]) + '</b> · ' + e[1] + ' items<br>95% CI ≈ ±' + fmt(hw(e[1])) + ' points at p = ' + Math.round(p * 100) + '%');
      placed.push([x - 6, y - 6, x + 6, y + 6]);
    });
    CI_EVALS.forEach(function (e) {
      var x = X(e[1]), y = Y(hw(e[1])), txt = e[0] + ' ±' + fmt(hw(e[1])), w = txt.length * 5.5, best = null;
      var tries = [[x + 8, y - 6], [x + 8, y - 18], [x - 8 - w, y + 16], [x + 8, y + 14], [x + 8, y - 30], [x - w / 2, y - 14], [x - w / 2, y + 20], [x + 8, y - 42], [x - w / 2, y - 26]];
      for (var i = 0; i < tries.length; i++) { var tx = Math.max(L + 2, Math.min(W - 2 - w, tries[i][0])), ty = tries[i][1], r = [tx, ty - 10, tx + w, ty + 2]; if (ty > T + 8 && ty < B - 2 && free(r)) { best = [tx, ty, r]; break; } }
      if (!best) { var tx2 = Math.min(W - 2 - w, x + 8); best = [tx2, y - 6, [tx2, y - 16, tx2 + w, y - 4]]; }
      placed.push(best[2]);
      if (Math.abs(best[1] - y) > 14 || best[0] + w < x - 4) s.appendChild(el('line', { x1: x, y1: y, x2: best[0] < x ? best[0] + w : best[0], y2: best[1] - 4, stroke: css('--ink-4'), 'stroke-width': .8 }));
      var t = el('text', { x: best[0], y: best[1], class: 'lab' }, txt); t.setAttribute('style', 'font-size:10px'); s.appendChild(t);
    });
    box.innerHTML = ''; box.appendChild(s);
  }

  // ---------------------------------------------------------- AA index versions
  // fit a bar label into max characters: whole name, then without an "AA-" prefix, then truncated (or its first word if very narrow)
  function shortLab(n, max) {
    if (n.length <= max) return n;
    var a = n.replace(/^AA-/, ''); if (a.length <= max) return a;
    if (max >= 7) return a.slice(0, max - 1) + '…';
    var w = a.split(/[-\s.]/)[0]; if (w && w.length <= max && w.length >= 2) return w;
    return max >= 4 ? a.slice(0, max - 1) + '…' : '';
  }
  function drawAAVersions(box) {
    var n = $('#aaVersions'); if (!n) return; var J; try { J = JSON.parse(n.textContent); } catch (e) { return; }
    var V = J.versions || J, G = {}; (J.groups || []).forEach(function (g) { G[g.id] = g; });
    var W = 720, rowH = 30, padL = 92, H = V.length * rowH + 8, s = svgBox(W, H);
    var cols = ['--c1', '--c2', '--c3', '--c4', '--c5', '--c6', '--acc'], ci = {}, k = 0;
    V.forEach(function (v, i) {
      var y = 4 + i * rowH, x = padL;
      var lab = el('text', { x: padL - 10, y: y + 13, 'text-anchor': 'end', class: 'val' }, 'v' + v.v + (v.exact === false ? ' ≈' : '')); s.appendChild(lab);
      s.appendChild(el('text', { x: padL - 10, y: y + 24, 'text-anchor': 'end', style: 'font-size:8.5px' }, v.d || ''));
      v.parts.forEach(function (p) {
        var w = (W - padL - 6) * p[1] / 100, c;
        if (p[2] && G[p[2]]) c = G[p[2]].c; else { if (!(p[0] in ci)) ci[p[0]] = cols[k++ % cols.length]; c = ci[p[0]]; }
        var r = el('rect', { x: x, y: y + 2, width: Math.max(1, w - 2), height: rowH - 8, rx: 3, fill: css(c), opacity: v.exact === false ? '.55' : '.9' });
        s.appendChild(r); tipOn(r, '<b>v' + esc(v.v) + '</b> · ' + esc(v.d) + '<br>' + esc(p[0]) + ' · <b>' + p[1] + '%</b>' + (v.exact === false ? '<br><i>approximate: equal split</i>' : '') + (p[2] && G[p[2]] ? '<br>' + esc(G[p[2]].label) : ''));
        if (w > 20) { var max = Math.floor((w - 8) / 5.3), t = shortLab(p[0], max); if (t) s.appendChild(el('text', { x: x + 4, y: y + 16, class: 'lab', style: 'fill:' + css('--bg') + ';font-size:9.5px;font-weight:600;pointer-events:none' }, t)); }
        x += w;
      });
    });
    box.innerHTML = ''; box.appendChild(s);
    if (J.groups) { var leg = document.createElement('div'); leg.className = 'chart-leg'; leg.innerHTML = J.groups.map(function (g) { return '<span><i class="sq" style="background:' + css(g.c) + '"></i>' + esc(g.label) + '</span>'; }).join('') + '<span>≈ weights not published per eval; shown as an equal split</span>'; box.appendChild(leg); }
  }

  // ---------------------------------------------------------- periodic table
  function wireTable() {
    var tb = $('.ptable'); if (!tb) return;
    var tiles = $$('.ptable .el'), info = $('#ptDetail'), q = $('#ptQ'), state = { dim: 'all', dm: 'all', aa: false, live: false, pw: 'all' };
    var META = {}; var mn = $('#ptMeta'); if (mn) { try { META = JSON.parse(mn.textContent); } catch (e) {} }
    function apply() {
      var s = (q && q.value || '').trim().toLowerCase(), n = 0;
      tiles.forEach(function (t) {
        var m = META[t.getAttribute('data-slug')] || {};
        var ok = (state.dim === 'all' || m.stage === state.dim) && (state.dm === 'all' || m.dim === state.dm) && (!state.aa || m.aa) && (!state.live || m.status === 'active') && (state.pw === 'all' || (m.powers || []).indexOf(state.pw) !== -1);
        if (ok && s) ok = (m.name + ' ' + m.sym + ' ' + m.dek + ' ' + m.metric + ' ' + m.sub).toLowerCase().indexOf(s) !== -1;
        t.classList.toggle('dim', !ok); if (ok) n++;
      });
      var c = $('#ptCount'); if (c) c.textContent = n + ' of ' + tiles.length + ' evals';
    }
    $$('.pt-tools [data-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f'), v = b.getAttribute('data-v');
        if (f === 'aa' || f === 'live') { state[f] = !state[f]; b.setAttribute('aria-pressed', String(state[f])); }
        else { state[f] = v; $$('.pt-tools [data-f="' + f + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }
        apply();
      });
    });
    if (q) q.addEventListener('input', apply);
    var pwSel = $('#ptPw'); if (pwSel) pwSel.addEventListener('change', function () { state.pw = pwSel.value; apply(); });
    function show(t) {
      var slug = t.getAttribute('data-slug'), m = META[slug]; if (!m || !info) return;
      tiles.forEach(function (x) { x.classList.toggle('sel', x === t); });
      var big = t.cloneNode(true); big.classList.remove('sel', 'dim'); big.removeAttribute('href'); big.style.width = '6.4rem'; big.style.height = '6.9rem';
      info.innerHTML = '';
      var l = document.createElement('div'); l.appendChild(big); info.appendChild(l);
      var r = document.createElement('div');
      r.innerHTML = '<h3>' + esc(m.name) + '</h3><div class="pd-row"><span>' + esc(m.sub) + '</span><span>' + esc(m.year) + '</span><span>' + esc(m.status_s) + '</span>' + (m.aa ? '<span class="bdg aa">AA index ' + esc(m.aa) + '</span>' : '') + '</div>' +
        '<p>' + esc(m.dek) + '</p><div class="pd-row"><span>Metric <b>' + esc(m.metric) + '</b></span><span>Gate <b>' + esc(m.gate) + '</b></span></div>' +
        (m.best ? '<div class="pd-row"><span>Best now <b>' + esc(m.best) + '</b></span></div>' : '') +
        '<a class="pd-go" href="' + t.getAttribute('href') + '">Open the eval card →</a>';
      info.appendChild(r); info.hidden = false;
    }
    tiles.forEach(function (t) {
      t.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; if (!t.classList.contains('sel')) { e.preventDefault(); show(t); } });
    });
    apply();
  }

  // ---------------------------------------------------------- vtok (test-time cost of an image, three token rules)
  // Fixed resize: LLaVA-1.5, CLIP ViT-L/14 at 336 px -> (336/14)^2 = 576 tokens.
  // AnyRes: LLaVA-OneVision, 729 tokens per 384 px SigLIP crop, (a*b + 1) * 729, at most 9 crops + base = 7,290.
  //   Simplified here: a = ceil(W/384), b = ceil(H/384), scaled down until a*b <= 9 (the paper picks from a set of grids).
  // Native resolution: Qwen2-VL, 14 px patches merged 2x2 -> one token per 28 x 28 px, 100 to 16,384 tokens per image.
  var VT_PRESETS = [['Thumbnail', 336, 336], ['Phone photo', 1280, 960], ['Document page', 1700, 2200], ['4K screenshot', 3840, 2160]];
  function vtRules(w, h) {
    var a = Math.ceil(w / 384), b = Math.ceil(h / 384);
    while (a * b > 9) { if (a >= b) a--; else b--; }
    var px = w * h, k = 1, lo = 100 * 784, hi = 16384 * 784;
    if (px < lo) k = Math.sqrt(lo / px); else if (px > hi) k = Math.sqrt(hi / px);
    var nw = Math.max(1, Math.round(w * k / 28)), nh = Math.max(1, Math.round(h * k / 28));
    while (nw * nh > 16384) { if (nw >= nh) nw--; else nh--; }
    return [
      { n: 'Fixed 336 px (LLaVA-1.5)', sh: 'fixed 336 px', t: 576, note: 'every image squeezed to 336 × 336; 24 × 24 patches of 14 px', px: 336 / Math.max(w, h) },
      { n: 'AnyRes tiles (LLaVA-OneVision)', sh: 'AnyRes', t: (a * b + 1) * 729, note: a + ' × ' + b + ' crops of 384 px + 1 overview, 729 tokens each', px: Math.min(1, 384 * Math.min(a / w, b / h)) },
      { n: 'Native resolution (Qwen2-VL)', sh: 'native-resolution', t: nw * nh, note: nw + ' × ' + nh + ' tokens of 28 × 28 px' + (k < 1 ? ', after downscaling to the 16,384-token cap' : k > 1 ? ', after upscaling to the 100-token floor' : ''), px: Math.min(1, k) }
    ];
  }
  function drawVTok(box) {
    var html = '<span class="fc-k">Image size</span> ' + VT_PRESETS.map(function (p, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 3) + '">' + p[0] + ' <small>' + p[1] + '×' + p[2] + '</small></button>'; }).join(' ');
    var c = ctlOnce(box, html);
    if (!c._wired) { c._wired = true; c.addEventListener('click', function (e) { var bt = e.target.closest('button'); if (!bt) return; c.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === bt)); }); drawVTok(box); }); }
    var on = c.querySelector('button[aria-pressed="true"]'), pr = VT_PRESETS[on ? +on.getAttribute('data-i') : 3], w = pr[1], h = pr[2];
    var rows = vtRules(w, h), W = 680, H = 214, L = 210, R = W - 70, T = 18, rowH = 52, max = Math.log10(20000), min = Math.log10(100);
    var X = function (v) { return L + (R - L) * (Math.log10(Math.max(v, 100)) - min) / (max - min); };
    var s = svgBox(W, H);
    [100, 1000, 10000].forEach(function (v) { s.appendChild(el('line', { x1: X(v), x2: X(v), y1: T - 6, y2: T + rowH * 3 - 8, class: 'gr' })); s.appendChild(el('text', { x: X(v), y: T + rowH * 3 + 6, 'text-anchor': 'middle' }, v.toLocaleString('en') + ' tokens')); });
    var cols = ['--c4', '--c2', '--acc'];
    rows.forEach(function (r, i) {
      var y = T + i * rowH;
      s.appendChild(el('text', { x: L - 10, y: y + 13, 'text-anchor': 'end', class: 'lab' }, r.n));
      var bar = el('rect', { x: L, y: y, width: Math.max(2, X(r.t) - L), height: 20, rx: 3, fill: css(cols[i]), opacity: '.88' });
      s.appendChild(bar);
      s.appendChild(el('text', { x: X(r.t) + 6, y: y + 14 }, r.t.toLocaleString('en')));
      s.appendChild(el('text', { x: L, y: y + 34, class: 'lab', opacity: '.8' }, r.note));
      tipOn(bar, '<b>' + esc(r.n) + '</b><br>' + r.t.toLocaleString('en') + ' visual tokens for a ' + w + ' × ' + h + ' image<br>' + esc(r.note));
    });
    box.innerHTML = ''; box.appendChild(s);
    // What happens to a ScreenSpot-Pro-sized target: 0.07% of a 3840 x 2160 screen is about 76 x 76 px.
    var tgt = Math.sqrt(0.0007 * w * h), leg = document.createElement('div'); leg.className = 'chart-leg';
    leg.innerHTML = '<span>A target covering 0.07% of this image (≈ ' + Math.round(tgt) + ' × ' + Math.round(tgt) + ' px, ScreenSpot-Pro\'s average) ends up about ' +
      rows.map(function (r) { return '<b>' + Math.max(0, Math.round(tgt * r.px * 10) / 10) + ' px</b> wide in the ' + r.sh + ' view'; }).join(', ') + '. One token covers 14–28 px.</span>';
    box.appendChild(leg);
  }

  function drawAll() {
    $$('[data-chart]').forEach(function (b) {
      var k = b.getAttribute('data-chart');
      try {
        if (k === 'comp') drawComp(b); else if (k === 'ruler') drawRuler(b); else if (k === 'scatter') drawScatter(b); else if (k === 'xy') drawXY(b);
        else if (k === 'hist') drawHist(b); else if (k === 'aa-ver') drawAAVersions(b);
        else if (k === 'passk') drawPassK(b); else if (k === 'ci') drawCI(b); else if (k === 'vtok') drawVTok(b);
      } catch (e) { if (window.console) console.warn('chart', k, e); }
    });
  }
  drawAll(); wireTable();
  document.addEventListener('ev:prefs', function () { setTimeout(drawAll, 30); });
})();

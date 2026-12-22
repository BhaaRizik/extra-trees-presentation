/* Step-by-step visual of one algorithm (Random Forest or Extra Trees) on the teaching data.
   window.TreeViz.create(container, {alg, opt, star, compact}) -> {go(i), steps, set(opt), step}
   Every number on screen is computed by ETML from the points drawn. */
(function () {
  'use strict';
  var M = window.ETML;
  if (!M) return;
  var F = M.FEAT, D = M.DATA;
  var NS = 'http://www.w3.org/2000/svg';
  var NAME = { rf: 'Random Forest', et: 'Extra Trees' };
  var STATIC = !window.PA || window.PA.mode !== 'present' ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function f2(v) { return (Math.round(v * 100) / 100).toFixed(2); }
  function f3(v) { return (Math.round(v * 1000) / 1000).toFixed(3); }
  function f1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function rule(c) { return F[c.f] + ' \u2264 ' + f2(c.t); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var SHAPE0 = '<svg class="tv-glyph" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" class="tv-c0"/></svg>';
  var SHAPE1 = '<svg class="tv-glyph" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.2 L18 16.8 L2 16.8 Z" class="tv-c1"/></svg>';
  function cnt(c) { return '<span class="tv-cnt">' + c[0] + SHAPE0 + ' ' + c[1] + SHAPE1 + '</span>'; }

  /* ---------- the steps ---------- */
  function stepsFor(alg, compact) {
    var s = ['data', 'sample', 'features', 'candidates'];
    if (alg === 'et' && !compact) s.push('lines');
    s = s.concat(['gini', 'best', 'grow', 'forest', 'predict']);
    return s;
  }
  var TITLES = {
    rf: { data: 'The training data', sample: 'Bootstrap sample for each tree', features: 'Pick features at random for this node',
          candidates: 'Search the candidate thresholds', gini: 'Score every candidate with weighted Gini', best: 'Keep the lowest score',
          grow: 'Split, then repeat in each child node', forest: 'Grow more trees', predict: 'Combine the trees\u2019 predictions' },
    et: { data: 'The training data', sample: 'Each tree uses the full training set', features: 'Pick features at random for this node',
          candidates: 'Draw random thresholds', lines: 'The random thresholds are the only candidates', gini: 'Score each random candidate with weighted Gini',
          best: 'Keep the best random candidate', grow: 'Split, then repeat in each child node', forest: 'Grow more trees', predict: 'Combine the trees\u2019 predictions' }
  };

  function create(el, cfg) {
    var st = { alg: cfg.alg, opt: Object.assign({}, cfg.opt || {}), star: cfg.star || [5, 5], compact: !!cfg.compact, i: 0, prevKeys: {}, keys: {} };
    el.classList.add('tv', 'tv-' + st.alg);
    if (st.compact) el.classList.add('tv-compact');
    if (STATIC) el.classList.add('tv-static');
    el.innerHTML =
      '<div class="tv-plot"><svg viewBox="0 0 720 720" role="img" aria-label="Training points and splits"></svg></div>' +
      '<div class="tv-side"><div class="tv-stepline"></div><h3 class="tv-title"></h3><p class="tv-text"></p>' +
      '<div class="tv-detail"></div></div>';
    var svg = el.querySelector('svg'), side = el.querySelector('.tv-side');

    function compute() {
      st.forest = M.forest(Object.assign({ alg: st.alg }, st.opt));
      st.tree = st.forest.trees[0];
      st.root = st.tree.root;
      st.steps = stepsFor(st.alg, st.compact);
      st.pred = M.predictForest(st.forest, st.star);
      // what Random Forest would have searched at this root, for the Extra Trees comparison line
      var rfN = 0; (st.root.feats ? st.root.feats.used : []).forEach(function (f) { rfN += M.values(st.root.idx, f).length - 1; });
      st.rfCount = rfN;
    }

    /* ----- keyed animation: only elements that are new in this step animate ----- */
    function A(key, delay, kind) {
      st.keys[key] = 1;
      if (STATIC || st.prevKeys[key]) return '';
      return ' class="' + (kind || 'tv-in') + '" style="animation-delay:' + (delay || 0).toFixed(2) + 's"';
    }
    function cls(extra, a) { // merge a class into the A() output
      if (!a) return ' class="' + extra + '"';
      return a.replace('class="', 'class="' + extra + ' ');
    }

    /* ----- plot geometry ----- */
    var X0 = 64, Y0 = 656, S = 59.2; // data 0..10 -> 64..656 (x), 656..64 (y)
    function sx(v) { return X0 + v * S; }
    function sy(v) { return Y0 - v * S; }
    function boxRect(b) { return [sx(b[0]), sy(b[3]), (b[1] - b[0]) * S, (b[3] - b[2]) * S]; }

    function axes(highlight) {
      var h = '<g class="tv-axes">';
      h += '<rect x="' + X0 + '" y="' + sy(10) + '" width="' + 10 * S + '" height="' + 10 * S + '" class="tv-frame"/>';
      for (var v = 0; v <= 10; v += 2) {
        h += '<text x="' + sx(v) + '" y="' + (Y0 + 30) + '" text-anchor="middle" class="tv-tick">' + v + '</text>';
        h += '<text x="' + (X0 - 12) + '" y="' + (sy(v) + 7) + '" text-anchor="end" class="tv-tick">' + v + '</text>';
      }
      var hl = highlight || [];
      h += '<text x="' + (sx(10) + 22) + '" y="' + (Y0 + 34) + '" text-anchor="start" class="tv-axis' + (hl.indexOf(0) >= 0 ? ' on' : '') + '">' + F[0] + '</text>';
      h += '<text x="' + (X0 - 12) + '" y="' + (sy(10) - 28) + '" text-anchor="end" class="tv-axis' + (hl.indexOf(1) >= 0 ? ' on' : '') + '">' + F[1] + '</text>';
      return h + '</g>';
    }
    function pointsSVG(mult, opts) {
      opts = opts || {};
      var h = '<g class="tv-pts">';
      D.forEach(function (p, i) {
        var m = mult ? mult[i] : 1, x = sx(p[0]), y = sy(p[1]), r = opts.r || 13;
        var cl = (p[2] ? 'tv-c1' : 'tv-c0') + (m === 0 ? ' tv-oob' : '');
        var shape = p[2] ? '<path d="M' + x + ' ' + (y - r * 1.2) + ' L' + (x + r * 1.05) + ' ' + (y + r * 0.72) + ' L' + (x - r * 1.05) + ' ' + (y + r * 0.72) + ' Z" class="' + cl + '"/>'
                         : '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + cl + '"/>';
        h += shape;
        if (opts.badges && m > 1) {
          h += '<g' + A('badge' + i + '-' + m, 0.25 + i * 0.02) + '><rect x="' + (x + 9) + '" y="' + (y - 34) + '" width="40" height="26" rx="3" class="tv-badge"/>' +
               '<text x="' + (x + 29) + '" y="' + (y - 15) + '" text-anchor="middle" class="tv-badge-t">\u00d7' + m + '</text></g>';
        }
      });
      return h + '</g>';
    }
    function starSVG(r) {
      var x = sx(st.star[0]), y = sy(st.star[1]), p = '';
      for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; p += (k ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); }
      return '<path d="' + p + 'Z" class="tv-star"/>';
    }
    function leafRects(tree, keyPrefix, delayOf) {
      var h = '';
      tree.nodes.forEach(function (n) {
        if (!n.leaf) return;
        var r = boxRect(n.box);
        h += '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '"' + cls('tv-leaf' + n.cls, A(keyPrefix + 'leaf' + n.id, delayOf ? delayOf(n) : 0)) + '/>';
      });
      return h;
    }
    function cutLine(n, klass, a) {
      var b = n.box, c = n.best;
      if (c.f === 0) return '<line x1="' + sx(c.t) + '" y1="' + sy(b[2]) + '" x2="' + sx(c.t) + '" y2="' + sy(b[3]) + '" pathLength="1"' + cls(klass, a) + '/>';
      return '<line x1="' + sx(b[0]) + '" y1="' + sy(c.t) + '" x2="' + sx(b[1]) + '" y2="' + sy(c.t) + '" pathLength="1"' + cls(klass, a) + '/>';
    }
    function candLine(n, c, klass, a) {
      var b = n.box;
      if (c.f === 0) return '<line x1="' + sx(c.t) + '" y1="' + sy(b[2]) + '" x2="' + sx(c.t) + '" y2="' + sy(b[3]) + '"' + cls(klass, a) + '/>';
      return '<line x1="' + sx(b[0]) + '" y1="' + sy(c.t) + '" x2="' + sx(b[1]) + '" y2="' + sy(c.t) + '"' + cls(klass, a) + '/>';
    }
    function candLabel(c, a, extra) {
      var x, y, anchor;
      if (c.f === 0) { x = sx(c.t) + 8; y = sy(10) + 26; anchor = 'start'; } else { x = sx(10) - 8; y = sy(c.t) - 10; anchor = 'end'; }
      return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '"' + cls('tv-clabel' + (extra || ''), a) + '>' + rule(c) + '</text>';
    }
    // Extra Trees: the range [min, max] on the axis and where the draw landed
    function rulers(n) {
      var h = '';
      n.cands.forEach(function (c, j) {
        var a = A('ruler' + c.f, 0.1), d = A('draw' + j + '-' + c.t, 0.5 + j * 0.35);
        if (c.f === 0) {
          var y = Y0 + 9;
          h += '<line x1="' + sx(c.lo) + '" y1="' + y + '" x2="' + sx(c.hi) + '" y2="' + y + '"' + cls('tv-range', a) + '/>';
          h += '<g' + d + '><path d="M' + sx(c.t) + ' ' + (y - 6) + ' l-13 -24 h26 z" class="tv-drawmark"/>' + (st.opt.k > 1 ? '' : '<text x="' + sx(c.t) + '" y="' + (y - 38) + '" text-anchor="middle" class="tv-drawval">' + f2(c.t) + '</text>') + '</g>';
        } else {
          var x = X0 - 9;
          h += '<line x1="' + x + '" y1="' + sy(c.lo) + '" x2="' + x + '" y2="' + sy(c.hi) + '"' + cls('tv-range', a) + '/>';
          h += '<g' + d + '><path d="M' + (x + 6) + ' ' + sy(c.t) + ' l24 -13 v26 z" class="tv-drawmark"/>' + (st.opt.k > 1 ? '' : '<text x="' + (x + 36) + '" y="' + (sy(c.t) + 8) + '" class="tv-drawval">' + f2(c.t) + '</text>') + '</g>';
        }
      });
      return h;
    }
    function probMap(f) {
      var h = '', G = 40, w = 10 / G;
      for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) {
        var p = M.predictForest(f, [(i + 0.5) * w, (j + 0.5) * w]).p1;
        h += '<rect x="' + sx(i * w).toFixed(1) + '" y="' + sy((j + 1) * w).toFixed(1) + '" width="' + (w * S + 0.6).toFixed(1) + '" height="' + (w * S + 0.6).toFixed(1) + '" fill="' + mix(p) + '"/>';
      }
      return h;
    }
    function mix(p) { // class-0 field -> class-1 field
      var a = [207, 224, 246], b = [255, 221, 184], c = a.map(function (v, k) { return Math.round(v + (b[k] - v) * p); });
      return 'rgb(' + c.join(',') + ')';
    }

    // Random Forest: a mark on the axis for every value in this tree's sample; thresholds sit halfway between marks
    function valueMarks(n, example) {
      var h = '', e = n.best;
      n.feats.used.forEach(function (f) {
        M.values(n.idx, f).forEach(function (v, j) {
          var a = A('vm' + f + '-' + v, 0.02 * j), on = example && f === e.f && (v === e.lo || v === e.hi), L = on ? 26 : 15;
          h += f === 0 ? '<line x1="' + sx(v) + '" y1="' + (Y0 + 2) + '" x2="' + sx(v) + '" y2="' + (Y0 - L) + '"' + cls('tv-vmark', a) + '/>'
                       : '<line x1="' + (X0 - 2) + '" y1="' + sy(v) + '" x2="' + (X0 + L) + '" y2="' + sy(v) + '"' + cls('tv-vmark', a) + '/>';
        });
      });
      if (example) {
        h += candLine(n, e, 'tv-cand ex', A('exline', 1));
        h += candLabel(e, A('exlab', 1.2), ' ex');
        var b = A('exspan', 1);
        h += e.f === 0 ? '<line x1="' + sx(e.lo) + '" y1="' + (Y0 - 20) + '" x2="' + sx(e.hi) + '" y2="' + (Y0 - 20) + '"' + cls('tv-exspan', b) + '/>'
                       : '<line x1="' + (X0 + 20) + '" y1="' + sy(e.lo) + '" x2="' + (X0 + 20) + '" y2="' + sy(e.hi) + '"' + cls('tv-exspan', b) + '/>';
      }
      return h;
    }
    // whose data the plot shows: the whole training set, one tree's sample, or the averaged forest
    function plotOwner(at) {
      var boot = st.forest.opt.bootstrap, k = st.forest.trees.length;
      var t = at('forest') ? (k === 1 ? 'Tree 1' : 'Average of ' + k + ' trees') + ' \u00b7 original 16 points'
        : at('sample') ? 'Tree 1 \u00b7 ' + (boot ? 'its bootstrap sample' : 'all 16 points') : 'Original training data \u00b7 16 points';
      return '<text x="' + sx(10) + '" y="' + (sy(10) - 16) + '" text-anchor="end" class="tv-owner' + (at('sample') && !at('forest') ? ' one' : '') + '">' + t + '</text>';
    }

    /* ----- side panel pieces ----- */
    function midpointWork() {
      var n = st.root, e = n.best, W = 940, h = '';
      if (!st.compact) n.feats.used.forEach(function (f) {
        var v = M.values(n.idx, f), dx = Math.min(80, (W - 60) / (v.length - 1)), x = function (j) { return 30 + j * dx; };
        h += '<div class="tv-mlabel"><b>' + F[f] + '</b>: values in Tree 1\u2019s ' + (st.forest.opt.bootstrap ? 'sample' : 'data') + ', and the threshold between each pair</div>';
        h += '<svg viewBox="0 0 ' + W + ' 84" class="tv-midsvg" aria-label="Values and midpoints on ' + F[f] + '">';
        v.forEach(function (val, j) {
          if (j + 1 < v.length) {
            var t = (val + v[j + 1]) / 2, on = f === e.f && t === e.t, xm = (x(j) + x(j + 1)) / 2;
            h += '<g' + cls('tv-mid' + (on ? ' ex' : ''), A('mid' + f + j, 0.4 + j * 0.05)) + '><path d="M' + x(j) + ' 32 L' + xm + ' 52 L' + x(j + 1) + ' 32"/>' +
              (on ? '<rect x="' + (xm - 28) + '" y="53" width="56" height="28"/>' : '') + '<text x="' + xm + '" y="74" text-anchor="middle">' + f2(t) + '</text></g>';
          }
          h += '<text x="' + x(j) + '" y="24" text-anchor="middle" class="tv-midv">' + f1(val) + '</text>';
        });
        h += '</svg>';
      });
      return h + '<div class="tv-note">Example on ' + F[e.f] + ': neighbours ' + f1(e.lo) + ' and ' + f1(e.hi) + ' \u2192 (' + f1(e.lo) + ' + ' + f1(e.hi) + ') / 2 = <b>' + f2(e.t) + '</b></div>' +
        '<div class="tv-cap">Short marks on the axes: the values in Tree 1\u2019s ' + (st.forest.opt.bootstrap ? 'sample. Faded points are not in it, so they give no thresholds.' : 'data.') + '</div>';
    }
    function sampleRows() {
      var order = []; for (var i = 0; i < M.N; i++) order.push(i);
      var h = '<div class="tv-samples">';
      st.forest.trees.slice(0, 3).forEach(function (t, k) {
        var oob = t.mult.filter(function (m) { return !m; }).length, rep = t.mult.filter(function (m) { return m > 1; }).length;
        h += '<div class="tv-srow"' + A('srow' + k + st.alg, 0.15 + k * 0.25) + '><span class="tv-slab">Tree ' + (k + 1) + '</span><span class="tv-cells">';
        order.forEach(function (i) { var m = t.mult[i]; h += '<span class="tv-cell c' + D[i][2] + (m ? '' : ' z') + '">' + (m || '') + '</span>'; });
        h += '</span><span class="tv-sinfo">' + (st.forest.opt.bootstrap ? rep + ' repeated, ' + oob + ' left out' : 'all 16, once each') + '</span></div>';
      });
      if (st.forest.trees.length > 3) h += '<div class="tv-more">and ' + (st.forest.trees.length - 3) + ' more trees</div>';
      return h + '<div class="tv-cap">Each box is one training point (' + SHAPE0 + ' first, then ' + SHAPE1 + '); each row is one tree.' + (st.forest.opt.bootstrap ? ' Empty = left out, 1 = drawn once, 2 or more = repeated. The plot shows Tree 1: left-out points are faded.' : '') + '</div></div>';
    }
    function featureChips() {
      var n = st.root, used = n.feats.used;
      var h = '<div class="tv-chips">';
      [0, 1].forEach(function (f) {
        var on = used.indexOf(f) >= 0;
        h += '<span class="tv-chip' + (on ? ' on' : '') + '"' + A('chip' + f + on, 0.2 + f * 0.2) + '>' + F[f] + (on ? ' \u2713 selected' : ' not selected') + '</span>';
      });
      return h + '</div>';
    }
    function giniStrip() { // Random Forest: every candidate's weighted Gini, one panel per selected feature
      var n = st.root, used = n.feats.used, W = st.compact ? 400 : 560, H = 150, h = '<div class="tv-strips">';
      var ymax = 0.5;
      used.forEach(function (f) {
        var cs = n.cands.filter(function (c) { return c.f === f; });
        var px = function (t) { return 44 + t / 10 * (W - 60); }, py = function (g) { return 16 + (1 - g / ymax) * (H - 50); };
        var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="tv-strip" aria-label="Weighted Gini for thresholds on ' + F[f] + '">';
        s += '<line x1="44" y1="' + py(0) + '" x2="' + (W - 16) + '" y2="' + py(0) + '" class="tv-sgrid"/><line x1="44" y1="' + py(0.5) + '" x2="' + (W - 16) + '" y2="' + py(0.5) + '" class="tv-sgrid"/>';
        s += '<text x="38" y="' + (py(0) + 6) + '" text-anchor="end" class="tv-stick">0</text><text x="38" y="' + (py(0.5) + 6) + '" text-anchor="end" class="tv-stick">0.5</text>';
        s += '<text x="' + (W - 16) + '" y="' + (H - 6) + '" text-anchor="end" class="tv-stick">threshold on ' + F[f] + '</text>';
        var path = '';
        cs.forEach(function (c, j) { path += (j ? 'L' : 'M') + px(c.t).toFixed(1) + ' ' + py(c.wg).toFixed(1); });
        s += '<path d="' + path + '" class="tv-spath"' + A('spath' + f, 0.1) + '/>';
        cs.forEach(function (c, j) {
          var isBest = st.i >= st.steps.indexOf('best') && c === n.best;
          s += '<circle cx="' + px(c.t).toFixed(1) + '" cy="' + py(c.wg).toFixed(1) + '" r="' + (isBest ? 9 : 5) + '"' + cls(isBest ? 'tv-sbest' : 'tv-sdot', A('sd' + f + j + isBest, 0.1 + j * 0.03)) + '/>';
        });
        if (st.i >= st.steps.indexOf('best') && n.best.f === f) s += '<text x="' + px(n.best.t) + '" y="' + (py(n.best.wg) + 30) + '" text-anchor="middle" class="tv-sbest-t">' + f3(n.best.wg) + '</text>';
        h += s + '</svg>';
      });
      return h + '<div class="tv-cap">Weighted Gini of each candidate (lower is better)</div></div>';
    }
    function candTable(showBest) {
      var n = st.root;
      var h = '<table class="tv-table"><thead><tr><th>Candidate</th><th>Left</th><th>Right</th><th>Weighted Gini</th></tr></thead><tbody>';
      n.cands.forEach(function (c, j) {
        var b = showBest && c === n.best;
        h += '<tr class="' + (b ? 'best' : '') + '"' + A('tr' + j + b, 0.15 + j * 0.2) + '><td><span>' + rule(c) + '</span></td><td>' + cnt(c.cl) + '</td><td>' + cnt(c.cr) + '</td><td class="num"><span>' + f3(c.wg) + (b && !st.compact ? ' \u2190 best' : '') + '</span></td></tr>';
      });
      return h + '</tbody></table>';
    }
    function giniOf(c, n) {
      var t = n[0] + n[1];
      return '1 \u2212 (' + n[0] + '/' + t + ')\u00b2 \u2212 (' + n[1] + '/' + t + ')\u00b2 = ' + f3(M.gini(n));
    }
    function bestWork() {
      var n = st.root, b = n.best, N = b.nL + b.nR;
      return '<div class="tv-work"' + A('work' + b.t, 0.2) + '>' +
        '<div><b>Left</b> (' + rule(b) + '): ' + cnt(b.cl) + ' \u2192 <span class="tv-m">' + giniOf(b, b.cl) + '</span></div>' +
        '<div><b>Right</b>: ' + cnt(b.cr) + ' \u2192 <span class="tv-m">' + giniOf(b, b.cr) + '</span></div>' +
        '<div class="tv-sum"><b>Weighted</b>: <span class="tv-m">' + b.nL + '/' + N + ' \u00d7 ' + f3(b.gl) + ' + ' + b.nR + '/' + N + ' \u00d7 ' + f3(b.gr) + ' = <b>' + f3(b.wg) + '</b></span></div>' +
        '<div class="tv-cap">Before the split: ' + cnt(n.c) + ' \u2192 Gini ' + f3(n.gini) + (st.forest.opt.bootstrap ? '. We count draws in Tree 1\u2019s sample, not dots: a \u00d72 point counts twice, a faded point counts 0.' : '') + '</div></div>';
    }
    function treeDiagram(tree, keyPrefix, delayOf) {
      var leaves = [], nodes = tree.nodes, pos = {};
      (function walk(n) { if (n.leaf) { leaves.push(n); return; } walk(n.left); walk(n.right); })(tree.root);
      var depth = Math.max.apply(null, nodes.map(function (n) { return n.depth; }));
      var W = st.compact ? 400 : 560, H = Math.min(st.compact ? 220 : 270, 40 + depth * 56), dx = (W - 40) / Math.max(1, leaves.length);
      var dy = depth ? (H - 40) / depth : 0;
      leaves.forEach(function (l, k) { pos[l.id] = [20 + dx * (k + 0.5), 20 + l.depth * dy]; });
      (function place(n) { if (n.leaf) return pos[n.id]; var a = place(n.left), b = place(n.right); pos[n.id] = [(a[0] + b[0]) / 2, 20 + n.depth * dy]; return pos[n.id]; })(tree.root);
      var full = leaves.length <= (st.compact ? 4 : 6);
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="tv-treesvg" aria-label="Tree diagram">';
      nodes.forEach(function (n) {
        if (n.parent < 0) return;
        var p = pos[n.parent], q = pos[n.id];
        s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '"' + cls('tv-edge', A(keyPrefix + 'e' + n.id, delayOf(n))) + '/>';
      });
      nodes.forEach(function (n) {
        var q = pos[n.id], a = A(keyPrefix + 'n' + n.id, delayOf(n));
        if (n.leaf) {
          s += n.cls ? '<path d="M' + q[0] + ' ' + (q[1] - 11) + ' l10 18 h-20 z"' + cls('tv-c1', a) + '/>' : '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="9"' + cls('tv-c0', a) + '/>';
        } else if (full || n.depth <= 1) {
          var label = rule(n.best), w = label.length * 9.6 + 16;
          s += '<g' + a + '><rect x="' + (q[0] - w / 2) + '" y="' + (q[1] - 15) + '" width="' + w + '" height="30" class="tv-nodebox"/><text x="' + q[0] + '" y="' + (q[1] + 6) + '" text-anchor="middle" class="tv-nodet">' + label + '</text></g>';
        } else {
          s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="6"' + cls('tv-inner', a) + '/>';
        }
      });
      return s + '</svg>';
    }
    function treeStats(t) {
      var leaves = t.nodes.filter(function (n) { return n.leaf; }), depth = Math.max.apply(null, t.nodes.map(function (n) { return n.depth; }));
      var pure = leaves.every(function (l) { return !l.c[0] || !l.c[1]; });
      return { nodes: t.nodes.length, leaves: leaves.length, depth: depth, pure: pure };
    }
    function minis(withStar) {
      var trees = st.forest.trees, k = trees.length, cols = k <= 3 ? k : (k <= 4 ? 2 : 3), W = 720;
      var h = '<div class="tv-minis" style="grid-template-columns:repeat(' + cols + ',1fr)">';
      trees.forEach(function (t, j) {
        var leaf = withStar ? st.pred.leaves[j] : null;
        h += '<div class="tv-mini"' + A('mini' + j, 0.15 + j * 0.15) + '><svg viewBox="40 40 640 640" aria-label="Tree ' + (j + 1) + '">' + leafRects(t, 'm' + j, null) +
          t.nodes.filter(function (n) { return !n.leaf; }).map(function (n) { return cutLine(n, 'tv-mcut', ''); }).join('') +
          pointsSVG(t.mult, { r: 15 }) + (withStar ? starSVG(30) : '') + '</svg><span class="tv-mlab">Tree ' + (j + 1) +
          (leaf ? ': <b class="' + (leaf.cls ? 't1' : 't0') + '">class ' + leaf.cls + '</b>' : '') + '</span></div>';
      });
      return h + '</div>';
    }

    /* ----- texts ----- */
    function text(name) {
      var f = st.forest, o = f.opt, n = st.root, t0 = st.tree, ts = treeStats(t0), et = st.alg === 'et';
      var oob = t0.mult.filter(function (m) { return !m; }).length, rep = t0.mult.filter(function (m) { return m > 1; }).length;
      var used = n.feats ? n.feats.used : [];
      switch (name) {
        case 'data': return 'Sixteen points with two features, ' + F[0] + ' and ' + F[1] + '. Circles are class 0, triangles class 1, eight of each. ' + (st.compact ? '' : 'The goal: grow trees whose questions separate the two classes.');
        case 'sample':
          if (o.bootstrap) return 'Tree 1 draws 16 points <b>with replacement</b>: ' + rep + ' points are drawn more than once (\u00d72, \u00d73) and ' + oob + ' are not drawn at all (faded). Every tree gets its own sample.' +
            (et ? ' Bootstrap is switched on in this setting; scikit-learn\u2019s default for Extra Trees is off.' : ' scikit-learn default for Random Forest: bootstrap=True (configurable).');
          return 'Every tree is grown on <b>all 16 points</b>, each once: no bootstrap sample.' + (et ? ' This is scikit-learn\u2019s default for Extra Trees (bootstrap=False), and it can be changed.' : ' Bootstrap is switched off in this setting; scikit-learn\u2019s default for Random Forest is on.');
        case 'features':
          if (o.maxFeatures >= 2) return 'At each node the tree draws a random subset of features to consider. Here max_features = 2, so the subset is both ' + F[0] + ' and ' + F[1] + '. With max_features = 1 (scikit-learn\u2019s \u201csqrt\u201d for two features) it would draw one at random, at every node.';
          return 'max_features = 1: this node draws one feature at random and may only cut along it. The draw gave <b>' + F[used[0]] + '</b>. Every node draws again. This is the <b>random feature</b> choice; it is separate from the threshold.';
        case 'candidates':
          if (!et) {
            var per = used.map(function (f2_) { return n.cands.filter(function (c) { return c.f === f2_; }).length + ' on ' + F[f2_]; }).join(' and ');
            return 'Sort the values that Tree 1\u2019s ' + (o.bootstrap ? 'sample' : 'data') + ' contains. Between every two neighbours, put one threshold at the <b>midpoint</b>: ' + per + ', so ' + n.cands.length + ' candidates. Nothing is random here, and none is chosen yet: ' + (st.compact ? 'scoring comes next.' : 'the next two steps score all ' + n.cands.length + ' and keep the lowest.');
          }
          var dr = n.cands.map(function (c) { return F[c.f] + ': between ' + f1(c.lo) + ' and ' + f1(c.hi) + ', drew <b>' + f2(c.t) + '</b>'; }).join('; ');
          return 'For each selected feature, Extra Trees draws ' + (o.k === 1 ? '<b>one threshold</b>' : '<b>' + o.k + ' thresholds</b>') + ' uniformly at random between the node\u2019s smallest and largest value. ' + dr + '.' +
            (o.k > 1 ? ' (Educational setting: scikit-learn draws one per feature.)' : '') + (st.compact ? ' Only these ' + n.cands.length + ' are tested; a full search of this node would test ' + st.rfCount + '.' : '');
        case 'lines': return 'Drawn through the data, the ' + n.cands.length + ' random thresholds are the only candidates at this node. A full search, as Random Forest does, would test ' + st.rfCount + ' thresholds in this node.';
        case 'gini': return et ? 'Each random candidate splits the node in two. Extra Trees scores them with the same weighted Gini as Random Forest: lower means purer children.'
                               : 'Each candidate splits the node in two and gets a weighted Gini score: lower means purer children. The chart shows all ' + n.cands.length + ' scores.';
        case 'best': return 'Best: <b>' + rule(n.best) + '</b>, weighted Gini ' + f3(n.best.wg) + ' (' + f3(n.gini) + ' before the split).' +
          (et ? ' Extra Trees does not accept a random cut blindly: the thresholds are random, the choice between them is not.' : ' This is the lowest score among the ' + n.cands.length + ' searched thresholds.');
        case 'grow': return 'The same procedure runs again in every child node: new random features, ' + (et ? 'new random thresholds' : 'a new threshold search') + ', keep the best. A node stops when it is pure. Tree 1: ' +
          ts.nodes + ' nodes, ' + ts.leaves + ' leaves, depth ' + ts.depth + '.' + (et && !st.compact ? ' Random cuts are usually less precise, so Extra Trees often needs more splits.' : '');
        case 'forest': return f.trees.length + (f.trees.length === 1 ? ' tree' : ' trees') + ', each from ' + (o.bootstrap ? 'its own bootstrap sample' : 'the same full data') + ' with its own random ' + (et ? 'features and thresholds' : 'features') + '. They disagree in places. The main plot shades their averaged prediction.';
        case 'predict':
          var votes = st.pred.leaves.map(function (l) { return l.cls; }), ones = votes.filter(function (v) { return v; }).length;
          return 'New point \u2605 at (' + f1(st.star[0]) + ', ' + f1(st.star[1]) + '). ' + ones + ' of ' + votes.length + ' trees say class 1. scikit-learn averages the trees\u2019 class probabilities: p(class 1) = ' + f2(st.pred.p1) +
            ' \u2192 <b>class ' + st.pred.cls + '</b>.';
      }
      return '';
    }

    /* ----- render one step ----- */
    function render() {
      var name = st.steps[st.i], n = st.root, t0 = st.tree, et = st.alg === 'et';
      st.keys = {};
      var at = function (s) { return st.steps.indexOf(s) >= 0 && st.i >= st.steps.indexOf(s); };
      var g = '';
      var mult = at('sample') ? t0.mult : null;
      // background regions
      if (at('forest')) g += '<g' + A('prob' + st.forest.trees.length, 0) + '>' + probMap(st.forest) + '</g>';
      else if (name === 'grow') g += leafRects(t0, 'g', growDelay);
      g += axes(at('features') && !at('grow') ? n.feats.used : null);
      // node box (root) highlight
      if (at('features') && !at('grow')) g += '<rect x="' + sx(0) + '" y="' + sy(10) + '" width="' + 10 * S + '" height="' + 10 * S + '"' + cls('tv-node', A('nodebox', 0)) + '/>';
      // candidates
      if (at('candidates') && !at('grow')) {
        var showLines = !et || at('lines') || st.compact;
        if (et) g += rulers(n);
        if (showLines) {
          var bestOn = at('best');
          n.cands.forEach(function (c, j) {
            if (bestOn && c === n.best) return;
            g += candLine(n, c, 'tv-cand' + (bestOn ? ' dim' : ''), A('cand' + j, et ? 0.3 + j * 0.25 : 0.05 + j * 0.035));
            if (et && !bestOn) g += candLabel(c, A('cl' + j, 0.5 + j * 0.25));
          });
          if (bestOn) { g += cutLine(n, 'tv-cut', A('bestcut', 0.1, 'tv-draw')); g += candLabel(n.best, A('bestlab', 0.4), ' best'); }
        }
      }
      if (name === 'grow') t0.nodes.forEach(function (nd) { if (!nd.leaf) g += cutLine(nd, 'tv-cut', A('gc' + nd.id, growDelay(nd), 'tv-draw')); });
      if (at('forest')) st.forest.trees.slice(0, 1).forEach(function () {});
      if (!et && at('candidates') && !at('grow')) g += valueMarks(n, name === 'candidates');
      g += plotOwner(at);
      g += pointsSVG(at('forest') ? null : mult, { badges: !at('forest') });
      if (name === 'predict') g += '<g' + A('star', 0.1, 'tv-pop') + '>' + starSVG(26) + '</g>';
      svg.innerHTML = g;

      // side panel
      side.querySelector('.tv-stepline').innerHTML = '<span class="tv-alg">' + NAME[st.alg] + '</span>' + (at('sample') && !at('forest') && name !== 'sample' ? ' \u00b7 <b class="tv-tree1">Tree 1' + (name === 'grow' ? '' : ', first node') + '</b>' : '') + ' \u00b7 Step ' + (st.i + 1) + ' of ' + st.steps.length;
      side.querySelector('.tv-title').textContent = TITLES[st.alg][name === 'candidates' && et && st.compact ? 'candidates' : name];
      side.querySelector('.tv-text').innerHTML = text(name);
      var d = '';
      if (name === 'data') d = '<div class="tv-legend">' + SHAPE0 + ' class 0 (8) &nbsp; ' + SHAPE1 + ' class 1 (8) &nbsp; Gini of all 16 points: 0.500</div>';
      if (name === 'sample') d = sampleRows();
      if (name === 'features') d = featureChips();
      if (name === 'candidates' && !et) d = midpointWork();
      if (name === 'candidates' && et && !st.compact) d = '<div class="tv-note">t = min + u \u00d7 (max \u2212 min), with u drawn uniformly from 0 to 1. ' + n.cands.map(function (c) { return F[c.f] + ': ' + f1(c.lo) + ' + ' + f2(c.u) + ' \u00d7 ' + f1(c.hi - c.lo) + ' = ' + f2(c.t); }).join('; ') + '.</div>';
      if (name === 'lines' || (name === 'candidates' && et && st.compact)) d = '<div class="tv-note">Candidates: ' + n.cands.map(rule).join(', ') + '</div>';
      if (name === 'gini') d = et ? candTable(false) : giniStrip();
      if (name === 'best') d = (et ? candTable(true) : giniStrip()) + (st.compact ? '' : bestWork());
      if (name === 'grow') d = treeDiagram(t0, 'td', growDelay) + '<div class="tv-cap">Tree 1. Boxes are questions; ' + SHAPE0 + ' and ' + SHAPE1 + ' are leaves (predicted class).</div>';
      if (name === 'forest') d = minis(false);
      if (name === 'predict') d = minis(true) + '<div class="tv-vote">Average p(class 1) = (' + st.pred.leaves.map(function (l) { return f2(l.p1); }).join(' + ') + ') / ' + st.pred.leaves.length + ' = <b>' + f2(st.pred.p1) + '</b> \u2192 class ' + st.pred.cls + '</div>';
      side.querySelector('.tv-detail').innerHTML = d;
      st.prevKeys = st.keys;
      el.setAttribute('data-phase', name);
    }
    function growDelay(nd) { return STATIC ? 0 : 0.15 + nd.id * 0.38; }

    compute();
    var api = {
      get steps() { return st.steps.slice(); },
      get step() { return st.i; },
      get alg() { return st.alg; },
      title: function (i) { return TITLES[st.alg][st.steps[i]]; },
      duration: function (i) { var s = st.steps[i]; return s === 'grow' ? 1.6 + st.tree.nodes.length * 0.38 : (s === 'candidates' && st.alg === 'rf' ? 8 : 4); },
      go: function (i) { st.i = Math.max(0, Math.min(st.steps.length - 1, i | 0)); render(); },
      phase: function () { return st.steps[st.i]; },
      goPhase: function (name) { var k = st.steps.indexOf(name); api.go(k < 0 ? st.i : k); },
      set: function (opt) { Object.assign(st.opt, opt); var ph = st.steps[st.i]; st.prevKeys = {}; compute(); var k = st.steps.indexOf(ph); st.i = k < 0 ? Math.min(st.i, st.steps.length - 1) : k; render(); },
      replay: function () { st.prevKeys = {}; render(); }
    };
    render();
    return api;
  }
  window.TreeViz = { create: create, stepsFor: stepsFor, TITLES: TITLES };
})();

/* Teaching model of Random Forest and Extra Trees on a 16-point dataset.
   Conceptual re-implementation for the slides, not scikit-learn's code. It follows the
   documented rules: random feature subset per node; Random Forest tries the midpoints
   between neighbouring values; Extra Trees draws thresholds uniformly between the node's
   min and max of each selected feature and keeps the lowest weighted Gini; bootstrap
   sampling is a setting (scikit-learn defaults: RF on, ET off). The forest averages the
   trees' class-1 probabilities, as scikit-learn does.
   Exposed as window.ETML; also usable from Node for the verification script. */
(function (root) {
  'use strict';
  // x1, x2, class. Class 0 = circle (blue), class 1 = triangle (orange). Same data in the notebook, section T.
  var DATA = [
    [1.0, 7.5, 0], [2.0, 5.5, 0], [2.5, 8.5, 0], [3.5, 6.5, 0],
    [1.5, 3.0, 0], [4.5, 2.0, 0], [6.5, 8.0, 0], [5.0, 6.0, 0],
    [5.5, 4.5, 1], [6.5, 2.5, 1], [7.5, 5.5, 1], [8.5, 3.5, 1],
    [8.0, 7.0, 1], [3.0, 1.0, 1], [7.0, 0.5, 1], [4.0, 4.0, 1]
  ];
  var N = DATA.length;
  var FEAT = ['x\u2081', 'x\u2082'];

  // Small seeded generator (mulberry32) so every demonstration is reproducible.
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function counts(idx) { var c = [0, 0]; idx.forEach(function (i) { c[DATA[i][2]]++; }); return c; }
  function gini(c) { var n = c[0] + c[1]; if (!n) return 0; var a = c[0] / n, b = c[1] / n; return 1 - a * a - b * b; }
  function split(idx, f, t) {
    var L = [], R = [];
    idx.forEach(function (i) { (DATA[i][f] <= t ? L : R).push(i); });
    return [L, R];
  }
  function evaluate(idx, f, t) {
    var s = split(idx, f, t), cl = counts(s[0]), cr = counts(s[1]), n = idx.length;
    var gl = gini(cl), gr = gini(cr);
    return { f: f, t: t, cl: cl, cr: cr, nL: s[0].length, nR: s[1].length, gl: gl, gr: gr,
             wg: s[0].length / n * gl + s[1].length / n * gr, L: s[0], R: s[1] };
  }
  function values(idx, f) {
    var v = []; idx.forEach(function (i) { if (v.indexOf(DATA[i][f]) < 0) v.push(DATA[i][f]); });
    return v.sort(function (a, b) { return a - b; });
  }
  // Random feature subset: visit features in random order, skip constant ones, stop after maxFeatures usable ones.
  function pickFeatures(idx, maxFeatures, rnd) {
    var order = rnd() < 0.5 ? [0, 1] : [1, 0], used = [], skipped = [];
    for (var k = 0; k < order.length && used.length < maxFeatures; k++) {
      if (values(idx, order[k]).length > 1) used.push(order[k]); else skipped.push(order[k]);
    }
    return { used: used.sort(), skipped: skipped, order: order };
  }
  function candidates(alg, idx, feats, opt, rnd) {
    var out = [];
    feats.forEach(function (f) {
      var v = values(idx, f);
      if (alg === 'rf') {
        for (var k = 0; k + 1 < v.length; k++) { var c = evaluate(idx, f, (v[k] + v[k + 1]) / 2); c.lo = v[k]; c.hi = v[k + 1]; out.push(c); }
      } else {
        var lo = v[0], hi = v[v.length - 1];
        for (var j = 0; j < opt.k; j++) {
          var u = rnd(), t = lo + u * (hi - lo);
          var e = evaluate(idx, f, t); e.u = u; e.lo = lo; e.hi = hi; out.push(e);
        }
      }
    });
    return out;
  }
  function bestOf(cands) {
    var b = null;
    cands.forEach(function (c) { if (!b || c.wg < b.wg - 1e-12) b = c; });
    return b;
  }
  function majority(c) { return c[1] > c[0] ? 1 : 0; } // ties -> class 0, like argmax

  function growTree(alg, sample, opt, rnd) {
    var nodes = [];
    function rec(idx, depth, box, parent, side) {
      var c = counts(idx);
      var node = { id: nodes.length, depth: depth, idx: idx, c: c, gini: gini(c), box: box, parent: parent, side: side };
      nodes.push(node);
      if (c[0] === 0 || c[1] === 0 || depth >= opt.maxDepth || idx.length < 2) return leaf(node);
      var pf = pickFeatures(idx, opt.maxFeatures, rnd);
      if (!pf.used.length) return leaf(node);
      node.feats = pf;
      node.cands = candidates(alg, idx, pf.used, opt, rnd);
      node.best = bestOf(node.cands);
      var b = node.best, lb = box.slice(), rb = box.slice();
      if (b.f === 0) { lb[1] = b.t; rb[0] = b.t; } else { lb[3] = b.t; rb[2] = b.t; }
      node.left = rec(b.L, depth + 1, lb, node.id, 'L');
      node.right = rec(b.R, depth + 1, rb, node.id, 'R');
      return node;
    }
    function leaf(node) { node.leaf = true; node.cls = majority(node.c); node.p1 = node.c[1] / (node.c[0] + node.c[1]); return node; }
    var rootNode = rec(sample, 0, [0, 10, 0, 10], -1, '');
    return { root: rootNode, nodes: nodes, sample: sample };
  }
  function predictTree(tree, x) {
    var n = tree.root;
    while (!n.leaf) n = x[n.best.f] <= n.best.t ? n.left : n.right;
    return n;
  }
  function bootstrap(rnd) { var s = []; for (var i = 0; i < N; i++) s.push(Math.floor(rnd() * N)); return s; }
  function multiplicity(sample) { var m = []; for (var i = 0; i < N; i++) m.push(0); sample.forEach(function (i) { m[i]++; }); return m; }

  /* opt: {alg:'rf'|'et', nTrees, maxFeatures 1|2, k (ET draws per feature), bootstrap bool, maxDepth, seed} */
  function forest(opt) {
    var o = Object.assign({ nTrees: 3, maxFeatures: 2, k: 1, maxDepth: 99, seed: 1 }, opt);
    if (o.bootstrap === undefined) o.bootstrap = o.alg === 'rf';
    var rnd = rng(o.seed * 7919 + (o.alg === 'rf' ? 11 : 23));
    var trees = [];
    for (var t = 0; t < o.nTrees; t++) {
      var all = []; for (var i = 0; i < N; i++) all.push(i);
      var sample = o.bootstrap ? bootstrap(rnd) : all;
      var tree = growTree(o.alg, sample.slice().sort(function (a, b) { return a - b; }), o, rnd);
      tree.mult = multiplicity(sample);
      trees.push(tree);
    }
    return { opt: o, trees: trees };
  }
  function predictForest(f, x) {
    var leaves = f.trees.map(function (t) { return predictTree(t, x); });
    var p1 = leaves.reduce(function (s, l) { return s + l.p1; }, 0) / leaves.length;
    return { leaves: leaves, p1: p1, cls: p1 > 0.5 ? 1 : 0 };
  }

  var api = { DATA: DATA, N: N, FEAT: FEAT, rng: rng, counts: counts, gini: gini, evaluate: evaluate, values: values,
              growTree: growTree, forest: forest, predictTree: predictTree, predictForest: predictForest, multiplicity: multiplicity };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ETML = api;
})(typeof window !== 'undefined' ? window : this);

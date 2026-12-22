#!/usr/bin/env node
/* Exports every candidate split the demonstrations evaluate (all nodes, all trees, both
   algorithms, several settings) so verify_demo_gini.py can recompute each Gini independently. */
'use strict';
const M = require('../scripts/10-ml.js');
const out = [];
for (const alg of ['rf', 'et']) for (const seed of [8, 9, 10]) for (const maxFeatures of [1, 2]) for (const k of alg === 'et' ? [1, 3] : [1]) for (const bootstrap of [true, false]) {
  const f = M.forest({ alg, seed, nTrees: 3, maxFeatures, k, bootstrap });
  f.trees.forEach((t) => t.nodes.forEach((n) => (n.cands || []).forEach((c) => out.push({
    alg, seed, maxFeatures, k, bootstrap, idx: n.idx, f: c.f, t: c.t, cl: c.cl, cr: c.cr, wg: c.wg, isBest: c === n.best,
    nodeBest: n.best.wg }))));
}
process.stdout.write(JSON.stringify({ data: M.DATA, cands: out }));

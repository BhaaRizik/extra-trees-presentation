#!/usr/bin/env node
/* Static teaching figures for the explanation slides, computed with the same code and the
   same 16 points as the live demonstrations (source/scripts/10-ml.js).
   Writes each figure into the slides between <!--FIG:name--> and <!--/FIG--> markers.
   Run: node source/tools/make_teaching_figs.js   (idempotent) */
'use strict';
const fs = require('fs');
const path = require('path');
const M = require('../scripts/10-ml.js');
const D = M.DATA, F = M.FEAT;
const X0 = 64, Y0 = 656, S = 59.2;
const sx = (v) => +(X0 + v * S).toFixed(1), sy = (v) => +(Y0 - v * S).toFixed(1);
const f2 = (v) => (Math.round(v * 100) / 100).toFixed(2), f3 = (v) => (Math.round(v * 1000) / 1000).toFixed(3);
const st = (n) => (n ? ` data-step="${n}"` : '');

function axes(o = {}) {
  let h = `<rect x="${X0}" y="${sy(10)}" width="${10 * S}" height="${10 * S}" class="tv-frame"/>`;
  if (o.ticks !== false) for (let v = 0; v <= 10; v += 2) {
    h += `<text x="${sx(v)}" y="${Y0 + 30}" text-anchor="middle" class="tv-tick">${v}</text>`;
    h += `<text x="${X0 - 12}" y="${sy(v) + 7}" text-anchor="end" class="tv-tick">${v}</text>`;
  }
  h += `<text x="${sx(10) + 22}" y="${Y0 + 34}" text-anchor="start" class="tv-axis on">${F[0]}</text>`;
  h += `<text x="${X0 - 12}" y="${sy(10) - 28}" text-anchor="end" class="tv-axis on">${F[1]}</text>`;
  return h;
}
function point(p, r = 13, extra = '') {
  const x = sx(p[0]), y = sy(p[1]);
  return p[2] ? `<path d="M${x} ${(y - r * 1.2).toFixed(1)} L${(x + r * 1.05).toFixed(1)} ${(y + r * 0.72).toFixed(1)} L${(x - r * 1.05).toFixed(1)} ${(y + r * 0.72).toFixed(1)} Z" class="tv-c1${extra}"/>`
              : `<circle cx="${x}" cy="${y}" r="${r}" class="tv-c0${extra}"/>`;
}
function points(mult, r) { return D.map((p, i) => point(p, r, mult && mult[i] === 0 ? ' tv-oob' : '')).join(''); }
function rect(b, klass, step) { return `<rect x="${sx(b[0])}" y="${sy(b[3])}" width="${((b[1] - b[0]) * S).toFixed(1)}" height="${((b[3] - b[2]) * S).toFixed(1)}" class="${klass}"${st(step)}/>`; }
function cut(f, t, b, klass, step) {
  return f === 0 ? `<line x1="${sx(t)}" y1="${sy(b[2])}" x2="${sx(t)}" y2="${sy(b[3])}" class="${klass}"${st(step)}/>`
                 : `<line x1="${sx(b[0])}" y1="${sy(t)}" x2="${sx(b[1])}" y2="${sy(t)}" class="${klass}"${st(step)}/>`;
}
function star([x, y], r) {
  let p = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; p += (k ? 'L' : 'M') + (sx(x) + rr * Math.cos(a)).toFixed(1) + ' ' + (sy(y) + rr * Math.sin(a)).toFixed(1); }
  return `<path d="${p}Z" class="tv-star"/>`;
}
const svg = (w, body, label, vb = '0 0 720 720') => `<svg class="tvfig" viewBox="${vb}" width="${w}" height="${w}" role="img" aria-label="${label}">${body}</svg>`;
const mix = (p) => { const a = [207, 224, 246], b = [255, 221, 184]; return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * p)).join(',')})`; };
function probMap(f) {
  let h = ''; const G = 40, w = 10 / G;
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const p = M.predictForest(f, [(i + 0.5) * w, (j + 0.5) * w]).p1;
    h += `<rect x="${sx(i * w)}" y="${sy((j + 1) * w)}" width="${(w * S + 0.6).toFixed(1)}" height="${(w * S + 0.6).toFixed(1)}" fill="${mix(p)}"/>`;
  }
  return h;
}
function treePartition(tree, stepOf) {
  let h = '';
  tree.nodes.forEach((n) => { if (n.leaf) h += rect(n.box, 'tv-leaf' + n.cls, stepOf ? stepOf(n, true) : 0); });
  tree.nodes.forEach((n) => { if (!n.leaf) h += cut(n.best.f, n.best.t, n.box, 'tv-cut', stepOf ? stepOf(n) : 0); });
  return h;
}
function all() { return D.map((_, i) => i); }
const rule = (c) => `${F[c.f]} \u2264 ${f2(c.t)}`;

const figs = {};
const facts = {};

/* 1. classification: the 16 points */
figs['teach-scatter'] = svg(760, axes() + points() +
  `<g class="tv-ann"><text x="${sx(1.5) + 24}" y="${sy(3.0) + 8}">(1.5, 3.0) \u2192 class 0</text>` +
  `<line x1="${sx(8.0) - 6}" y1="${sy(7.0) - 18}" x2="${sx(8.0) - 30}" y2="${sy(9.0) + 8}"/><text x="${sx(8.0) - 34}" y="${sy(9.0)}" text-anchor="end">(8.0, 7.0) \u2192 class 1</text></g>`,
  'Sixteen training points: eight class 0 circles and eight class 1 triangles, on features x1 and x2');

/* 2. a single decision tree on all 16 points: exhaustive search, both features (CART-style) */
const cart = M.growTree('rf', all(), { maxFeatures: 2, k: 1, maxDepth: 99 }, M.rng(1));
facts.cart = cart.nodes.map((n) => (n.leaf ? `leaf d${n.depth} [${n.c}]` : `d${n.depth} ${rule(n.best)} wg=${f3(n.best.wg)} [${n.c}]`));
const depthStep = (n, leaf) => (leaf ? Math.min(3, n.depth) : Math.min(3, n.depth + 1));
figs['teach-cart'] = svg(720, treePartition(cart, depthStep) + axes() + points() +
  cart.nodes.filter((n) => !n.leaf && n.depth === 0).map((n) => `<text x="${sx(n.best.t) + 10}" y="${sy(10) + 30}" class="tv-clabel best" data-step="1">${rule(n.best)}</text>`).join(''),
  'A decision tree grown on the 16 points: each cut is one question; regions are coloured by the class the leaf predicts');
facts.cartRoot = cart.root.best;
(function diagram() {
  const leaves = []; (function walk(n) { if (n.leaf) { leaves.push(n); return; } walk(n.left); walk(n.right); })(cart.root);
  const depth = Math.max(...cart.nodes.map((n) => n.depth)), W = 820, H = 120 + depth * 120, dx = (W - 60) / leaves.length, dy = 120, pos = {};
  leaves.forEach((l, k) => { pos[l.id] = [30 + dx * (k + 0.5), 40 + l.depth * dy]; });
  (function place(n) { if (n.leaf) return pos[n.id]; const a = place(n.left), b = place(n.right); pos[n.id] = [(a[0] + b[0]) / 2, 40 + n.depth * dy]; return pos[n.id]; })(cart.root);
  let s = '';
  cart.nodes.forEach((n) => {
    if (n.parent < 0) return;
    const p = pos[n.parent], q = pos[n.id], par = cart.nodes[n.parent];
    s += `<g${st(depthStep(n, n.leaf))}><line x1="${p[0]}" y1="${p[1] + 22}" x2="${q[0]}" y2="${q[1] - 22}" class="tv-edge"/>` +
      `<text x="${(p[0] + q[0]) / 2 + (n.side === 'L' ? -14 : 14)}" y="${(p[1] + q[1]) / 2 + 6}" text-anchor="${n.side === 'L' ? 'end' : 'start'}" class="tv-yesno">${n.side === 'L' ? 'yes' : 'no'}</text></g>`;
  });
  cart.nodes.forEach((n) => {
    const q = pos[n.id], step = n.leaf ? depthStep(n, true) : depthStep(n);
    if (n.leaf) s += `<g${st(step)}>${n.cls ? `<path d="M${q[0]} ${q[1] - 20} l19 32 h-38 z" class="tv-c1"/>` : `<circle cx="${q[0]}" cy="${q[1]}" r="17" class="tv-c0"/>`}<text x="${q[0]}" y="${q[1] + 46}" text-anchor="middle" class="tv-leaft">${n.c[0]}\u25CF ${n.c[1]}\u25B2</text></g>`;
    else { const label = rule(n.best), w = label.length * 13 + 28; s += `<g${st(step)}><rect x="${q[0] - w / 2}" y="${q[1] - 22}" width="${w}" height="44" class="tv-nodebox"/><text x="${q[0]}" y="${q[1] + 8}" text-anchor="middle" class="tv-nodet big">${label}</text></g>`; }
  });
  figs['teach-cart-diagram'] = `<svg class="tvfig" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="The same tree as a diagram of yes/no questions">${s}</svg>`;
})();

/* 3. stump (depth 1): too simple */
const stump = M.growTree('rf', all(), { maxFeatures: 2, k: 1, maxDepth: 1 }, M.rng(1));
const wrong = D.map((p, i) => i).filter((i) => M.predictTree(stump, D[i]).cls !== D[i][2]);
facts.stump = { rule: rule(stump.root.best), wrong: wrong.length, leaves: stump.nodes.filter((n) => n.leaf).map((n) => n.c) };
figs['teach-stump'] = svg(660, treePartition(stump) + axes() + points() +
  wrong.map((i) => `<circle cx="${sx(D[i][0])}" cy="${sy(D[i][1]) - (D[i][2] ? 2 : 0)}" r="27" class="tv-miss" data-step="1"/>`).join('') +
  `<text x="${sx(stump.root.best.t) + 10}" y="${sy(10) + 30}" class="tv-clabel best">${rule(stump.root.best)}</text>`,
  'A tree with one question: three training points end up on the wrong side');

/* 4. weighted Gini: two candidate splits at the root */
function splitFig(f, t, w) {
  const c = M.evaluate(all(), f, t), b = [0, 10, 0, 10], lb = b.slice(), rb = b.slice();
  if (f === 0) { lb[1] = t; rb[0] = t; } else { lb[3] = t; rb[2] = t; }
  const lab = (bb, txt) => { const cx = (bb[0] + bb[1]) / 2, cy = (bb[2] + bb[3]) / 2; return `<text x="${sx(cx)}" y="${sy(cy) + 10}" text-anchor="middle" class="tv-sidelab">${txt}</text>`; };
  const body = rect(lb, 'tv-sideL') + rect(rb, 'tv-sideR') + cut(f, t, b, 'tv-cut') + axes() + points() +
    `<text x="${f === 0 ? sx(t) + 10 : sx(10) - 10}" y="${f === 0 ? sy(10) + 30 : sy(t) - 12}" text-anchor="${f === 0 ? 'start' : 'end'}" class="tv-clabel best">${rule(c)}</text>`;
  return { svg: svg(w, body, `Split ${rule(c)}: left ${c.cl[0]} circles and ${c.cl[1]} triangles, right ${c.cr[0]} circles and ${c.cr[1]} triangles`), c };
}
const sA = splitFig(0, 5.25, 560), sB = splitFig(1, 5.75, 560);
figs['teach-split-a'] = sA.svg; figs['teach-split-b'] = sB.svg;
facts.splitA = sA.c; facts.splitB = sB.c;

/* 5. three trees from three bootstrap samples, and their average (seed 8, same as the demo) */
const rf = M.forest({ alg: 'rf', seed: 8, nTrees: 3, maxFeatures: 2, bootstrap: true });
rf.trees.forEach((t, j) => {
  figs['teach-boot-' + (j + 1)] = svg(440, treePartition(t) + axes({ ticks: false }) + points(t.mult, 15) +
    t.mult.map((m, i) => (m > 1 ? `<g><rect x="${sx(D[i][0]) + 10}" y="${sy(D[i][1]) - 38}" width="46" height="30" class="tv-badge"/><text x="${sx(D[i][0]) + 33}" y="${sy(D[i][1]) - 15}" text-anchor="middle" class="tv-badge-t">\u00d7${m}</text></g>` : '')).join(''),
    `Tree ${j + 1}, grown on its own bootstrap sample`);
});
const star5 = [5, 5], pr = M.predictForest(rf, star5);
facts.boot = rf.trees.map((t) => ({ nodes: t.nodes.length, oob: t.mult.filter((m) => !m).length, rep: t.mult.filter((m) => m > 1).length }));
facts.vote = { votes: pr.leaves.map((l) => l.cls), p1: pr.p1 };
figs['teach-boot-avg'] = svg(560, probMap(rf) + axes() + points() + `<g data-step="2">${star(star5, 28)}</g>`, 'The average of the three trees; the star is a new point');
figs['teach-boot-star'] = rf.trees.map((t, j) => `<g data-step="2">${star(star5, 34)}</g>`); // placed per tree below
rf.trees.forEach((t, j) => { figs['teach-boot-' + (j + 1) + 's'] = figs['teach-boot-' + (j + 1)].replace('</svg>', `<g data-step="2">${star(star5, 34)}</g></svg>`); });

/* 6. root candidates: Random Forest's full search vs Extra Trees' random draws (full data, both features) */
const rfRoot = M.growTree('rf', all(), { maxFeatures: 2, k: 1, maxDepth: 1 }, M.rng(1)).root;
const etF = M.forest({ alg: 'et', seed: 8, nTrees: 1, maxFeatures: 2, k: 1, bootstrap: false });
const etRoot = etF.trees[0].root;
function candFig(root, alg) {
  const b = root.box;
  const lines = root.cands.filter((c) => c !== root.best).map((c) => cut(c.f, c.t, b, alg === 'rf' ? 'tv-cand rfc' : 'tv-cand etc')).join('');
  return svg(600, axes() + `<g class="tv-${alg}">${lines}</g>` + cut(root.best.f, root.best.t, b, 'tv-cut') + points() +
    `<text x="${root.best.f === 0 ? sx(root.best.t) + 10 : sx(10) - 10}" y="${root.best.f === 0 ? sy(10) + 30 : sy(root.best.t) - 12}" text-anchor="${root.best.f === 0 ? 'start' : 'end'}" class="tv-clabel best">${rule(root.best)}</text>`,
    alg === 'rf' ? `Random Forest tests ${root.cands.length} thresholds at the root` : `Extra Trees tests ${root.cands.length} random thresholds at the root`);
}
figs['teach-root-rf'] = candFig(rfRoot, 'rf'); figs['teach-root-et'] = candFig(etRoot, 'et');
facts.rootRF = { n: rfRoot.cands.length, best: rule(rfRoot.best), wg: f3(rfRoot.best.wg) };
facts.rootET = { cands: etRoot.cands.map((c) => rule(c) + ' ' + f3(c.wg)), best: rule(etRoot.best) };

/* ---------- inject ---------- */
const dir = path.join(__dirname, '..', 'slides');
let used = new Set();
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.html'))) {
  const p = path.join(dir, file);
  const src = fs.readFileSync(p, 'utf8');
  const out = src.replace(/<!--FRAG:([\w.-]+)( steps=[\d>,]+)?-->[\s\S]*?<!--\/FRAG-->/g, (m, name, steps) => {
    const fp = path.join(__dirname, 'fragments', name);
    if (!fs.existsSync(fp)) throw new Error(`Unknown fragment ${name} in ${file}`);
    used.add(name);
    let body = fs.readFileSync(fp, 'utf8').trim().replace(/href="assets\//g, 'href="../assets/');
    // optional build renumbering, e.g. steps=1>0,2>1 (0 removes the build)
    const map = {}; (steps || '').replace(' steps=', '').split(',').filter(Boolean).forEach((p) => { const [a, b] = p.split('>'); map[a] = b; });
    body = body.replace(/ data-step="(\d+)"/g, (mm, k) => (k in map ? (map[k] === '0' ? '' : ` data-step="${map[k]}"`) : mm));
    return `<!--FRAG:${name}${steps || ''}-->${body}<!--/FRAG-->`;
  }).replace(/<!--FIG:([\w-]+)-->[\s\S]*?<!--\/FIG-->/g, (m, name) => {
    if (!figs[name]) throw new Error(`Unknown figure ${name} in ${file}`);
    used.add(name);
    return `<!--FIG:${name}-->${figs[name]}<!--/FIG-->`;
  });
  if (out !== src) fs.writeFileSync(p, out);
}
fs.writeFileSync(path.join(__dirname, 'teaching_facts.json'), JSON.stringify(facts, (k, v) => (k === 'L' || k === 'R' ? undefined : v), 1));
console.log('figures injected:', [...used].join(', ') || '(none)');
if (process.argv.includes('--facts')) console.log(JSON.stringify(facts, (k, v) => (k === 'L' || k === 'R' ? undefined : v), 1));

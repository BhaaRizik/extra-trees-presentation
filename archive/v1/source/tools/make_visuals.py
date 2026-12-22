#!/usr/bin/env python3
"""Generate every data visual and diagram for slides 1-16.

Reads notebook/results/summary.json and surfaces.npz, reads colour tokens from
source/styles/theme.css (only for the two raster probability maps), and writes
  source/tools/fragments/*.svg|*.html, source/assets/slide10-*.webp, source/tools/VISUALS.md
Run: python source/tools/make_visuals.py      (needs numpy, matplotlib, pillow)
No data value is typed here. Numbers in the code are pixel positions, axis limits or illustration.
"""
import json, re
from pathlib import Path
import numpy as np
from contourpy import contour_generator
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT, ASSETS = ROOT / 'source/tools/fragments', ROOT / 'source/assets'
OUT.mkdir(parents=True, exist_ok=True); ASSETS.mkdir(parents=True, exist_ok=True)
D = json.loads((ROOT / 'notebook/results/summary.json').read_text())
Z = np.load(ROOT / 'notebook/results/surfaces.npz')
GX, GY = Z['GX'], Z['GY']
Xtr, ytr, Xte, yte = Z['X_train'], Z['y_train'], Z['X_test'], Z['y_test']
TOK = dict(re.findall(r'--([\w-]+):\s*(#[0-9A-Fa-f]{6})', (ROOT / 'source/styles/theme.css').read_text()))
ET, RF = 'Extra Trees', 'Random Forest'
COL = {ET: 'var(--et)', RF: 'var(--rf)'}
FIELD = {ET: 'var(--et-field)', RF: 'var(--rf-field)'}
INK, MUTED, GRID = 'var(--pa-text)', 'var(--pa-text-muted)', 'var(--pa-chart-grid)'
SURF, WHITE = 'var(--pa-surface)', 'var(--pa-bg)'
C0F, C1F = 'var(--class0-field)', 'var(--class1-field)'
DOCS = []

# ---------- helpers ----------
def f(v): return f'{v:.1f}'.rstrip('0').rstrip('.') if abs(v) >= .05 else '0'
def num(v, d=2, sign=False):
    s = f'{abs(v) + 1e-9:.{d}f}'                      # round half up
    return ('\u2212' if v < 0 and float(s) else '+' if sign else '') + s
def pp(v): return ('\u2212' if v < 0 else '+') + f'{abs(v):.2f}'   # no tie adjustment: -0.20499999999999963 prints as 0.20, as in the storyline
def pct(v, d=1): return num(100 * v, d) + '%'

def rich(s):
    """[x1] -> italic x with subscript 1; *t* -> italic maths letter."""
    out, sub = [], False
    for p in re.split(r'(\[x\d\]|\*\w\*)', s):
        if not p: continue
        up = ' dy="-6"' if sub else ''
        sub = False
        if m := re.fullmatch(r'\[x(\d)\]', p):
            out.append(f'<tspan{up} style="font-family:var(--math);font-style:italic">x</tspan><tspan dy="6" style="font-size:22px">{m[1]}</tspan>'); sub = True
        elif m := re.fullmatch(r'\*(\w)\*', p):
            out.append(f'<tspan{up} style="font-family:var(--math);font-style:italic">{m[1]}</tspan>')
        else:
            p = p.replace('&', '&amp;').replace('<', '&lt;')
            out.append(f'<tspan{up}>{p}</tspan>' if up else p)
    return ''.join(out)

def T(x, y, s, size=24, a='start', fill=None, w=400, rot=None, halo=None):
    st = [f'font-size:{size}px']
    if w != 400: st.append(f'font-weight:{w}')
    if fill: st.append(f'fill:{fill}')
    if halo: st.append(f'paint-order:stroke;stroke:{halo};stroke-width:8px;stroke-linejoin:round')
    anc = '' if a == 'start' else f' text-anchor="{a}"'
    r = f' transform="rotate({rot} {f(x)} {f(y)})"' if rot else ''
    return f'<text x="{f(x)}" y="{f(y)}"{anc}{r} style="{";".join(st)}" xml:space="preserve">{rich(s)}</text>'
def lines(x, y, ls, size=26, lh=None, **k):
    return ''.join(T(x, y + i * (lh or size * 1.3), s, size, **k) for i, s in enumerate(ls))
def P(d, stroke=INK, sw=3, dash=None, fill='none', cap='butt'):
    return f'<path d="{d}" style="fill:{fill};stroke:{stroke};stroke-width:{sw}' + (f';stroke-dasharray:{dash}' if dash else '') + (f';stroke-linecap:{cap}' if cap != 'butt' else '') + '"/>'
def R(x, y, w, h, fill='none', stroke=None, sw=3):
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" style="fill:{fill}' + (f';stroke:{stroke};stroke-width:{sw}' if stroke else '') + '"/>'
def G(s, step=None, **kw):
    at = ''.join(f' {k.replace("_", "-")}="{v}"' for k, v in kw.items())
    if step: at = f' data-step="{step}" data-anim="fade"' + at
    return f'<g{at}>{s}</g>'
def tri(x, y, r): return f'M{f(x)} {f(y - 1.1 * r)}l{f(1.05 * r)} {f(1.9 * r)}h{f(-2.1 * r)}z'
def mark(c, x, y, r=9, hollow=False):
    st = f'fill:{WHITE};stroke:var(--class{c});stroke-width:3' if hollow else f'fill:var(--class{c});stroke:#fff;stroke-width:1.5'
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{r}" style="{st}"/>' if c == 0 else f'<path d="{tri(x, y, r)}" style="{st}"/>'
def points(X, y, sx, sy, r=9, st0=None, st1=None):
    a = ''.join(f'<circle cx="{f(sx(p))}" cy="{f(sy(q))}" r="{r}"/>' for p, q in X[y == 0])
    b = ''.join(f'<path d="{tri(sx(p), sy(q), r)}"/>' for p, q in X[y == 1])
    st0 = st0 or 'fill:var(--class0);stroke:#fff;stroke-width:1.5'; st1 = st1 or 'fill:var(--class1);stroke:#fff;stroke-width:1.5'
    return f'<g style="{st0}">{a}</g><g style="{st1}">{b}</g>'
def mm(model, x, y, r=10):
    """model marker: Extra Trees filled square, Random Forest hollow diamond"""
    if model == ET: return R(x - r, y - r, 2 * r, 2 * r, COL[ET], WHITE, 1.5)
    q = r * 1.35
    return P(f'M{f(x)} {f(y - q)}L{f(x + q)} {f(y)}L{f(x)} {f(y + q)}L{f(x - q)} {f(y)}z', COL[RF], 4, fill=WHITE)
def lin(d0, d1, r0, r1): return lambda v: r0 + (v - d0) * (r1 - r0) / (d1 - d0)
def arrow(x0, y0, x1, y1, sw=3, col=INK, h=12):
    """straight, axis-aligned arrow"""
    dx, dy = np.sign(x1 - x0), np.sign(y1 - y0)
    bx, by = x1 - dx * h, y1 - dy * h
    return P(f'M{f(x0)} {f(y0)}L{f(bx)} {f(by)}', col, sw) + f'<path d="M{f(x1)} {f(y1)}L{f(bx - dy * h * .7)} {f(by - dx * h * .7)}L{f(bx + dy * h * .7)} {f(by + dx * h * .7)}z" style="fill:{col}"/>'

def emit(name, w, h, label, body, keys, builds='none (complete on entry)', step=None):
    if step: body = G(body, step)
    svg = f'<svg id="{name}" class="viz" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{label}">\n{body}\n</svg>\n'
    (OUT / f'{name}.svg').write_text(svg)
    DOCS.append((name + '.svg', int(name[5:7]), f'{w} x {h}', keys, builds))

def find(rows, **q):
    return next(r for r in rows if all(r[k.replace('_', ' ') if k.replace('_', ' ') in r else k] == v for k, v in q.items()))
def trace(mask, sx, sy, ext):
    """class-1 region and boundary of a boolean grid as merged, axis-aligned paths, clipped to ext=(x0,y0,x1,y1) px"""
    ny, nx = mask.shape
    ex = np.r_[-1e9, (GX[1:] + GX[:-1]) / 2, 1e9]; ey = np.r_[-1e9, (GY[1:] + GY[:-1]) / 2, 1e9]
    px = np.clip([sx(v) for v in ex], ext[0], ext[2]); py = np.clip([sy(v) for v in ey], ext[1], ext[3])
    def runs(b):
        e = np.flatnonzero(np.diff(np.r_[0, b.astype(int), 0])); return list(zip(e[::2], e[1::2]))
    rects, open_ = [], {}
    for j in range(ny + 1):
        cur = set(runs(mask[j])) if j < ny else set()
        for r in [r for r in open_ if r not in cur]: rects.append((r, open_.pop(r), j))
        for r in cur: open_.setdefault(r, j)
    fill = ''.join(f'M{f(px[a])} {f(py[j1])}H{f(px[b])}V{f(py[j0])}H{f(px[a])}z' for (a, b), j0, j1 in rects if px[b] > px[a] and py[j0] > py[j1])
    cut = ''
    for j in range(1, ny):
        for a, b in runs(mask[j] != mask[j - 1]):
            if px[b] > px[a] and ext[1] < py[j] < ext[3]: cut += f'M{f(px[a])} {f(py[j])}H{f(px[b])}'
    for i in range(1, nx):
        for a, b in runs(mask[:, i] != mask[:, i - 1]):
            if py[a] > py[b] and ext[0] < px[i] < ext[2]: cut += f'M{f(px[i])} {f(py[a])}V{f(py[b])}'
    return fill, cut

# ---------- 01 title partition ----------
sx = lin(Xtr[:, 0].min(), Xtr[:, 0].max(), 722, 1915); sy = lin(Xtr[:, 1].max(), Xtr[:, 1].min(), 103, 981)
fill, cut = trace(Z['Extra_Trees__tree0'] >= .5, sx, sy, (0, 0, 1920, 1080))
emit('slide01-partition', 1920, 1080, 'The regions that one real Extra Trees decision tree cuts from the 280 training points',
     R(0, 0, 1920, 1080, 'var(--class0)') + f'<path d="{fill}" style="fill:var(--class1-solid);shape-rendering:crispEdges"/>' + P(cut, INK, 5, cap='square')
     + points(Xtr, ytr, sx, sy, 7, 'fill:#fff', f'fill:{INK}'),
     'surfaces.npz: Extra_Trees__tree0, GX, GY, X_train, y_train')

# ---------- 02 scatter ----------
XL, YL = (-1.6, 2.65), (-1.25, 1.62)
W, H = 1280, 1080
sx, sy = lin(*XL, 0, W), lin(*YL, H, 0)
def inner_ticks(sx, sy, h, w, size=24):
    return (''.join(T(sx(v), h - 22, num(v, 0), size, 'middle', MUTED) for v in (-1, 0, 1, 2)) + ''.join(T(20, sy(v) + 8, num(v, 0), size, fill=MUTED) for v in (-1, 0, 1))
            + T(w - 60, h - 22, '[x1]', 32) + T(20, 46, '[x2]', 32))
s = inner_ticks(sx, sy, H, W) + G(points(Xtr, ytr, sx, sy, 9), id='s02-train')
s += G(points(Xte, yte, sx, sy, 9, f'fill:{WHITE};stroke:var(--class0);stroke-width:3', f'fill:{WHITE};stroke:var(--class1);stroke-width:3'), 1)
lx = 905
s += T(lx + 218, 50, 'Class 0', 24, 'middle') + T(lx + 318, 50, 'Class 1', 24, 'middle') + T(lx, 96, f'Training ({D["split"]["n_train"]})', 24, w=600) + mark(0, lx + 218, 88, 11) + mark(1, lx + 318, 88, 11)
s += G(T(lx, 142, f'Test ({D["split"]["n_test"]})', 24, w=600) + mark(0, lx + 218, 134, 11, True) + mark(1, lx + 318, 134, 11, True), 1)
emit('slide02-scatter', W, H, f'Scatter of {len(Xtr)} training points (filled) and {len(Xte)} test points (hollow) in two overlapping half-moon classes', s,
     'X_train, y_train, X_test, y_test; split.n_train, split.n_test', 'entry: training points; step 1: test points and their legend row')

# ---------- 03 tree and vote ----------
r2, r1 = D['root_candidates']['x2'][1], D['root_candidates']['x1'][1]
lo = Xtr[:, 1] <= r2['threshold']; le = Xtr[:, 0] <= r1['threshold']
maj = lambda m: int(ytr[m].mean() > .5)
def node(cx, cy, w, h, s, size=28): return R(cx - w / 2, cy - h / 2, w, h, WHITE, INK, 3) + T(cx, cy + size * .35, s, size, 'middle')
def leaf(cx, cy, c, w=170, h=76): return R(cx - w / 2, cy - h / 2, w, h, [C0F, C1F][c], INK, 3) + mark(c, cx - 56, cy, 11) + T(cx - 34, cy + 9, f'Class {c}', 26)
def fork(x, y0, ym, xa, xb, y1, sw=3): return P(f'M{x} {y0}V{ym}M{xa} {y1}V{ym}H{xb}V{y1}', INK, sw)
s = fork(430, 112, 168, 260, 660, 226) + fork(260, 310, 366, 120, 400, 424)
s += node(430, 70, 270, 84, f'[x2] ≤ {num(r2["threshold"])}?') + node(260, 268, 270, 84, f'[x1] ≤ {num(r1["threshold"])}?')
s += leaf(660, 264, maj(~lo)) + leaf(120, 462, maj(lo & le)) + leaf(400, 462, maj(lo & ~le))
s += T(244, 202, 'yes', 24, 'end') + T(644, 202, 'no', 24, 'end') + T(104, 400, 'yes', 24, 'end') + T(384, 400, 'no', 24, 'end')
s += G(T(584, 79, 'Node: a question', 26, w=600) + T(680, 196, 'Branch: an answer', 26, w=600) + T(660, 338, 'Leaf: a class', 26, 'middle', w=600), 1)
s += T(0, 570, 'Illustration', 24, fill=MUTED)
emit('slide03-tree', 910, 580, 'Illustrated decision tree: a root question, one more question and three leaves with a class', s,
     'root_candidates.x2[1].threshold (root), root_candidates.x1[1].threshold (second question); leaf class = majority of X_train in that region', 'entry: tree; step 1: part labels')
def minitree(cx, y, sc=1, col=INK):
    a, b = 44 * sc, 22 * sc; q = 11 * sc; y2, y3 = y + 52 * sc, y + 104 * sc
    s = P(f'M{f(cx)} {f(y)}V{f(y + 26 * sc)}M{f(cx - a)} {f(y2)}V{f(y + 26 * sc)}H{f(cx + a)}V{f(y2)}V{f(y2 + 26 * sc)}M{f(cx + a - b)} {f(y3)}V{f(y2 + 26 * sc)}H{f(cx + a + b)}V{f(y3)}', col, 3)
    return s + ''.join(R(u - q, v - q, 2 * q, 2 * q, WHITE if k else col, col, 3) for u, v, k in ((cx, y, 0), (cx - a, y2, 1), (cx + a, y2, 0), (cx + a - b, y3, 1), (cx + a + b, y3, 1)))
votes = [1, 0, 1]; win = int(sum(votes) * 2 > len(votes))
s = ''
for i, v in enumerate(votes):
    x = 130 + 260 * i
    s += T(x, 28, f'Tree {i + 1}', 26, 'middle', w=600) + minitree(x, 66) + arrow(x, 196, x, 234) + leaf(x, 274, v)
s += P('M130 312V366H650V312M390 312V366', INK, 3) + arrow(390, 366, 390, 428) + T(412, 406, f'majority vote: {votes.count(win)} of {len(votes)}', 26)
s += R(260, 430, 260, 92, ['var(--class0)', 'var(--class1)'][win]) + T(390, 488, f'Class {win}', 38, 'middle', WHITE, 700) + T(0, 570, 'Illustration', 24, fill=MUTED)
emit('slide03-vote', 780, 580, 'Illustration: three trees vote 1, 0, 1 and the majority gives class 1', s, 'illustration, no data', 'whole fragment: step 2', 2)

# ---------- 04 Random Forest flow ----------
def col(i, head, rest, icon, tag, solid):
    x = 436 * i + (30 if i else 0)
    s = (P(f'M{436 * i} 0V560', INK, 5) if i else '') + T(x, 40, str(i + 1), 38, fill='var(--rf)', w=700) + T(x, 92, head, 28, w=700) + lines(x, 130, rest, 28, 37) + G(icon, transform=f'translate({x} 230)')
    if tag: s += R(x, 490, 150, 54, 'var(--rf)' if solid else 'var(--rf-field)') + T(x + 75, 526, tag, 26, 'middle', WHITE if solid else INK, 700)
    return s
draws = (np.bincount(np.random.default_rng(k).integers(0, 10, 10), minlength=10) for k in range(999))
draw = next(d for d in draws if d.max() == 2 and (d == 0).sum() == 3)   # illustration: a draw that fits the icon
ic1 = T(0, 18, 'Training set', 24, fill=MUTED) + ''.join(f'<circle cx="{14 + 37 * i}" cy="48" r="12" style="fill:{INK}"/>' for i in range(10)) + T(0, 112, 'Bootstrap sample', 24, fill=MUTED)
for i, n in enumerate(draw):
    ic1 += ''.join(f'<circle cx="{14 + 37 * i}" cy="{142 + 30 * k}" r="12" style="fill:{"var(--rf)"}"/>' for k in range(n)) if n else f'<circle cx="{14 + 37 * i}" cy="142" r="11" style="fill:none;stroke:{MUTED};stroke-width:2;stroke-dasharray:4 4"/>'
ic2 = R(0, 46, 150, 110, WHITE, MUTED, 2) + T(75, 112, '[x1]', 38, 'middle', MUTED) + R(180, 46, 150, 110, 'var(--rf)') + T(255, 112, '[x2]', 38, 'middle', WHITE) + T(255, 194, 'picked here', 24, 'middle') 
ic3 = P('M0 150H370', INK, 3) + ''.join(P(f'M{20 + 41 * i} 110V150', MUTED, 3) for i in range(9) if i != 5) + P(f'M{20 + 41 * 5} 50V150', 'var(--rf)', 7) + T(225, 36, 'best', 26, 'middle', w=700) + T(0, 194, 'candidate split points', 24, fill=MUTED)
ic4 = ''.join(minitree(52 + 126 * i, 30, .78) for i in range(3)) + P('M52 136V160H304V136M178 136V160', INK, 3) + arrow(178, 160, 178, 196) + R(88, 198, 180, 56, 'var(--rf)') + T(178, 235, 'one answer', 26, 'middle', WHITE, 700)
cols = [('Bootstrap sample:', ['draw training points with', 'replacement (default)'], ic1, 'random', 0), ('At each node:', ['pick a random subset', 'of features'], ic2, 'random', 0),
        ('Search', ['candidate split points;', 'keep the best'], ic3, 'searched', 1), ('Combine all trees', [], ic4, None, 0)]
emit('slide04-flow', 1744, 560, 'Random Forest in four steps: bootstrap sample (random), random feature subset (random), searched best split point, combined trees',
     ''.join(G(col(i, *c), i or None) for i, c in enumerate(cols)), 'illustration, no data (resampled dots: seeded draw of 10 from 10)', 'one column at a time: entry, steps 1, 2, 3')

# ---------- 05 Extra Trees loop ----------
c1, c2 = D['root_candidates']['x1'][2], D['root_candidates']['x2'][2]
best = min((c1, c2), key=lambda c: c['weighted_gini'])
BY, BH = 84, 356
def box(n, x, w, ls, icon='', hot=False):
    return R(x, BY, w, BH, 'var(--et)' if hot else WHITE, 'var(--et)' if hot else INK, 3) + T(x + 18, BY + 48, str(n), 36, fill=WHITE if hot else 'var(--et)', w=700) + lines(x + 18, BY + 92, ls, 26, 34, fill=WHITE if hot else None, w=600) + G(icon, transform=f'translate({x + 18} {BY + 196})')
bx = [336 + 276 * i for i in range(4)]
def axis(y, c, name, col, dash, sw=4):
    X = Xtr[:, c['feature'] - 1]; q = lin(X.min(), X.max(), 44, 204)(c['threshold'])
    return T(0, y + 9, name, 28, fill=col) + P(f'M44 {y}H204', col, 3) + P(f'M{f(q)} {y - 26}V{y + 26}', col, sw, dash)
i2 = R(0, 20, 94, 80, WHITE, INK, 3) + T(47, 70, '[x1]', 34, 'middle') + R(112, 20, 94, 80, WHITE, INK, 3) + T(159, 70, '[x2]', 34, 'middle')
i3 = axis(32, c1, '[x1]', WHITE, '8 6') + axis(104, c2, '[x2]', WHITE, '8 6')
i4 = T(0, 35, '[x1]', 28) + T(60, 35, num(c1['weighted_gini'], 3), 28) + T(0, 101, '[x2]', 28) + T(60, 101, num(c2['weighted_gini'], 3), 28) + T(0, 146, 'weighted Gini', 24, fill=MUTED)
i5 = axis(68, best, f'[x{best["feature"]}]', 'var(--et)', None, 7) + T(0, 146, f'{num(best["weighted_gini"], 3)} is lower', 24, fill=MUTED)
s = box(1, 0, 256, ['Use the full', 'training set', '(default)'], ''.join(f'<circle cx="{14 + 44 * (i % 5)}" cy="{42 + 48 * (i // 5)}" r="12" style="fill:{INK}"/>' for i in range(10))) 
s += G(R(320, 0, 1104, 462, SURF) + T(338, 50, 'At each node', 28, w=700) + arrow(258, 262, 318, 262) + box(2, bx[0], 244, ['Pick random', 'features'], i2) + arrow(bx[0] + 246, 262, bx[1] - 2, 262) + box(3, bx[1], 244, ['Draw one random', 'threshold per', 'feature'], i3, True), 1)
s += G(arrow(bx[1] + 246, 262, bx[2] - 2, 262) + box(4, bx[2], 244, ['Score each', 'split'], i4) + arrow(bx[2] + 246, 262, bx[3] - 2, 262) + box(5, bx[3], 244, ['Keep the best'], i5) + T(1408, 50, 'Random candidates, not a blind choice.', 30, 'end', 'var(--et)', 700), 2)
xa, xb = bx[3] + 122, bx[0] + 122
s += G(P(f'M{xa} 442V520H{xb}V458', INK, 3) + arrow(xb, 470, xb, 442) + T(xb + 40, 562, '6', 36, 'end', 'var(--et)', 700), 3)
s += G(T(xb + 54, 562, 'Repeat in each child node until a stopping rule', 26, w=600) + arrow(1426, 262, 1486, 262) + box(7, 1488, 256, ['Combine trees'], ''.join(minitree(30 + 78 * i, 40, .52) for i in range(3))), 3)
emit('slide05-loop', 1744, 580, 'Extra Trees loop: full training set, then at each node pick random features, draw one random threshold per feature, score, keep the best, repeat in the child nodes, then combine trees', s,
     'example draw: root_candidates.x1[2] and x2[2] (threshold position, weighted_gini)', 'entry: 1; step 1: 2-3; step 2: 4-5 and callout; step 3: 6-7')

# ---------- 06 threshold rule mini charts ----------
W, H = 850, 346
gx, gy = lin(-1.1, 1.45, 96, 820), lin(.26, .50, 270, 66)
def frame6(head, model):
    s = T(0, 30, head, 28, fill=COL[model], w=700)
    for v in (.3, .4, .5): s += P(f'M96 {f(gy(v))}H820', GRID, 2) + T(84, gy(v) + 8, num(v, 1), 24, 'end', MUTED)
    return s + ''.join(T(gx(v), 302, num(v, 0), 24, 'middle', MUTED) for v in (-1, 0, 1)) + T((gx(0) + gx(1)) / 2, 302, 'threshold on [x2]' if model == RF else 'threshold', 24, 'middle', MUTED) + T(0, 336, 'Weighted Gini, lower is better (axis starts at 0.26)', 24, fill=MUTED)
ex = D['root_exhaustive']['x2']
pts = ' '.join(f'{f(gx(a))},{f(gy(b))}' for a, b in zip(ex['curve_t'], ex['curve_g']))
s = frame6('Random Forest: searches the candidates', RF) + f'<polyline points="{pts}" style="fill:none;stroke:var(--rf);stroke-width:4;stroke-linejoin:round"/>'
s += mm(RF, gx(ex['threshold']), gy(ex['weighted_gini']), 11) + T(gx(ex['threshold']), gy(ex['weighted_gini']) + 42, f'kept: [x2] ≤ {num(ex["threshold"])}, {num(ex["weighted_gini"], 3)}', 26, 'middle', w=700)
emit('slide06-rf-search', W, H, f'Random Forest: weighted Gini for all {ex["n_candidates"]} candidate thresholds on x2; the minimum {num(ex["weighted_gini"], 3)} at {num(ex["threshold"])} is kept', s,
     'root_exhaustive.x2 (curve_t, curve_g, threshold, weighted_gini)', 'whole fragment: step 1', 1)
s = frame6('Extra Trees: one random draw per feature', ET) + T(820, 30, 'example draw', 24, 'end', MUTED)
s += P(f'M96 {f(gy(ex["weighted_gini"]))}H820', 'var(--rf)', 3, '4 7') + T(104, gy(ex['weighted_gini']) - 12, f'best by search: {num(ex["weighted_gini"], 3)}', 24, fill=MUTED)
a, b = gx(c1['threshold']), gy(c1['weighted_gini'])
s += R(a - 9, b - 9, 18, 18, WHITE, COL[ET], 4) + T(a - 24, b + 9, f'not kept: [x1] ≤ {num(c1["threshold"])}, {num(c1["weighted_gini"], 3)}', 26, 'end')
a, b = gx(c2['threshold']), gy(c2['weighted_gini'])
s += f'<circle cx="{f(a)}" cy="{f(b)}" r="22" style="fill:none;stroke:var(--et);stroke-width:4"/>' + mm(ET, a, b, 10) + T(a - 34, b + 9, f'kept: [x2] ≤ {num(c2["threshold"])}, {num(c2["weighted_gini"], 3)}', 26, 'end', w=700, halo=WHITE)
emit('slide06-et-draw', W, H, 'Extra Trees: an example draw of one random threshold per feature; the better of the two is kept', s,
     'root_candidates.x1[2], x2[2]; dotted reference: root_exhaustive.x2.weighted_gini', 'whole fragment: step 2', 2)

# ---------- 07 candidate cuts ----------
XL7, YL7, PW, PT, PB = (-1.55, 2.6), (-1.2, 1.72), 730, 130, 750
LX, RX = 130, 1010
sxl, sxr, sy7 = lin(*XL7, LX, LX + PW), lin(*XL7, RX, RX + PW), lin(*YL7, PB, PT)
c1s, c2s = D['root_candidates']['x1'], D['root_candidates']['x2']
b1, b2 = min(c1s, key=lambda c: c['weighted_gini']), min(c2s, key=lambda c: c['weighted_gini'])
def base(x0, sx):
    s = P(f'M{x0} {PB}H{x0 + PW}', INK, 2)
    s += ''.join(T(sx(v), PB + 32, num(v, 0), 24, 'middle', MUTED) for v in (-1, 0, 1, 2)) + ''.join(T(x0 - 10, sy7(v) + 8, num(v, 0), 24, 'end', MUTED) for v in (-1, 0, 1))
    return s + T(x0 + PW, PB + 32, '[x1]', 30, 'end') + T(x0 - 10, sy7(1.5) + 8, '[x2]', 30, 'end')
yb = sy7(b2['threshold'])
shade = G(R(RX, PT, PW, yb - PT, C0F) + R(RX, yb, PW, PB - yb, C1F), 3)
s = shade + base(LX, sxl) + base(RX, sxr) + P('M960 0V800', INK, 5)
s += T(88, 42, 'Vertical cuts: [x1] ≤ *t*', 30, w=700) + T(RX, 42, 'Horizontal cuts: [x2] ≤ *u*', 30, w=700)
g = T(88, 84, '*t*', 28) + T(88, 118, 'Gini', 24)
for c in c1s:
    q = sxl(c['threshold']); isb = c is b1
    lab = lambda w, c=c, q=q: T(q, 84, num(c['threshold']), 24, 'middle', w=w) + T(q, 118, num(c['weighted_gini'], 3), 24, 'middle', w=w)
    ln = P(f'M{f(q)} {PT}V{PB}', 'var(--et)', 3, '12 9') + lab(400)
    g += ln
    if isb: solid1 = G(P(f'M{f(q)} {PT}V{PB}', 'var(--et)', 5) + R(q - 37, 60, 74, 66, WHITE) + lab(700), 3, id='s07-x1-best')
s += G(g, 1) 
UX, VX = 1822, 1904
g = T(VX, 88, 'weighted', 24, 'end') + T(UX, 118, '*u*', 28, 'end') + T(VX, 118, 'Gini', 24, 'end')
for c in c2s:
    q = sy7(c['threshold']); g += P(f'M{RX} {f(q)}H{RX + PW}', 'var(--et)', 3, '12 9') + T(UX, q + 8, num(c['threshold']), 24, 'end') + T(VX, q + 8, num(c['weighted_gini'], 3), 24, 'end')
s += G(g, 2) + solid1
s += G(P(f'M{RX} {f(yb)}H{RX + PW + 2}', 'var(--et)', 8) + R(RX + PW, yb - 24, 1920 - RX - PW, 48, 'var(--et)') + T(UX, yb + 9, num(b2['threshold']), 26, 'end', WHITE, 700) + T(VX, yb + 9, num(b2['weighted_gini'], 3), 26, 'end', WHITE, 700), 3)
s += G(points(Xtr, ytr, sxl, sy7, 6.5) + points(Xtr, ytr, sxr, sy7, 6.5), id='s07-points')
def counts(x, y, head, c): return T(x, y, head, 24, w=700) + mark(0, x + 10, y + 24, 9) + T(x + 26, y + 32, str(c[0]), 24) + mark(1, x + 92, y + 24, 9) + T(x + 108, y + 32, str(c[1]), 24)
up, dn = b2['right [c0, c1]'], b2['left [c0, c1]']
s += G(counts(sxr(1.45), PT + 28, f'Above: {sum(up)}', up) + counts(sxr(-.75), sy7(-.93), f'Below: {sum(dn)}', dn), 3)
emit('slide07-splits', 1920, 800, f'Five random vertical cuts and five random horizontal cuts on the same 280 training points with their weighted Gini; x2 at most {num(b2["threshold"])} is best with {num(b2["weighted_gini"], 3)}', s,
     'root_candidates.x1[*], x2[*] (threshold, weighted_gini, left/right counts); X_train, y_train', 'entry: points; step 1: x1 cuts; step 2: x2 cuts; step 3: best cuts turn solid, best x2 cut shaded with counts')

# ---------- 08 ten points and weighted Gini ----------
tp = np.array(D['tiny']['points']); tX, ty = tp[:, :2], tp[:, 2].astype(int); tc = D['tiny']['candidates'][1]
W, H = 820, 640
sx, sy = lin(-1.05, 2.35, 0, W), lin(-1.0, 1.65, H, 0); q = sx(tc['threshold'])
s = R(0, 0, q, H, C0F) + R(q, 0, W - q, H, C1F) + P(f'M{f(q)} 0V{H}', INK, 5) + T(q + 18, 44, f'[x1] > {num(tc["threshold"])}', 32, w=700) + T(q - 18, 44, f'[x1] ≤ {num(tc["threshold"])}', 32, 'end', w=700)
s += T(q - 18, 146, f'Left: {sum(tc["left [c0, c1]"])}', 28, 'end', w=700) + T(q + 18, 146, f'Right: {sum(tc["right [c0, c1]"])}', 28, w=700)
s += ''.join(T(sx(v), H - 20, num(v, 0), 24, 'middle') for v in (-1, 0, 1, 2) if v > -1) + ''.join(T(16, sy(v) + 8, num(v, 0), 24) for v in (0, 1)) + T(W - 52, H - 20, '[x1]', 30) + T(16, 44, '[x2]', 30)
s += ''.join(mark(int(c), sx(a), sy(b), 12) for (a, b), c in zip(tX, ty))
done = set()
for i in range(len(tX)):
    for j in range(i):
        if np.hypot(sx(tX[i, 0]) - sx(tX[j, 0]), sy(tX[i, 1]) - sy(tX[j, 1])) < 16: s += T(sx(max(tX[i, 0], tX[j, 0])) - 12, sy(min(tX[i, 1], tX[j, 1])) + 42, '2 points', 24, 'middle')
k = int(np.argmin(np.abs(tX[:, 0] - tc['threshold'])))
s += T(sx(tX[k, 0]) + 22, sy(tX[k, 1]) - 22, f'[x1] = {num(tX[k, 0])}: right', 24)
emit('slide08-points', W, H, f'Ten training points cut at x1 = {num(tc["threshold"])}: three go left, seven go right', s, 'tiny.points, tiny.candidates[1]', 'whole fragment: step 1', 1)
L, Rr = tc['left [c0, c1]'], tc['right [c0, c1]']; n = sum(L) + sum(Rr)
def child(x, head, c, txt, fld):
    ms = [0] * c[0] + [1] * c[1]
    return R(x, 0, 410, 178, fld, INK, 3) + T(x + 22, 42, head, 28, w=700) + ''.join(mark(m, x + 36 + 42 * i, 76, 13) for i, m in enumerate(ms)) + T(x + 22, 128, txt[0], 26) + T(x + 22, 162, txt[1], 26, w=700)
s = G(child(0, f'Left: {sum(L)} points', L, [f'all class 0, pure', f'Gini {num(tc["gini_left"], 0)}'], C0F) + child(450, f'Right: {sum(Rr)} points', Rr, [f'{Rr[0]} of class 0, {Rr[1]} of class 1, mixed', f'Gini {num(tc["gini_right"], 3)}'], C1F), 2)
s += G(P('M205 180V262H655V180', INK, 3) + arrow(430, 262, 430, 318) + T(222, 228, f'× {sum(L)}/{n}', 30, w=600) + T(638, 228, f'× {sum(Rr)}/{n}', 30, 'end', w=600)
       + R(300, 320, 260, 92, 'var(--et)') + T(430, 381, num(tc['weighted_gini'], 3), 44, 'middle', WHITE, 700) + T(580, 356, 'weighted Gini', 24) + T(580, 390, f'before: {num(D["tiny"]["parent_gini"], 3)}', 24, fill=MUTED), 3)
emit('slide08-weighting', 860, 416, f'Left child Gini {num(tc["gini_left"], 0)} times {sum(L)}/{n} plus right child Gini {num(tc["gini_right"], 3)} times {sum(Rr)}/{n} equals {num(tc["weighted_gini"], 3)}', s,
     'tiny.parent_gini, tiny.candidates[1] (counts, gini_left, gini_right, weighted_gini)', 'step 2: the two children; step 3: weights and result')

# ---------- 09 slopes ----------
ins = {m: find(D['inside'], model=m, max_features=1, bootstrap=False) for m in (ET, RF)}
def slope(name, head, sub, key, lo_, hi, ticks, tf, vf, note, step, lab):
    W, H = 840, 560; y = lin(lo_, hi, 470, 120); xa, xb = 300, 600
    s = T(0, 32, head, 32, w=700) + T(0, 72, sub, 24, fill=MUTED)
    for t in ticks: s += P(f'M110 {f(y(t))}H800', GRID, 2) + T(96, y(t) + 8, tf(t), 24, 'end', MUTED)
    a, b = ins[RF][key], ins[ET][key]
    s += P(f'M{xa} {f(y(a))}L{xb} {f(y(b))}', INK, 5) + mm(RF, xa, y(a), 14) + mm(ET, xb, y(b), 14) + T(xa - 30, y(a) + 13, vf(a), 38, 'end', 'var(--rf)', 700, halo=WHITE) + T(xb + 30, y(b) + 13, vf(b), 38, fill='var(--et)', w=700, halo=WHITE)
    s += T(xa, 512, RF, 26, 'middle', w=600) + T(xb, 512, ET, 26, 'middle', w=600) + T(0, 554, note, 24, fill=MUTED)
    emit(name, W, H, f'{head}: {RF} {vf(a)}, {ET} {vf(b)}, {lab}', s, f'inside[max_features 1, bootstrap false] "{key}"', 'whole fragment: step 1' if step else 'on entry', step)
sub = 'Both without bootstrap, one feature per split'
slope('slide09-correlation', 'Error correlation', sub, 'error correlation', 0, 1, (0, .25, .5, .75, 1), lambda t: num(t, 2), lambda v: num(v, 2), 'Axis 0 to 1. Average over 40 training sets.', None, 'average over 40 training sets')
slope('slide09-accuracy', 'Single-tree accuracy', sub, 'single-tree acc', .85, .92, (.86, .88, .90, .92), lambda t: pct(t, 0), pct, 'Axis starts at 85%. Average over 40 training sets.', 1, 'cropped axis from 85 percent')

# ---------- 10 surfaces ----------
hexrgb = lambda t: np.array([int(TOK[t][i:i + 2], 16) for i in (1, 3, 5)], float)
ramp = np.array([hexrgb('class0-field'), [255] * 3, hexrgb('class1-field')])
LW, PWd, GAP, CUTG = 168, 378, 14, 30
PHt = PWd * (GY[-1] - GY[0]) / (GX[-1] - GX[0])
sx, sy = lin(GX[0], GX[-1], 0, PWd), lin(GY[0], GY[-1], PHt, 0)
px = [LW + i * (PWd + GAP) for i in range(3)]; px.append(px[2] + PWd + CUTG)
H = round(44 + 2 * PHt + 16 + 4)
s = f'<defs><g id="s10-pts">{points(Xtr, ytr, sx, sy, 2.8, "fill:var(--class0)", "fill:var(--class1)")}</g></defs>'
tr = ens = ''
for i in range(3): tr += T(px[i] + PWd / 2, 28, f'Tree {i + 1}', 26, 'middle', w=600)
ens += T(px[3] + PWd / 2, 28, '100 trees combined', 26, 'middle', w=700)
for r, m in enumerate((ET, RF)):
    y0 = 44 + r * (PHt + 16); mk = m.replace(' ', '_')
    a, b = m.split()
    tr += lines(0, y0 + 34, [a, b], 30, 36, fill=COL[m], w=700)
    for i in range(3):
        fi, cu = trace(Z[f'{mk}__tree{i}'] >= .5, sx, sy, (0, 0, PWd, PHt))
        tr += G(R(0, 0, PWd, PHt, C0F) + f'<path d="{fi}" style="fill:{C1F}"/>' + '<use href="#s10-pts"/>' + P(cu, INK, 2.5), transform=f'translate({f(px[i])} {f(y0)})')
    Zp = Z[f'{mk}__ensemble']; w2, h2 = PWd * 2, round(PHt * 2)
    qx = np.linspace(GX[0], GX[-1], w2); qy = np.linspace(GY[-1], GY[0], h2)
    t = np.array([np.interp(qx, GX, row) for row in Zp]); t = np.array([np.interp(qy, GY, c) for c in t.T]).T
    rgb = np.stack([np.interp(t, [0, .5, 1], ramp[:, c]) for c in range(3)], -1)
    fn = f'slide10-{"et" if m == ET else "rf"}-ensemble.webp'
    Image.fromarray(rgb.round().astype('uint8')).save(ASSETS / fn, lossless=True)
    cs = contour_generator(GX, GY, Zp).lines(.5)
    d = ''.join('M' + 'L'.join(f'{f(sx(u))} {f(sy(v))}' for u, v in c) for c in cs)
    ens += G(f'<image href="assets/{fn}" width="{PWd}" height="{f(PHt)}" preserveAspectRatio="none"/><use href="#s10-pts"/>' + P(d, INK, 3.5), transform=f'translate({f(px[3])} {f(y0)})')
ens = P(f'M{f(px[3] - CUTG / 2)} 0V{H}', INK, 5) + ens
tr += lines(0, H - 68, ['across: [x1]', 'up: [x2]'], 24, 32, fill=MUTED) + lines(0, 170, ['Maps: default', 'settings'], 24, 32, fill=MUTED)
emit('slide10-boundaries', 1744, H, 'Decision boundaries of three single trees and of 100 combined trees, for Extra Trees and Random Forest, on equal axes: single trees differ, the combined boundaries are smoother', s + G(tr, 1) + G(ens, 2),
     'surfaces.npz: {Extra_Trees,Random_Forest}__tree0..2 and __ensemble; X_train; needs assets/slide10-et-ensemble.webp and slide10-rf-ensemble.webp', 'step 1: single trees; step 2: combined trees')
k = lin(0, .0650, 0, 1130); s = ''
for r, m in enumerate((RF, ET)):
    y = r * 58; v, bn = ins[m]['variance'], ins[m]['bias2+noise']
    s += T(0, y + 36, m, 26, w=700, fill=COL[m]) + R(206, y, k(v), 52, COL[m]) + T(214, y + 35, f'Var. {num(v, 4)}' if m == ET else f'Variance {num(v, 4)}', 24, fill=WHITE, w=700)
    s += R(206 + k(v), y, k(bn), 52, FIELD[m]) + T(206 + k(v) + 16, y + 35, f'Bias² + noise {num(bn, 4)}', 26)
s += lines(1356, 34, ['Bars: no bootstrap, 1 feature', 'per split; mean of 40 training sets'], 24, 34, fill=MUTED)
emit('slide10-measured', 1744, 112, f'Variance {num(ins[RF]["variance"], 3)} for Random Forest and {num(ins[ET]["variance"], 3)} for Extra Trees; bias squared plus noise {num(ins[RF]["bias2+noise"], 3)} and {num(ins[ET]["bias2+noise"], 3)}', s,
     'inside[max_features 1, bootstrap false] "variance", "bias2+noise"', 'whole fragment: step 3', 3)

# ---------- 11 one split ----------
chips = ['Same data', 'Same 70/30 stratified split', 'Same metrics', 'One setting changed at a time', 'Fixed seeds']
frac = D['split']['n_train'] / (D['split']['n_train'] + D['split']['n_test'])
ico = [''.join(f'<circle cx="{6 + 12 * (i % 3)}" cy="{-12 + 12 * (i // 3)}" r="4.5" style="fill:{INK}"/>' for i in range(9)),
       R(0, -16, 34 * frac, 32, INK) + R(34 * frac, -16, 34 * (1 - frac), 32, 'none', INK, 2),
       ''.join(R(12 * i, 16 - h, 8, h, INK) for i, h in enumerate((16, 24, 32))), P('M0 -10H34M0 10H34', INK, 3) + R(20, -17, 9, 14, INK) + R(5, 3, 9, 14, INK),
       R(1, -15, 32, 30, 'none', INK, 3) + f'<circle cx="17" cy="0" r="5" style="fill:{INK}"/>']
wd = [len(c) * 12.1 + 48 for c in chips]; pad = (1744 - sum(wd)) / 5; x = 0; s = R(0, 0, 1744, 76, SURF)
for i, c in enumerate(chips):
    if i: s += P(f'M{f(x)} 0V76', WHITE, 5)
    s += G(ico[i], transform=f'translate({f(x + pad / 2)} 38)') + T(x + pad / 2 + 48, 46, c, 24, w=600); x += wd[i] + pad
emit('slide11-fairness', 1744, 76, 'Fairness rules: ' + ', '.join(chips), s, 'split.n_train / n_test (icon proportion only)', 'on entry')
for m, key in ((ET, 'et'), (RF, 'rf')):
    b = D['baseline'][m]; cm = b['confusion']
    s = T(0, 32, f'{m}: {b["test errors"]} errors ({pct(b["test accuracy"])})', 30, w=700, fill=COL[m]) + T(365, 84, 'predicted class', 24, 'middle', MUTED)
    for i in range(2):
        s += T(265 + 200 * i, 118, str(i), 26, 'middle', w=600) + T(0, 216 + 146 * i, f'true class {i}', 24)
        for j in range(2):
            err = i != j; s += R(165 + 200 * j, 136 + 146 * i, 196, 142, COL[m] if err else FIELD[m]) + T(263 + 200 * j, 224 + 146 * i, str(cm[i][j]), 50 if err else 44, 'middle', WHITE if err else INK, 700 if err else 400)
            if err: s += T(263 + 200 * j, 260 + 146 * i, 'errors', 24, 'middle', WHITE)
    emit(f'slide11-confusion-{key}', 562, 430, f'{m} confusion matrix: true class 0 {cm[0]}, true class 1 {cm[1]}', s, f'baseline["{m}"] confusion, test errors, test accuracy', 'whole fragment: step 1', 1)
bl = D['baseline']; N = D['split']['n_test']
both_wrong = bl[ET]['test errors'] - bl['only_RF_correct']; assert both_wrong == bl[RF]['test errors'] - bl['only_ET_correct'] and bl['only_ET_correct'] + bl['only_RF_correct'] == bl['disagreements']
PALE = 'color-mix(in srgb,var(--pa-text-muted) 26%,white)'; ok = N - both_wrong - bl['disagreements']; s = T(0, 32, f'{bl["disagreements"]} disagreements in {N} test points', 28, w=700)
for i in range(N):
    q = (34 * (i % 15) , 58 + 34 * (i // 15)); kd = 0 if i < ok else 1 if i < ok + both_wrong else 2
    s += R(q[0], q[1], 27, 27, PALE if kd == 0 else MUTED if kd == 1 else 'var(--et)') if kd < 2 else R(q[0] - 1.5, q[1] - 1.5, 30, 30, 'var(--et)')
for i, (fl, t) in enumerate(((PALE, f'{ok} both correct'), (MUTED, f'{both_wrong} both wrong'), ('var(--et)', f'{bl["only_ET_correct"]} only Extra Trees correct'))):
    s += R(0, 344 + 30 * i, 22, 22, fl) + T(34, 363 + 30 * i, t, 24, w=700 if i == 2 else 400)
assert bl['only_RF_correct'] == 0
emit('slide11-squares', 506, 430, f'{N} squares, one per test point: {ok} both models correct, {both_wrong} both wrong, {bl["disagreements"]} where they disagree', s, 'baseline.disagreements, only_ET_correct, only_RF_correct, test errors; split.n_test. Squares are sorted by group, not by point id', 'whole fragment: step 2', 2)

# ---------- line charts ----------
def series(rows, key, cats): return {m: [(find(rows, model=m, **{key: c})) for c in cats] for m in (ET, RF)}
def lchart(rows, key, cats, names, val, sd, y, x, ticks, tf, x0, x1, xlab, yb, dodge=9, r=10, join=True, sw=5, label=True):
    S = series(rows, key, cats); s = ''
    for t in ticks: s += P(f'M{x0} {f(y(t))}H{x1}', GRID, 2) + T(x0 - 14, y(t) + 8, tf(t), 24, 'end', MUTED)
    for i, nme in enumerate(names): s += T(x(i), yb + 34, nme, 24, 'middle')
    s += T((x0 + x1) / 2, yb + 72, xlab, 24, 'middle', MUTED)
    for m, dx in ((RF, dodge), (ET, -dodge)):
        pt = [(x(i) + dx, y(q[val]), y(q[val] + q[sd]) if sd else 0, y(q[val] - q[sd]) if sd else 0) for i, q in enumerate(S[m])]
        if join: s += P('M' + 'L'.join(f'{f(a)} {f(b)}' for a, b, *_ in pt), COL[m], sw)
        if sd: s += P(''.join(f'M{f(a)} {f(u)}V{f(l)}M{f(a - 7)} {f(u)}h14M{f(a - 7)} {f(l)}h14' for a, _, u, l in pt if l - u > 1), COL[m], 2.5)
        s += ''.join(mm(m, a, b, r) for a, b, *_ in pt)
    return s, S
TM, SD = 'test mean (20 seeds)', 'test sd'

# 12
W, H = 1090, 600; rows = D['sweeps']['n_estimators']; cats = ['10', '50', '100', '300']
y = lin(.90, .94, 500, 70); x = lin(0, 3, 160, 830)
c, S = lchart(rows, 'n_estimators', cats, cats, TM, SD, y, x, (.90, .91, .92, .93, .94), lambda t: pct(t, 0), 96, 880, 'Number of trees', 500)
s = T(0, 30, 'Test accuracy, mean ± 1 sd over 20 seeds', 28, w=700) + c
for m in (ET, RF): s += T(896, y(S[m][-1][TM]) - 4, m, 26, fill=COL[m], w=700) + T(896, y(S[m][-1][TM]) + 28, pct(S[m][-1][TM]), 26)
s += T(96, 572, 'Axis starts at 90%', 24, fill=MUTED)
emit('slide12-accuracy', W, H, 'Test accuracy for 10, 50, 100 and 300 trees: Extra Trees ' + ', '.join(pct(q[TM]) for q in S[ET]) + '; Random Forest ' + ', '.join(pct(q[TM]) for q in S[RF]), s, 'sweeps.n_estimators "test mean (20 seeds)", "test sd"', 'on entry')
W = 610; y = lin(0, 180, 500, 70); xn = lin(0, 300, 62, 386); x = lambda i: xn(int(cats[i]))
c, S = lchart(rows, 'n_estimators', cats, ['10', '50', '100', '300'], 'fit time (ms)', None, y, x, (0, 60, 120, 180), lambda t: num(t, 0), 62, 400, 'Number of trees', 500, 0)
s = T(0, 30, 'Training time (ms)', 28, w=700) + c
for m in (ET, RF): s += T(418, y(S[m][-1]['fit time (ms)']) - 4, m, 26, fill=COL[m], w=700) + T(418, y(S[m][-1]['fit time (ms)']) + 28, num(S[m][-1]['fit time (ms)'], 0) + ' ms', 26)
emit('slide12-time', W, H, 'Training time in milliseconds for 10, 50, 100, 300 trees: Extra Trees ' + ', '.join(num(q['fit time (ms)'], 0) for q in S[ET]) + '; Random Forest ' + ', '.join(num(q['fit time (ms)'], 0) for q in S[RF]), s, 'sweeps.n_estimators "fit time (ms)"', 'whole fragment: step 1', 1)

# 13
W, H = 1744, 640; rows = D['sweeps']['max_depth']; cats = ['2', '3', '5', '10', 'None']
y = lin(.89, .96, 540, 80); x = lin(0, 4, 640, 1490)
c, S = lchart(rows, 'max_depth', cats, cats[:-1] + ['No limit'], TM, SD, y, x, (.90, .92, .94, .96), lambda t: pct(t, 0), 570, 1540, 'Maximum tree depth', 540, 11, 11)
d2 = {m: S[m][0] for m in (ET, RF)}
ix = lin(.80, .96, 92, 372)
g = R(0, 46, 716, 544, SURF)
g2 = T(24, 98, 'At depth 2', 30, w=700) + T(24, 572, 'Axis 80% to 96%', 24, fill=MUTED)
for yy, head, key in ((240, 'Training (seed 42)', 'train acc (seed 42)'), (420, 'Test (mean of 20 seeds)', TM)):
    a, b = ix(d2[ET][key]), ix(d2[RF][key])
    g2 += T(24, yy - 74, head, 24, w=600) + P(f'M92 {yy}H372', GRID, 2) + P(f'M{f(a)} {yy}H{f(b)}', INK, 4) + mm(ET, a, yy, 11) + mm(RF, b, yy, 11) + T(a - 22, yy + 9, pct(d2[ET][key]), 26, 'end', 'var(--et)', 700, halo=SURF) + T(b + 22, yy + 9, pct(d2[RF][key]), 26, fill='var(--rf)', w=700, halo=SURF)
g2 += T(ix(d2[ET]['train acc (seed 42)']) + 12, 280, ET, 24, 'end', 'var(--et)') + T(ix(d2[RF]['train acc (seed 42)']) - 12, 280, RF, 24, fill='var(--rf)')
s = G(g, 1) + T(570, 30, 'Test accuracy, mean ± 1 sd over 20 seeds', 28, w=700) + c + G(g2, 1)
for m, dy in ((ET, -12), (RF, 8)): s += T(1556, y(S[m][-1][TM]) - 4 + dy, m, 26, fill=COL[m], w=700) + T(1556, y(S[m][-1][TM]) + 26 + dy, pct(S[m][-1][TM]), 26)
s += T(1540, 612, 'Axis starts at 89%', 24, 'end', MUTED) + G(T(x(2) + 50, y(.9545), 'From depth 5 the order reverses here.', 26, w=700), 2)
emit('slide13-depth', W, H, f'Test accuracy by maximum depth. At depth 2 Extra Trees {pct(d2[ET][TM])}, Random Forest {pct(d2[RF][TM])}; training {pct(d2[ET]["train acc (seed 42)"])} and {pct(d2[RF]["train acc (seed 42)"])}. From depth 5 Extra Trees is ahead', s,
     'sweeps.max_depth "test mean (20 seeds)", "test sd", depth 2 "train acc (seed 42)"', 'entry: chart; step 1: shaded depth 2 and inset; step 2: line about depth 5 (included in the SVG)')

# 14
W, H = 700, 600; rows = D['sweeps']['max_features']; cats = ['1', '2', 'sqrt']
y = lin(.90, .94, 500, 70); x = lin(0, 2, 170, 590)
c, S = lchart(rows, 'max_features', cats, ['1', '2', '“sqrt”'], TM, SD, y, x, (.90, .91, .92, .93, .94), lambda t: pct(t, 0), 96, 690, 'max_features', 500, 16, 11, False)
assert all(S[m][0][TM] == S[m][2][TM] and S[m][0][SD] == S[m][2][SD] for m in S)
s = T(0, 30, '2 features', 30, w=700) + T(690, 30, 'mean ± 1 sd, 20 seeds', 24, 'end', MUTED) + c
s += T(x(0) + 8, y(S[ET][0][TM]) + 9, pct(S[ET][0][TM]), 26, fill=COL[ET], w=700) + T(x(0) + 42, y(S[RF][0][TM]) + 9, pct(S[RF][0][TM]), 26, fill=COL[RF], w=700)
s += T(x(1) - 36, y(S[ET][1][TM]) + 2, pct(S[ET][1][TM]), 26, 'end', COL[ET], 700, halo=WHITE) + T(x(1) + 42, y(S[RF][1][TM]) + 16, pct(S[RF][1][TM]), 26, fill=COL[RF], w=700)
s += T(x(0) - 50, y(.9065), ET, 26, fill=COL[ET], w=700) + mm(ET, x(0) - 66, y(.9065) - 9, 9) + T(x(1) + 30, y(.9065), RF, 26, fill=COL[RF], w=700) + mm(RF, x(1) + 10, y(.9065) - 9, 8)
s += T(96, 572, 'Axis starts at 90%', 24, fill=MUTED)
by = y(.9355)
s += G(P(f'M{f(x(0))} {f(by + 22)}V{f(by)}H{f(x(2))}V{f(by + 22)}', INK, 3) + R(x(1) - 186, by - 16, 372, 32, WHITE) + T(x(1), by + 8, '“sqrt” = 1, identical results', 26, 'middle', w=700), 1)
emit('slide14-two-features', W, H, '2 features: accuracy for max_features 1, 2 and sqrt; sqrt equals 1 so the results are identical', s, 'sweeps.max_features "test mean (20 seeds)", "test sd"', 'entry: chart; step 1: bracket')
W = 990; rows = D['high_dim']; cats = sorted({r['max_features'] for r in rows}); y = lin(.76, .88, 500, 70); x = lin(0, len(cats) - 1, 150, 740)
c, S = lchart(rows, 'max_features', cats, [str(q) for q in cats], 'CV mean', 'CV sd', y, x, (.76, .80, .84, .88), lambda t: pct(t, 0), 96, 785, 'max_features', 500, 10)
s = T(0, 30, 'Separate dataset: 20 features', 30, w=700) + T(980, 30, 'mean ± 1 sd, 10 folds', 24, 'end', MUTED) + c
for m in (ET, RF): s += T(800, y(S[m][-1]['CV mean']) - 2, m, 26, fill=COL[m], w=700) + T(800, y(S[m][-1]['CV mean']) + 30, pct(S[m][-1]['CV mean']), 26)
s += T(96, 572, 'Axis starts at 76%', 24, fill=MUTED)
emit('slide14-twenty-features', W, H, '20 features: cross-validated accuracy by max_features. Extra Trees ' + ', '.join(pct(q['CV mean']) for q in S[ET]) + '; Random Forest ' + ', '.join(pct(q['CV mean']) for q in S[RF]), s, 'high_dim "CV mean", "CV sd" (5-fold CV repeated twice = 10 folds; points equally spaced)', 'whole fragment: step 2', 2)

# ---------- 15 ----------
W, H = 1040, 620; x = lin(-.5, 1.5, 370, 1010); z0 = x(0)
pr = [D['paired'][q] for q in ('Defaults: Extra Trees - Random Forest', 'Both without bootstrap, max_features=1', 'Both with bootstrap, max_features=1')]; nm = [('Defaults', '(bootstrap differs)'), ('Both without', 'bootstrap'), ('Both with', 'bootstrap')]
s = T(z0 - 18, 34, '◀ Random Forest ahead', 26, 'end', COL[RF], 700) + T(z0 + 18, 34, 'Extra Trees ahead ▶', 26, fill=COL[ET], w=700)
for t in (-.5, .5, 1, 1.5): s += P(f'M{f(x(t))} 62V520', GRID, 2) + T(x(t), 554, num(t, 1), 24, 'middle', MUTED)
s += T(z0, 554, '0', 26, 'middle', w=700) + T(690, 600, 'Accuracy difference, percentage points', 24, 'middle', MUTED) + P(f'M{f(z0)} 10V522', INK, 6)
def row(i):
    p = pr[i]; yy = 148 + 150 * i; v, l, h = p['mean difference (pp)'], p['95% CI low'], p['95% CI high']; m = ET if v > 0 else RF; cc = COL[m]
    r = T(0, yy - 22, nm[i][0], 28, w=700) + T(0, yy + 12, nm[i][1], 28, w=700) + T(0, yy + 46, f'Extra Trees ahead: {p["sets where first wins"]} of {p["of"]} sets', 24, fill=MUTED)
    r += P(f'M{f(x(l))} {yy}H{f(x(h))}M{f(x(l))} {yy - 13}v26M{f(x(h))} {yy - 13}v26', cc, 5) + mm(m, x(v), yy, 11)
    tx, an = (x(h) + 18, 'start') if v > 0 and x(h) < 780 else (x(l) - 18, 'end') if v > 0 else (z0 + 22, 'start')
    return r + T(tx, yy + 4, pp(v), 38, an, cc, 700, halo=WHITE) + T(tx, yy + 36, f'{pp(l)} to {pp(h)}', 24, an, MUTED, halo=WHITE)
emit('slide15-intervals', W, H, 'Extra Trees minus Random Forest accuracy, percentage points, with 95 percent confidence intervals: ' + '; '.join(f'{" ".join(a)} {pp(p["mean difference (pp)"])}' for a, p in zip(nm, pr)),
     G(s + row(0), 2) + G(row(1) + row(2), 3), 'paired[*] mean difference (pp), 95% CI low/high, sets where first wins, of', 'step 2: axis, zero line and Defaults row; step 3: the two like-for-like rows')
s = ''
for i, (ttl, key, cats) in enumerate((('Trees', 'n_estimators', ['10', '50', '100', '300']), ('Depth', 'max_depth', ['2', '3', '5', '10', 'None']), ('Features', 'max_features', ['1', '2']))):
    x0 = 228 * i; y = lin(.91, .95, 166, 56); x = lin(0, len(cats) - 1, x0 + 14, x0 + 190); S = series(D['sweeps'][key], key, cats)
    s += T(x0, 26, ttl, 26, w=700) + P(f'M{x0} 180H{x0 + 204}', INK, 2) + T(x0 + 4, 208, cats[0], 22, fill=MUTED) + T(x0 + 204, 208, cats[-1].replace('None', 'no limit'), 22, 'end', MUTED)
    for m in (RF, ET): s += P('M' + 'L'.join(f'{f(x(j))} {f(y(q[TM]))}' for j, q in enumerate(S[m])), COL[m], 5) + mm(m, x(len(cats) - 1), y(S[m][-1][TM]), 6)
s += T(0, 246, 'Test accuracy, one shared scale (axis cropped)', 22, fill=MUTED)
emit('slide15-sparklines', 664, 254, 'Recall of slides 12 to 14: test accuracy by number of trees, depth and features for both models', s, 'sweeps.* "test mean (20 seeds)" ("sqrt" omitted, identical to 1)', 'whole fragment: step 1', 1)
h = '<table class="viz-table" id="slide15-table" style="width:664px;border-collapse:collapse;font-size:26px;font-variant-numeric:tabular-nums">\n<caption style="text-align:start;font-weight:700;padding-bottom:10px">One split, ' + str(N) + ' test points</caption>\n'
td = 'padding:8px 10px;text-align:end;border-top:2px solid rgba(17,24,32,.28)'
h += f'<thead><tr><td></td><th scope="col" style="{td};color:var(--et)">{ET}</th><th scope="col" style="{td};color:var(--rf)">{RF}</th></tr></thead>\n<tbody>\n'
for lab, key in (('Accuracy', 'test accuracy'), ('Precision', 'precision'), ('Recall', 'recall'), ('F1', 'F1'), ('Errors', 'test errors')):
    v = [str(bl[m][key]) if key == 'test errors' else pct(bl[m][key]) for m in (ET, RF)]
    h += f'<tr><th scope="row" style="{td};text-align:start;font-weight:400">{lab}</th>' + ''.join(f'<td style="{td}">{q}</td>' for q in v) + '</tr>\n'
(OUT / 'slide15-table.html').write_text(h + '</tbody></table>\n'); DOCS.append(('slide15-table.html', 15, '664 x ~310', 'baseline[*] test accuracy, precision, recall, F1, test errors', 'on entry'))

# ---------- 16 ----------
A, B, M = 290, 1454, 872
s = P(f'M{A} 60H{B}', INK, 8) + P(f'M{M} 60V330M{M - 130} 330H{M + 130}', INK, 8) + f'<path d="M{M} 34l26 46h-52z" style="fill:{INK}"/>'
for q in (A, B): s += P(f'M{q} 60V92M{q - 190} 238V92H{q + 190}V238', INK, 3) + P(f'M{q - 220} 240H{q + 220}', INK, 8)
s += G(R(A - 150, 144, 300, 92, 'var(--et)') + T(A, 201, 'lower variance', 32, 'middle', WHITE, 700))
s += G(R(B - 150, 144, 300, 92, INK) + T(B, 201, 'more bias', 32, 'middle', WHITE, 700), 1) + G(T(M, 376, 'dataset and settings', 30, 'middle', w=700), 2)
emit('slide16-balance', 1744, 392, 'Balance scale: lower variance on the left pan, more bias on the right pan, resting on the dataset and settings', s, 'diagram, no data; pans centred at x = 290 and 1454, pivot at 872', 'entry: scale and left pan; step 1: right pan; step 2: pivot label')

# ---------- docs ----------
md = ['# Visuals for slides 1-16', '', 'Generated by `source/tools/make_visuals.py` from `notebook/results/`. Edit the script, not the fragments.', '',
      '- Inline each `.svg` in its slide (inside `.slide`, so the theme fonts apply) at the stated pixel size. Text sizes assume 1:1.',
      '- First storyline build = visible on entry (no `data-step`). Build n = `data-step="n-1"`. Put matching numbers on the HTML copy.',
      '- Groups use `data-anim="fade"`. Do not switch dashed lines to `draw`.',
      '- Error bars: 1 standard deviation over 20 seeds on slides 12-14 left; over 10 cross-validation folds on slide 14 right; 95% confidence intervals on slide 15.',
      '- Slide 10: the boundary maps use the default settings (Random Forest with bootstrap); the measured bars use no bootstrap in both models.',
      '- Cropped accuracy axes say where they start. Rounding is half up at the decimals shown, except slide 15: the Defaults mean is stored as -0.20499999999999963 and is shown as −0.20, as in the storyline.', '',
      '| Fragment | Slide | Size (px) | Data | Builds |', '|---|---|---|---|---|'] + [f'| `{a}` | {b} | {c} | {d.replace("|", "/")} | {e} |' for a, b, c, d, e in DOCS]
(ROOT / 'source/tools/VISUALS.md').write_text('\n'.join(md) + '\n')
for p in sorted(OUT.iterdir()): print(f'{p.stat().st_size / 1024:6.1f} KB  {p.name}')

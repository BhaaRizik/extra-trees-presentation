# Partition: design system

A tree cuts a plane into rectangles, and so does every slide. Regions run to the slide edge and touch; 5 px cut lines divide them. No floating cards, shadows, rounded corners or gradients.

## Slide to layout

| Slide | File | Layout | Regions | Fragments to paste |
|---|---|---|---|---|
| 1 | `01-title.html` | `title` | Region of a real tree holds the title | `slide01-partition.svg` |
| 2 | `02-generalization.html` | `split-plot` | Text rail 640 + full-bleed plot | `slide02-scatter.svg` |
| 3 | `03-ensemble.html` | `diagram-pair` | Tree 1042, ensemble 878 | `slide03-tree.svg`, `slide03-vote.svg` |
| 4 | `04-random-forest.html` | `steps-4` | Four columns; step 3 tinted | `slide04-flow.svg` |
| 5 | `05-extra-trees.html` | `loop` | Rail, 2x2 node loop, return strip, exit | `slide05-loop.svg` |
| 6 | `06-compare.html` | `compare` | Two charts, then a table: cut where methods differ, whole where they agree | `slide06-rf-search.svg`, `slide06-et-draw.svg` |
| 7 | `07-thresholds.html` | `plot-pair` | Full-width pair of plots, tall foot with the definition | `slide07-splits.svg` |
| 8 | `08-gini.html` | `worked` | Formula and child regions left; points and weighted result right | `slide08-points.svg` |
| 9 | `09-diversity.html` | `twin` | Two charts; definition and ink statement with a shifted cut | `slide09-correlation.svg`, `slide09-accuracy.svg` |
| 10 | `10-bias-variance.html` | `gallery` | Formula and definitions, boundary maps, measured bars | `slide10-boundaries.svg`, `slide10-measured.svg` |
| 11 | `11-fair-split.html` | `matrices` | Strip, matrix, 120 squares, matrix | none (HTML) |
| 12 | `12-trees.html` | `chart-strip` | Chart, small chart, neutral strip with the numbers | `slide12-accuracy.svg`, `slide12-time.svg` |
| 13 | `13-depth.html` | `chart-open` | No cut under the title; wide chart over two statements | `slide13-depth.svg` |
| 14 | `14-features.html` | `chart-pair` | Definition strip, charts 816 and 1104 | `slide14-two-features.svg`, `slide14-twenty-features.svg` |
| 15 | `15-results.html` | `evidence` | Table and recall charts 780, main chart 1140 | `slide15-sparklines.svg`, `slide15-intervals.svg` |
| 16 | `16-answer.html` | `verdict` | Balance diagram, 3 regions, closing band | `slide16-balance.svg` |
| 17 | `17-takeaways.html` | `takeaways` | Blue title region, 2x3 regions, Questions | tree crop, six icons |
| 18 | `18-references.html` | `refs` | Rail + ruled list | none (HTML) |

No layout repeats. Put the file names above in `source/slides/`; they sort in deck order.

## How a slide is built

`<section class="slide" id data-layout>` > one `<div class="cells l-LAYOUT">` > regions. `aside.notes` goes after `.cells`.

- The layout class sets every column and row. Do not add widths or heights to regions.
- Keep the region classes (`a`, `b`, `rail`, `main`...): they place the region in the grid.
- `data-step` sits on the region, so its cut line arrives with it. The numbers follow the builds in `storyline.md`, with the first build visible on entry. One change: on slide 15 the limit line arrives with the last two rows.
- Copy in the skeletons is the storyline copy, shortened in places to fit the word budget. Check facts against `storyline.md`; replace the notes line with its notes.

## Visuals

Visuals come from `source/tools/fragments/` (see `source/tools/VISUALS.md`). Paste file contents inline. An SVG loaded through `<img>` cannot use the deck fonts.

- `<!-- FRAGMENT name.svg -->`: replace with the whole file. Regions are sized for it at 1:1, so do not scale it.
- `<!-- ART name.svg #n viewBox ... -->` (slides 4 and 5): the text, numbers and arrows are HTML; only the small drawing comes from the fragment. Write `<svg viewBox="..." preserveAspectRatio="xMinYMid meet" aria-hidden="true">` and paste the children of step n's inner `<g transform="translate(...)">`. Leave out the group's own transform.
- `<!-- PLOT 72x72 ICON -->` (slide 17): one small glyph, see Rules.
- Image paths in a slide resolve from `source/slides/`. In `slide10-boundaries.svg` change `assets/...` to `../assets/...`, or the build fails.
- Not used, because the skeleton has an HTML version: `slide08-weighting`, `slide11-*`, `slide15-table`.
- Fragments carry their own `data-step`. The steps in the skeletons already match them.
- The QA keyboard check presses the arrow key 54 times. The deck uses exactly 54 moves, so a new build step must replace an old one, or QA reports a false critical error.

SVG helpers: `.c0` circle, `.c1` triangle, `.hollow0`/`.hollow1` test points, `.cand` dashed candidate line, `.cut` kept line, `.et` Extra Trees text, `.b` bold, `.big` 30 px bold, `.mi` math italic. SVG text defaults to 24 px.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--pa-bg`, `--pa-surface` | #FFFFFF, #EEF1F4 | canvas; neutral region |
| `--pa-text`, `--pa-text-muted` | #111820, #48535F | text and cut lines; notes and sources |
| `--class0`, `--class0-field` | #1B4F9C, #CFE0F6 | class 0: circle |
| `--class1`, `--class1-field`, `--class1-solid` | #B84E00, #FFDDB8, #F28C28 | class 1: triangle; solid only on slides 1 and 17 |
| `--et`, `--et-field` | #7C0340, #F3D9E3 | Extra Trees: filled square in line charts |
| `--rf`, `--rf-field`, `--rf-solid` | #2D7E86, #D3E9EB, #236A72 | Random Forest: hollow diamond; `--rf-solid` for text and headers |
| `--ink-field` | #111820 | closing statement, error cells |
| `--cut`, `--rule` | 5px, 2px solid 28% ink | cut between regions; minor divider |
| `--pa-chart-1..8` | et, rf, class0, class1, ink, muted, orange, grey | ECharts order |

Text contrast: ink on every field is above 12:1; muted on `--pa-surface` 6.9:1; white on `--rf-solid` 6.2:1. `--rf` on a tint is below 4:1, so write Random Forest text in `--rf-solid`.

## Type

IBM Plex Sans 400/600/700; Source Serif 4 for formulas only (`.math`).

| Role | Size | Class |
|---|---|---|
| Slide 1 title | 106 + 50 | `.hero`, `.q` |
| Slide title | 54 bold | `h2` |
| Measured value | 84 or 60 | `.stat`, `.stat.md` |
| Region heading | 38 semibold | `.h3` |
| Statement | 34 semibold | `.lead` |
| Body | 30 | `p` |
| Secondary body, strip, table | 26 to 28 | `.small`, `.chart-title`, `.strip`, `.metrics` |
| Labels, kicker, notes | 24 (floor) | `.kicker`, `.note`, `.tag`, SVG text |
| Source, page number | 20 | `.source`, `.page-num` |
| Formula | 46 or 40 | `.formula`, `.formula.sm` |

Formula subscripts are the only text below the floor (20 px or more).

## Components

- **Anchors:** `.head` > `.kicker` + `h2` starts 88 px from the left and 44 px from the top on every content slide. `.foot` > `.page-num` + `.source` sits bottom left. The kicker names the section: Question, Algorithm, Example, Experiment, Answer, Sources.
- **Title bands:** one line on slides 3, 6, 7, 9 to 13; two lines on 4, 8, 14, 15, 16. A longer title on a one-line slide will cross the cut line.
- **Cuts:** `.cut-l`, `.cut-t` (5 px), `.rule-l`, `.rule-t` (2 px). Put them on the region right of or below the line.
- **Regions:** `.first` for a region on the left edge, `.mid` to centre vertically, `.bleed` for no padding, `.push` to pin a child to the bottom.
- **Fields:** tints `.f-et .f-rf .f-c0 .f-c1 .f-grey`; solids with white text `.s-et .s-rf .s-c0 .s-ink`.
- **Formulas:** fraction = `<span class="frac"><span>3</span><span>10</span></span>`. Symbols = `dl.defs`; add `dt.w` for a word instead of a symbol.
- **Tables:** `table.metrics` (slide 15); `.l-compare` with `.lab`, `.hd`, `.v`, `.same` (slide 6).
- **Confusion matrix:** `.cm` with `.ok0`, `.ok1`, `.err`. Rows are the true class.
- **Squares:** `.squares` holds 120 `<i>`; 8 `.both` (both wrong) and 2 `.on` (only Extra Trees correct). Sorted by group, not by point.
- **Steps:** `.num`, `.art`, `.h3`, `.arrow` with `.on-l .on-r .on-t .on-b` to sit on a cut.
- **Tags:** `.tag.dash` = random, `.tag.solid` = searched. The same code as dashed candidate and solid kept lines.
- **Text in a coloured cell** needs its own inner element (`<span>` or `<b>`), as in the skeletons. Otherwise the QA contrast check samples the neighbouring region and reports a false failure.

## Expected QA notes

The specimen built from these skeletons passes with no critical findings. Two major contrast notes remain on slide 7 (0.47 and 0.325). They are false: that fragment stacks a dark label under its white highlighted copy. Word-count notes include axis ticks and table cells.

## Rules

- A colour keeps its one meaning. Never use Extra Trees maroon as a general accent.
- Motion: `subtle`, `fade`. Use `data-anim="draw"` on cut lines inside plots only.
- No images or stock icons. Slide 17 icons are small partitions or tree glyphs with `stroke="currentColor"`, width 5.
- Slide 17 tree: copy the contents of the slide 1 SVG into `<svg viewBox="680 150 1240 891" preserveAspectRatio="xMidYMid slice">`. The crop keeps blue under the page number.
- Slide 1 leaves out the second question line from the storyline, because the subtitle already asks it.

## Skeletons

### 01-title.html: title

```html
<section class="slide s-title" id="title" data-layout="title" style="padding:0">
<div class="pa-fill" aria-hidden="true"><!-- FRAGMENT slide01-partition.svg --></div>
<h1 class="abs" style="left:88px;top:248px;width:640px;color:#fff"><span class="hero">Extremely Randomized Trees:</span><span class="q">Can More Randomness Improve Generalization?</span></h1>
<p class="abs" style="left:88px;bottom:148px;color:#fff;font-size:28px;font-weight:600;white-space:nowrap">Algorithm · Example · Experiment · Answer</p>
<p class="abs source" style="left:88px;bottom:52px;width:600px;color:#fff;line-height:1.3">Geurts, Ernst &amp; Wehenkel (2006) [W1]. Background: one real tree from our Extra Trees forest, 280 training points.</p>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 02-generalization.html: split-plot

```html
<section class="slide" id="generalization" data-layout="split-plot">
<div class="cells l-split-plot">
<div class="rail">
<header class="head"><p class="kicker">Question</p><h2>A classifier is judged on points it has never seen</h2></header>
<div class="body">
<div class="stack" style="margin-top:40px"><p class="h3">Classification</p><p>Assign a class to a new sample.</p></div>
<div class="stack" style="margin-top:52px" data-step="1"><p class="h3">Generalization</p><p>Perform well on unseen data, not only on the training set.</p></div>
 </div>
<footer class="foot"><span class="page-num">2</span><p class="source">Our notebook, sections A and C; make_moons, 400 samples, noise 0.25</p></footer>
</div>
<div class="cell bleed cut-l"><!-- FRAGMENT slide02-scatter.svg --></div>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 03-ensemble.html: diagram-pair

```html
<section class="slide" id="ensemble" data-layout="diagram-pair">
<div class="cells l-diagram-pair">
<header class="head"><p class="kicker">Algorithm</p><h2>An ensemble combines many imperfect trees into one prediction</h2></header>
<div class="cell first cut-t"><p class="h3">One tree asks simple questions</p><!-- FRAGMENT slide03-tree.svg --></div>
<div class="cell cut-t cut-l" data-step="2"><p class="h3">An ensemble combines several models</p><!-- FRAGMENT slide03-vote.svg -->
<dl class="defs" style="font-size:28px"><dt class="w">Classification</dt><dd>majority vote</dd><dt class="w">Regression</dt><dd>average</dd></dl></div>
<footer class="foot"><span class="page-num">3</span><p class="source">Standard definitions; illustration</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 04-random-forest.html: steps-4

```html
<section class="slide" id="random-forest" data-layout="steps-4">
<div class="cells l-steps-4">
<header class="head"><p class="kicker">Algorithm</p><h2>Random Forest randomizes the data and the features, then searches for thresholds</h2></header>
<div class="cell cut-t first"><p class="num">1</p><div class="art"><!-- ART slide04-flow.svg #1 viewBox 0 0 372 260 --></div><p class="h3">Bootstrap sample</p><p class="small" style="margin-top:12px;min-height:104px">Draw training points with replacement (default)</p><p class="tag dash" style="margin-top:20px">random</p></div>
<div class="cell cut-t rule-l" data-step="1"><span class="arrow on-l"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></span><p class="num">2</p><div class="art"><!-- ART slide04-flow.svg #2 viewBox 0 0 372 260 --></div><p class="h3">Random features</p><p class="small" style="margin-top:12px;min-height:104px">At each node, pick a random subset of features</p><p class="tag dash" style="margin-top:20px">random</p></div>
<div class="cell cut-t cut-l f-rf" data-step="2"><span class="arrow on-l"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></span><p class="num">3</p><div class="art"><!-- ART slide04-flow.svg #3 viewBox 0 0 372 260 --></div><p class="h3">Search</p><p class="small" style="margin-top:12px;min-height:104px">Search candidate split points; keep the best</p><p class="tag solid" style="margin-top:20px"><span>searched</span></p></div>
<div class="cell cut-t cut-l" data-step="3"><span class="arrow on-l"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></span><p class="num">4</p><div class="art"><!-- ART slide04-flow.svg #4 viewBox 0 0 372 260 --></div><p class="h3">Combine</p><p class="small" style="margin-top:12px;min-height:104px">Combine all trees</p><p style="margin-top:20px;height:46px" aria-hidden="true"></p></div>
<footer class="foot"><span class="page-num">4</span><p class="source">scikit-learn RandomForestClassifier and Ensemble methods documentation, v1.10.0 [W3, W4]</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 05-extra-trees.html: loop

```html
<section class="slide" id="extra-trees" data-layout="loop">
<div class="cells l-loop">
<div class="rail">
<header class="head"><p class="kicker">Algorithm</p><h2>Extra Trees also draws its thresholds at random, then keeps the best</h2></header>
<div class="body"><div class="stack" style="margin-top:36px"><p class="num">1</p><p class="h3">Use the full training set (default)</p></div>
<p class="lead push t-et" data-step="2">Random candidates, not a blind choice.</p></div>
<footer class="foot"><span class="page-num">5</span><p class="source">Geurts et al. (2006), Table 1 [W1]; scikit-learn docs v1.10.0 [W2, W4]</p></footer>
</div>
<div class="cell a cut-l" data-step="1"><span class="arrow on-l"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></span><p class="num">2</p><div class="art"><!-- ART slide05-loop.svg #2 viewBox 0 0 232 156 --></div><p class="h3">Pick random features</p></div>
<div class="cell b rule-l s-et" data-step="1"><span class="arrow on-l"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></span><p class="num">3</p><div class="art"><!-- ART slide05-loop.svg #3 viewBox 0 0 232 156 --></div><p class="h3">Draw one random threshold per feature</p></div>
<div class="cell c rule-t rule-l" data-step="2"><span class="arrow on-t"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7"/></svg></span><p class="num">4</p><div class="art"><!-- ART slide05-loop.svg #4 viewBox 0 0 232 156 --></div><p class="h3">Score each split</p></div>
<div class="cell d cut-l rule-t" data-step="2"><span class="arrow on-r"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H4M11 5l-7 7 7 7"/></svg></span><p class="num">5</p><div class="art"><!-- ART slide05-loop.svg #5 viewBox 0 0 232 156 --></div><p class="h3">Keep the best</p></div>
<div class="cell ret cut-l cut-t f-grey" data-step="3"><span class="arrow on-t" style="left:25%"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7"/></svg></span><p class="num" style="margin-top:-6px">6</p><svg style="position:absolute;left:116px;top:28px;width:68px;height:68px" viewBox="0 0 96 96" fill="none" stroke="#111820" stroke-width="7" aria-hidden="true"><path d="M78 30V80H14V30h42M42 12l18 18-18 18"/></svg><p class="h3" style="margin-top:14px">Repeat in each child node until a stopping rule</p><p class="small" style="margin-top:6px">For example: the leaf is pure, so it holds one class.</p></div>
<div class="cell out cut-l" data-step="3"><span class="arrow on-l" style="top:930px"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></span><p class="num push">7</p><div class="art" style="flex:none;height:150px;margin:8px 0"><!-- ART slide05-loop.svg #7 viewBox 0 0 232 156 --></div><p class="h3">Combine trees</p></div>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 06-compare.html: compare

```html
<section class="slide" id="compare" data-layout="compare">
<div class="cells l-compare">
<header class="head"><p class="kicker">Algorithm</p><h2>The core difference is how each method picks a threshold</h2></header>
<div class="cell first ca cut-t" data-step="1" style="padding-block:0"><!-- FRAGMENT slide06-rf-search.svg --></div><div class="cell cb cut-t cut-l" data-step="2" style="padding-block:0"><!-- FRAGMENT slide06-et-draw.svg --></div>
<div class="lab cut-t"></div><div class="hd rf s-rf cut-t"><span>Random Forest</span></div><div class="hd et s-et cut-t cut-l"><span>Extra Trees</span></div>
<div class="lab">Threshold</div>
<div class="v rf f-rf"><p><b>Searched:</b> best candidate</p></div><div class="v et f-et cut-l"><p><b>Random:</b> best of the draws</p></div>
<div class="lab rule-t">Bootstrap default</div>
<div class="v rf f-rf rule-t"><p><b>Yes</b></p></div><div class="v et f-et cut-l rule-t"><p><b>No</b></p></div>
<div class="lab cut-t">Many trees</div><div class="same cut-t"><p>Yes, both</p></div>
<div class="lab rule-t">Feature subset</div><div class="same rule-t"><p>Yes, both: random at every split</p></div>
<div class="lab rule-t">Combining trees</div><div class="same rule-t"><p>Majority vote; scikit-learn averages class probabilities</p></div>
<footer class="foot rule-t"><span class="page-num">6</span><p class="source">Geurts et al. (2006) [W1]; scikit-learn docs v1.10.0 [W2–W4]. Charts: our notebook, section B.</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 07-thresholds.html: plot-pair

```html
<section class="slide" id="thresholds" data-layout="plot-pair">
<div class="cells l-plot-pair">
<header class="head"><p class="kicker">Example</p><h2>The same points split well or badly, depending on the threshold</h2></header>
<div class="cell bleed plot" data-qa-allow-overlap><!-- FRAGMENT slide07-splits.svg --></div>
<div class="def cut-t"><p><b>Threshold:</b> a numeric boundary on one feature</p><p>Illustration: scikit-learn draws one threshold per feature</p></div>
<footer class="foot"><span class="page-num">7</span><p class="source">Our notebook, section B (280 training points). Weighted Gini: lower is better.</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 08-gini.html: worked

```html
<section class="slide" id="gini" data-layout="worked">
<div class="cells l-worked">
<header class="head"><p class="kicker">Example</p><h2>Gini impurity turns “good split” into one number: lower is better</h2></header>
<div class="cell first f1 cut-t mid">
<p class="math formula lg" data-qa-allow-overlap>Gini = 1 − ∑<sub><i>k</i></sub> <i>p</i><sub><i>k</i></sub><span style="margin-left:-.42em;position:relative;top:-.5em;font-size:.62em">2</span></p>
<dl class="defs" style="margin-top:36px;font-size:28px"><dt>p<sub>k</sub></dt><dd>share of class <i class="math">k</i> in the node</dd><dt>K</dt><dd>number of classes, <span class="math"><i>k</i> = 1…<i>K</i></span></dd><dt>N, N<sub>L</sub>, N<sub>R</sub></dt><dd>points in the node, going left, going right</dd></dl></div>
<div class="cell first l cut-t f-c0" data-step="2"><p class="chart-title">Left: pure</p><p class="small">3 of class 0</p><p class="legend" style="margin-top:28px"><svg viewBox="0 0 26 26" aria-hidden="true"><circle class="c0" cx="13" cy="13" r="10"/></svg><svg viewBox="0 0 26 26" aria-hidden="true"><circle class="c0" cx="13" cy="13" r="10"/></svg><svg viewBox="0 0 26 26" aria-hidden="true"><circle class="c0" cx="13" cy="13" r="10"/></svg></p><p class="stat push">0<small>Gini</small></p></div>
<div class="cell r cut-t rule-l f-grey" data-step="2"><p class="chart-title">Right: mixed</p><p class="small">2 of class 0, 5 of class 1</p><p class="legend" style="margin-top:28px"><svg viewBox="0 0 26 26" aria-hidden="true"><circle class="c0" cx="13" cy="13" r="10"/></svg><svg viewBox="0 0 26 26" aria-hidden="true"><circle class="c0" cx="13" cy="13" r="10"/></svg><svg viewBox="0 0 26 26" aria-hidden="true"><path class="c1" d="M13 2l12 21H1z"/></svg><svg viewBox="0 0 26 26" aria-hidden="true"><path class="c1" d="M13 2l12 21H1z"/></svg><svg viewBox="0 0 26 26" aria-hidden="true"><path class="c1" d="M13 2l12 21H1z"/></svg><svg viewBox="0 0 26 26" aria-hidden="true"><path class="c1" d="M13 2l12 21H1z"/></svg><svg viewBox="0 0 26 26" aria-hidden="true"><path class="c1" d="M13 2l12 21H1z"/></svg></p><p class="stat push">0.408<small>Gini</small></p></div>
<div class="cell f2 mid cut-t cut-l" data-step="3"><p class="math formula sm">Gini<sub>split</sub> = <span class="frac"><span><i>N</i><sub>L</sub></span><span><i>N</i></span></span> Gini<sub>L</sub> + <span class="frac"><span><i>N</i><sub>R</sub></span><span><i>N</i></span></span> Gini<sub>R</sub></p>
<p class="math formula" style="margin-top:28px"><span class="frac"><span>3</span><span>10</span></span> · 0 + <span class="frac"><span>7</span><span>10</span></span> · 0.408 = <b class="t-et">0.286</b></p><p class="small" style="margin-top:28px">Before the split: 0.500</p></div>
<div class="cell bleed plot cut-l" data-step="1"><!-- FRAGMENT slide08-points.svg --></div>
<footer class="foot"><span class="page-num">8</span><p class="source">Standard definition; example: our notebook, section B (10 training points)</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 09-diversity.html: twin

```html
<section class="slide" id="diversity" data-layout="twin">
<div class="cells l-twin">
<header class="head"><p class="kicker">Example</p><h2>Extra randomness can make trees less alike, but also weaker</h2></header>
<div class="cell first a cut-t"><p class="h3">Less alike</p><!-- FRAGMENT slide09-correlation.svg --></div>
<div class="cell b cut-t cut-l" data-step="1"><p class="h3">Weaker</p><!-- FRAGMENT slide09-accuracy.svg --></div>
<div class="cell first def cut-t mid f-grey"><p class="small"><b>Error correlation:</b> how strongly two trees’ errors coincide<br>(0 = unrelated, 1 = identical)</p></div>
<div class="cell say cut-l cut-t mid s-ink" data-step="2"><p class="lead">Diversity alone does not guarantee accuracy.</p></div>
<footer class="foot"><span class="page-num">9</span><p class="source">Our notebook, section F (average over 40 training sets); Ensemble methods docs v1.10.0 [W4]</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 10-bias-variance.html: gallery

```html
<section class="slide" id="bias-variance" data-layout="gallery">
<div class="cells l-gallery">
<header class="head"><p class="kicker">Example</p><h2>Averaging cuts variance; too much randomness adds bias</h2></header>
<div class="cell first f cut-t mid" style="padding-block:0"><p class="math formula" style="font-size:36px">Expected error ≈ Bias<span style="font-size:.62em;position:relative;top:-.5em">2</span> + Variance + Irreducible noise</p><p class="note" style="margin-top:10px">Conceptual: classification error is more nuanced.</p></div>
<div class="cell d cut-t rule-l mid" style="padding-block:0"><dl class="defs" style="font-size:24px;gap:2px 20px"><dt class="w">Bias</dt><dd>systematic error, misses the pattern</dd><dt class="w">Variance</dt><dd>sensitivity to the training sample</dd><dt class="w">Irreducible noise</dt><dd>overlap no model can remove</dd></dl></div>
<div class="cell first maps cut-t" data-qa-allow-overlap style="padding-block:0"><!-- FRAGMENT slide10-boundaries.svg --></div>
<div class="cell first bars cut-t" style="padding-block:0" data-step="3"><!-- FRAGMENT slide10-measured.svg --></div>
<footer class="foot"><span class="page-num">10</span><p class="source">Standard definition; measurements and boundaries: our notebook, sections D and F; [W4]</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 11-fair-split.html: matrices

```html
<section class="slide" id="fair-split" data-layout="matrices">
<div class="cells l-matrices">
<header class="head"><p class="kicker">Experiment</p><h2>On one fair split, the two models disagree on only 2 points</h2></header>
<div class="strip cut-t f-grey"><p><span>Same data</span></p><p><span>Same 70/30 stratified split</span></p><p><span>Same metrics</span></p><p><span>One setting changed at a time</span></p><p><span>Fixed seeds</span></p></div>
<div class="cell first cut-t" data-step="1"><p class="h3 t-et">Extra Trees</p><div class="cm" style="height:500px;margin-top:20px"><span></span><span class="ax">Predicted 0</span><span class="ax">Predicted 1</span><span class="ax row">True 0</span><span class="v ok0"><b>56</b></span><span class="v err"><b>4</b></span><span class="ax row">True 1</span><span class="v err"><b>4</b></span><span class="v ok1"><b>56</b></span></div><p class="lead push">8 errors, 93.3% correct</p></div>
<div class="cell cut-t cut-l" data-step="2"><p class="h3">120 test points</p><div class="squares" style="margin-top:32px" role="img" aria-label="120 test points; the models disagree on 2"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i class="both"></i><i class="both"></i><i class="both"></i><i class="both"></i><i class="both"></i><i class="both"></i><i class="both"></i><i class="both"></i><i class="on"></i><i class="on"></i></div>
<div class="legend" style="flex-direction:column;margin-top:26px"><span><i class="key" style="background:#C3CAD2"></i>110 both correct</span><span><i class="key" style="background:var(--pa-text-muted)"></i>8 both wrong</span><span><i class="key" style="background:var(--et)"></i><b>2 only Extra Trees correct</b></span></div><p class="lead push">2 disagreements in 120: not evidence of a winner</p></div>
<div class="cell cut-t cut-l" data-step="1"><p class="h3 t-rf">Random Forest</p><div class="cm" style="height:500px;margin-top:20px"><span></span><span class="ax">Predicted 0</span><span class="ax">Predicted 1</span><span class="ax row">True 0</span><span class="v ok0"><b>56</b></span><span class="v err"><b>4</b></span><span class="ax row">True 1</span><span class="v err"><b>6</b></span><span class="v ok1"><b>54</b></span></div><p class="lead push">10 errors, 91.7% correct</p></div>
<footer class="foot"><span class="page-num">11</span><p class="source">Our notebook, sections C and D; 100 trees, no depth limit, max_features “sqrt”, default bootstrap, seed 42</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 12-trees.html: chart-strip

```html
<section class="slide" id="trees" data-layout="chart-strip">
<div class="cells l-chart-strip">
<header class="head"><p class="kicker">Experiment</p><h2>Beyond about 50 trees, accuracy barely changes but training time grows</h2></header>
<div class="cell first a cut-t" style="padding-block:0"><!-- FRAGMENT slide12-accuracy.svg --></div>
<div class="cell b cut-t cut-l" style="padding-block:0" data-step="1"><!-- FRAGMENT slide12-time.svg --></div>
<div class="cell first c cut-t f-grey" style="flex-direction:row;align-items:center;gap:72px"><p class="h3">10 → 300 trees</p><div><p class="chart-title t-et">Extra Trees</p><p class="h3 pa-num">91.9% → 92.7%</p></div><div><p class="chart-title t-rf">Random Forest</p><p class="h3 pa-num">91.9% → 91.7%</p></div><p class="note" style="margin-inline-start:auto;max-width:300px">Spread = algorithm randomness only</p></div>
<footer class="foot"><span class="page-num">12</span><p class="source">Our notebook, experiment A; fixed split, default bootstrap. Times: one laptop, one thread, median of 7 fits. [W4]</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 13-depth.html: chart-open

```html
<section class="slide" id="depth" data-layout="chart-open">
<div class="cells l-chart-open">
<header class="head"><p class="kicker">Experiment</p><h2>At depth 2, Extra Trees fits worse on training and test data alike</h2></header>
<div class="cell first a" style="padding-block:0"><!-- FRAGMENT slide13-depth.svg --></div>
<div class="cell first cut-t mid f-grey" data-step="1"><p class="h3">Too shallow</p><p style="margin-top:8px">Underfitting, high bias</p></div>
<div class="cell cut-t cut-l mid" data-step="2"><p class="h3">Deep</p><p style="margin-top:8px">Single trees can have high variance</p></div>
<footer class="foot"><span class="page-num">13</span><p class="source">Our notebook, experiment B; fixed split, default bootstrap; training accuracy from seed 42</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 14-features.html: chart-pair

```html
<section class="slide" id="features" data-layout="chart-pair">
<div class="cells l-chart-pair">
<header class="head"><p class="kicker">Experiment</p><h2>With two features, max_features shifts accuracy by under one percentage point</h2></header>
<div class="strip def cut-t f-grey"><p><span>max_features: features considered at each split</span></p><p style="font-weight:400"><span>One feature: normally one random candidate. Two: keep the better.</span></p></div>
<div class="cell first cut-t" style="padding-inline-end:20px"><!-- FRAGMENT slide14-two-features.svg --></div>
<div class="cell cut-t cut-l" data-step="2"><!-- FRAGMENT slide14-twenty-features.svg --></div>
<footer class="foot"><span class="page-num">14</span><p class="source">Our notebook, experiment C and section G; default bootstrap. Right: 5-fold cross-validation repeated twice. [W2, W4]</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 15-results.html: evidence

```html
<section class="slide" id="results" data-layout="evidence">
<div class="cells l-evidence">
<header class="head"><p class="kicker">Experiment</p><h2>Isolated, random thresholds help; with defaults, Random Forest is slightly ahead</h2></header>
<div class="cell first t cut-t" style="padding-inline-end:28px;justify-content:center"><table class="metrics"><thead><tr><th style="color:var(--pa-text);font-size:26px">One split,<br>120 test points</th><th class="et"><span>Extra Trees</span></th><th class="rf"><span>Random Forest</span></th></tr></thead><tbody>
<tr><th>Accuracy</th><td>93.3%</td><td>91.7%</td></tr>
<tr><th>Precision</th><td>93.3%</td><td>93.1%</td></tr>
<tr><th>Recall</th><td>93.3%</td><td>90.0%</td></tr>
<tr><th>F1</th><td>93.3%</td><td>91.5%</td></tr>
<tr><th>Errors</th><td>8</td><td>10</td></tr>
</tbody></table></div>
<div class="cell first m cut-t" style="padding-inline-end:20px" data-step="1"><!-- FRAGMENT slide15-sparklines.svg --></div>
<div class="cell main cut-t cut-l" style="padding-block:24px 0"><p class="chart-title">Extra Trees minus Random Forest, 40 training sets</p><!-- FRAGMENT slide15-intervals.svg --></div>
<div class="cell say cut-l cut-t mid s-ink" data-step="3"><p class="lead">One synthetic dataset: no universal winner.</p></div>
<footer class="foot"><span class="page-num">15</span><p class="source">Notebook sections D–F; 95% confidence intervals, 10,000 test points</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 16-answer.html: verdict

```html
<section class="slide" id="answer" data-layout="verdict">
<div class="cells l-verdict">
<header class="head"><p class="kicker">Answer</p><h2>Potentially yes: extra randomness can improve generalization, but at a price</h2></header>
<div class="cell first scale cut-t" style="padding-block:0"><!-- FRAGMENT slide16-balance.svg --></div>
<div class="cell first cut-t"><p class="h3">It can help</p><p style="margin-top:14px">Less alike trees, lower variance: <b>+0.58 to +1.79 points</b> without bootstrap</p></div>
<div class="cell cut-t cut-l f-grey" data-step="2"><p class="h3">It depends</p><p style="margin-top:14px">Bootstrap is randomness too: defaults gave <b>−0.20 points</b></p></div>
<div class="cell cut-t cut-l" data-step="1"><p class="h3">It has a price</p><p style="margin-top:14px">Weaker trees, more bias: worse at depth 2</p></div>
<div class="cell first end mid s-ink" data-step="3"><p class="h3">So measure it on unseen data.</p></div>
<footer class="foot"><span class="page-num">16</span><p class="source">Our notebook, sections E and F; Ensemble methods docs v1.10.0 [W4]; Geurts et al. (2006) [W1]</p></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 17-takeaways.html: takeaways

```html
<section class="slide" id="takeaways" data-layout="takeaways">
<div class="cells l-takeaways">
<div class="top s-c0"><header class="head"><p class="kicker">Answer</p><h2>More randomness is a trade to measure, not a guaranteed win</h2></header></div>
<div class="cell bleed tree" aria-hidden="true"><!-- TREE --></div>
<div class="cell cut-l"><div style="width:72px;height:72px"><!-- PLOT 72x72 ICON --></div><p class="h3 push">Both combine many decision trees</p></div>
<div class="cell cut-l"><div style="width:72px;height:72px"><!-- PLOT 72x72 ICON --></div><p class="h3 push">Both subsample features at each split</p></div>
<div class="cell cut-t cut-l s-et" data-step="1"><div style="width:72px;height:72px"><!-- PLOT 72x72 ICON --></div><p class="h3 push">Extra Trees adds random thresholds</p></div>
<div class="cell cut-t cut-l s-et" data-step="1"><div style="width:72px;height:72px"><!-- PLOT 72x72 ICON --></div><p class="h3 push">Default bootstrap differs: Random Forest on, Extra Trees off</p></div>
<div class="cell cut-t cut-l" data-step="2"><div style="width:72px;height:72px"><!-- PLOT 72x72 ICON --></div><p class="h3 push">Diversity can help; too much randomness hurts</p></div>
<div class="cell cut-t cut-l" data-step="2"><div style="width:72px;height:72px"><!-- PLOT 72x72 ICON --></div><p class="h3 push">Bias-variance: no universal winner</p></div>
<div class="cell q mid cut-l cut-t" style="flex-direction:row;align-items:center;justify-content:space-between"><p style="font-size:var(--pa-fs-h1);font-weight:700;letter-spacing:-.03em;line-height:1">Questions?</p><p class="source">Slides 4–16; Extra_Trees_vs_Random_Forest.ipynb</p></div>
<footer class="foot" style="width:640px;color:#fff"><span class="page-num" style="color:#fff">17</span></footer>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

### 18-references.html: refs

```html
<section class="slide" id="references" data-layout="refs">
<div class="cells l-refs">
<div class="rail">
<header class="head"><p class="kicker">Sources</p><h2>References</h2></header>
<div class="body"><p class="small push">All results: Extra_Trees_vs_<wbr>Random_Forest.ipynb, scikit-learn 1.10.0, fixed seeds.</p><p class="note" style="margin-top:20px">Web pages accessed 19 December 2026. [W1] to [W4] on the slides are references 1 to 4.</p></div>
<footer class="foot"><span class="page-num">18</span></footer>
</div>
<div class="cut-l"><ol class="refs">
<li><span>Geurts, P., Ernst, D., &amp; Wehenkel, L. (2006). Extremely randomized trees. <em>Machine Learning, 63</em>(1), 3–42.</span><a href="https://doi.org/10.1007/s10994-006-6226-1">https://doi.org/10.1007/s10994-006-6226-1</a></li>
<li><span>scikit-learn developers. <em>ExtraTreesClassifier</em>, v1.10.0 documentation.</span><a href="https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html">https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html</a></li>
<li><span>scikit-learn developers. <em>RandomForestClassifier</em>, v1.10.0 documentation.</span><a href="https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html">https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html</a></li>
<li><span>scikit-learn developers. <em>Ensemble methods</em> (section 1.11), v1.10.0 documentation.</span><a href="https://scikit-learn.org/stable/modules/ensemble.html">https://scikit-learn.org/stable/modules/ensemble.html</a></li>
</ol></div>
</div>
<aside class="notes">Notes from storyline.md</aside>
</section>
```

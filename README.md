# Extremely Randomized Trees: Can More Randomness Improve Generalization?

An interactive HTML presentation comparing Extra Trees with Random Forest, with an executed notebook behind every number.

## Open and present

On GitHub, HTML files show as code. Download `presentation.html` (open it, then "Download raw file") or use Code → Download ZIP, and open the file from your computer. `presentation.pdf` and the notebook can be viewed directly on GitHub.

Double-click `presentation.html`. It is a single, self-contained file: it works offline in Chrome, Edge, Firefox or Safari, on macOS and Windows. Nothing needs to be installed.

| Key | Action |
|---|---|
| → · Space · Enter | Next step or slide |
| ← · Backspace | Previous |
| F | Full screen (Esc leaves) |
| P | Presenter view: notes, timer, next slide (opens a second window) |
| N | Speaker notes panel |
| O | Overview of all slides (click one to jump) |
| Home · End | First · last slide |
| A | Autoplay |
| ? | Help |

Moving the mouse also shows a small toolbar at the bottom (previous, next, overview, notes, full screen, help) and the slide number. A progress bar runs along the bottom edge.

## The interactive slides

All three compute everything live from the same 16 teaching points (8 per class). They are teaching implementations of the documented algorithms, not scikit-learn's own code.

- **Slide 10: Random Forest, step by step.** Bootstrap sample, random features, a search of every threshold, weighted Gini, the best split, recursive growth, more trees, and the vote at a new point (★).
- **Slide 12: Extra Trees, step by step.** Full training set, random features, random thresholds drawn between each feature's minimum and maximum, the lines they make, their Gini scores, and the best of the random ones.
- **Slide 14: playground.** Choose Random Forest, Extra Trees, or Compare side by side. The settings are educational: number of trees, features per split, random thresholds per feature (Extra Trees), bootstrap on or off for each, and a new random draw. "Reset to demo settings" restores the slide-10 and slide-12 values.

The two step-by-step demonstrations move with → like any other build. Their bar also has Restart, ◀, Play/Pause, ▶ and numbered step buttons. The playground has its own Restart, Previous, Play, Pause, Next and All steps.

## Files

| Path | Contents |
|---|---|
| `presentation.html` | The deck (built output, single file) |
| `presentation.pdf` | Static copy, one page per slide. Slides 10 and 12 show their last step, slide 14 a still view |
| `source/slides/` | One HTML file per slide, with speaker notes in `<aside class="notes">` |
| `source/scripts/10-ml.js` | The teaching model: Gini, candidate thresholds, tree growth, forests |
| `source/scripts/20-treeviz.js` | Step-by-step drawing of one algorithm |
| `source/scripts/30-demos.js` | Demonstration bars and the playground |
| `source/scripts/40-chrome.js` | Slide numbers and the on-screen toolbar |
| `source/styles/` | Theme, layout and demonstration styles |
| `source/tools/make_teaching_figs.js` | Generates the static teaching figures and inserts chart fragments into slides |
| `source/tools/make_visuals.py` | Generates the experiment charts from the notebook results |
| `source/tools/verify_demo_gini.*` | Independent check of every Gini value the demonstrations display |
| `notebook/` | Colab notebook (executed) and its results |
| `archive/v1/` | The previous 18-slide version, including its PDF |

## Rebuild after editing

Requires Node 20 or newer and the Presentation Architect engine in `~/presentation-architect`.

```bash
node source/tools/make_teaching_figs.js
```

```bash
node ~/presentation-architect/engine/bin/pa.mjs build .
```

```bash
node ~/presentation-architect/engine/bin/pa.mjs qa .
```

To export the PDF again (do this after every change to the deck):

```bash
node ~/presentation-architect/engine/bin/pa.mjs pdf .
```

To check that no slide changes layout when you step back and forward again:

```bash
node source/tools/test_step_back.mjs
```

Do not put `style=""` on an element that has `data-step`: the runtime clears it when stepping back. Use a class in `source/styles/ui-layout.css`.

To check the demonstrations' Gini arithmetic:

```bash
node source/tools/verify_demo_gini.js | python3 source/tools/verify_demo_gini.py
```

## Where the numbers come from

Every experimental number is produced by `notebook/Extra_Trees_vs_Random_Forest.ipynb` (scikit-learn 1.10.0) and stored in `notebook/results/summary.json`. Section T of the notebook recomputes the 16-point teaching example and checks it against scikit-learn's `DecisionTreeClassifier`. The notebook runs in Google Colab without changes.

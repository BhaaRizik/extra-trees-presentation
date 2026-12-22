# Quality report: version 2 (21 December 2026)

Version 1's report is in `archive/v1/quality-report.md`.

## Automated checks (`pa qa`, 30 slides, 56 builds)

- Critical: 0. Live keyboard navigation reaches the last slide: ok.
- Major, 25:
  - 22 are word-count warnings (over 140 words). The experiment slides carry the explanation blocks the brief asks for (question, what changed, how to read, conclusion), and the definition slides define each term on the slide. Accepted.
  - 3 are contrast warnings on the white "×2" badges on slide 7. False positives: the checker reads the CSS colour, while SVG text is painted by `fill`, which is white on the dark badge.
- Minor, 47: small text inside charts (axis ticks, legends) and two bullet-count notes.

## Correctness checks

| Check | Result |
|---|---|
| Every Gini value the demonstrations and playground can show (2,827 candidate splits: both algorithms, seeds 8–10, 1 or 2 features, 1 or 3 thresholds, bootstrap on and off), recomputed independently in Python from the raw points | 0 mismatches |
| Each node's chosen split is the lowest weighted Gini among its candidates | ok |
| Notebook section T: root split of the 16 teaching points (28 candidates; best x₁ ≤ 5.25, 0.302; x₂ ≤ 5.75, 0.367; ET candidates 0.333 and 0.429; depth-1 tree misses 3 points) | asserts pass; scikit-learn's DecisionTreeClassifier picks the same root |
| Experiment numbers on slides 4, 17, 18, 20, 22–29 against `notebook/results/summary.json` and the notebook code (data sizes, CV settings, timing method) | match |
| Algorithm statements: RF searches thresholds; ET draws one random threshold per selected feature, uniform between the node's min and max, and keeps the best; both select random feature subsets; bootstrap is a configurable default (RF on, ET off) | as in Geurts et al. (2006), Table 1, and scikit-learn 1.10 docs |

## Browser test (built-in browser, presentation.html)

| Feature | Result |
|---|---|
| → through all 30 slides and 56 builds; ← back; Home; End | ok, no console errors |
| RF demonstration (9 steps) and ET demonstration (10 steps): Next, Previous, numbered steps, Restart, Play (advances about every 3 s), Pause | ok |
| Playground: RF, ET and Compare modes; Restart, Previous, Next, Play, Pause, All steps list (jump); trees slider, features 1/2, thresholds slider, bootstrap boxes, new random draw, reset | ok after one fix (see below) |
| Toolbar: previous, next, overview, notes | ok |
| Full screen (F) | ok in Chrome (22 December); the built-in browser pane does not allow it |

Fixed during testing: the playground panels disappeared after a few setting changes, because the deck runtime treated an internal `data-step` attribute as a build step. It was renamed to `data-phase`.

Fixed on 22 December, reported by the user on slide 8: stepping back past a build and forward again broke the layout of 12 slides (3–8, 13, 16, 17, 19, 20, 27). The deck runtime clears inline styles on build elements when the presenter steps back. The earlier checks went back through only part of the deck and did not compare layouts, so they missed it. The 16 affected styles moved to `source/styles/ui-layout.css`. `source/tools/test_step_back.mjs` now compares all 86 slide states before and after stepping back: 0 differences in Chromium and Chrome (demonstration and playground interiors are not compared; Safari not tested).

## Known limits

- The demonstrations are teaching implementations on 16 points, labelled as such on the slides and in the notes.
- One synthetic dataset; all accuracy gaps are under one percentage point (stated on slides 26 and 27).

## Update, 22 December: threshold step and Tree 1 labels (user feedback on slide 10)

- Random Forest step 4 now shows where thresholds come from: marks on both axes for the sampled values, a list of every value with its midpoint, and one worked example.
- Slides 10, 12 and 14 label the plot with whose data it shows (original training data, Tree 1, or the average of the trees).
- The Gini step states that draws are counted, not dots; the sampling caption was reworded.
- Restored white numbers in the sampling boxes, lost in a CSS edit on 21 December.

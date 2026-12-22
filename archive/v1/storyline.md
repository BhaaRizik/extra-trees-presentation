# Storyline: Extremely Randomized Trees

- **Governing thought:** Extra randomness can improve generalization, because it makes trees err less alike and lowers variance. It costs individual tree strength, so the gain must be measured, not assumed.
- **Audience:** students who know classification and decision trees, new to ensembles; graded by the lecturer
- **Duration:** about 26 minutes · **Slides:** 17 + references
- **Frame:** teaching spiral (question, concept, worked example, test, answer)
- **Motion/tone:** calm and instructional. Builds reveal reasoning steps; nothing decorative. The PDF must show every completed state.

## Conventions for the engineer

- **Data file:** `notebook/results/summary.json`. Dotted paths below are keys in that file. Surfaces and points come from `notebook/results/surfaces.npz`.
- **Abbreviations in this file only:** ET = Extra Trees, RF = Random Forest. Write the full names on slides.
- **Color:** one fixed color per model and one per class, in every slide. Classes also differ by marker shape (circle = class 0, triangle = class 1).
- **Word budget:** 50 words or fewer per slide, not counting source line, axis ticks and numbers inside tables.
- **Source line** is given per slide as "Source:".
- **Experiment ids:**

| Id | Path |
|---|---|
| E1 | `split` |
| E2 | `tiny` |
| E3 | `root_candidates`, `root_parent_gini` |
| E4 | `root_exhaustive` |
| E5 | `baseline` |
| E6 | `sweeps.n_estimators` |
| E7 | `sweeps.max_depth` |
| E8 | `sweeps.max_features` |
| E9 | `inside` (40 training sets of 280 points, 10,000 test points) |
| E10 | `paired` (same 40 training sets, compared set by set) |
| E11 | `high_dim` |
| E12 | `cv` |
| S1 | `surfaces.npz` |

"Standard definition" marks formulas that are textbook definitions and are not attributed to W1-W4.

---

### 01 — Extremely Randomized Trees: Can More Randomness Improve Generalization?
- Message: There is one question, and we will answer it with an explanation and a test.
- On-slide copy:
  - Title as above
  - "Can introducing additional randomness into tree construction improve classification generalization?"
  - Plan strip: "Algorithm · Example · Theory · Experiment · Answer"
- Support: guiding question from `requirements.md`; F3 [W1]
- Visual: full-bleed Extra Trees ensemble surface as quiet background (S1 `Extra_Trees__ensemble` on `GX`, `GY`), dimmed so the title stays readable. No points, no axes.
- Source: Geurts, Ernst & Wehenkel (2006) [W1]. Background: our notebook.
- Purpose: hook
- Builds: none
- Notes: Usually, when we build a model, we try to make every choice as carefully as possible. Extremely Randomized Trees, or Extra Trees for short, does something that sounds wrong: it makes part of the choice at random. The method was published by Geurts, Ernst and Wehenkel in 2006. Our question today is whether that extra randomness can actually help a classifier on new data. We will look at the algorithm, work through a small example, run an experiment, and then answer the question. First, let us agree on what "help on new data" means.

### 02 — A classifier is judged on points it has never seen
- Message: Generalization, not training accuracy, is the goal.
- On-slide copy:
  - "Classification: assign a class to a new sample."
  - "Generalization: perform well on unseen data, not only on the training set."
  - Legend: "Class 0 · Class 1 · Training (280) · Test (120)"
  - Axis labels: "x1", "x2"
- Support: E1 (280 training, 120 test, classes balanced)
- Visual: scatter plot of all 400 points on x1/x2. Training points filled, test points hollow. Data S1 `X_train`, `y_train`, `X_test`, `y_test`.
- Source: our notebook, sections A and C; make_moons, 400 samples, noise 0.25.
- Purpose: context
- Builds: 1) training points; 2) test points appear as hollow markers with the generalization definition.
- Notes: This is the dataset we will use for the whole talk. Every point has two numbers, x1 and x2, and belongs to one of two classes. Classification means giving a class to a new point. The filled points are for training, and the hollow ones are hidden from the model until the end. A model that only remembers the filled points is not useful; we want it to be right on the hollow ones, and that is generalization. The classes overlap, so no model can be perfect here. Now let us see how a tree draws its border between the classes.

### 03 — An ensemble combines many imperfect trees into one prediction
- Message: A tree asks simple questions; an ensemble combines many trees.
- On-slide copy:
  - Tree labels: "Node: a question", "Branch: an answer", "Leaf: a class"
  - Example question in the root: "x2 ≤ 0.47?"
  - "Ensemble: several models combined"
  - "Classification: majority vote · Regression: average"
- Support: standard definitions; root question from E3 `root_candidates.x2[1]`
- Visual: left, a small tree diagram with root "x2 ≤ 0.47?", one further question node and three leaves, parts labelled. Right, three small tree icons with the votes "1, 0, 1" flowing into one result "1". Label the tree and the votes "illustration".
- Source: standard definitions; illustration.
- Purpose: context
- Builds: 1) one tree; 2) part labels; 3) three trees and the vote.
- Notes: A decision tree is a list of simple questions. Each node asks about one feature, for example "is x2 at most 0.47?", and that question splits the points into two groups. We follow the branches until we reach a leaf, and the leaf gives the class. One tree can easily be wrong, so an ensemble trains many trees and combines them. The general idea for classification is majority voting, as in this small example where two trees out of three say class 1. For regression we average the numbers. But if all the trees were identical, voting would change nothing, so we need a way to make them different.

### 04 — Random Forest randomizes the data and the features, then searches for thresholds
- Message: RF has two sources of randomness, but its threshold is searched, not random.
- On-slide copy (four steps):
  1. "Bootstrap sample: draw training points with replacement (default)"
  2. "At each node: pick a random subset of features"
  3. "Search candidate split points; keep the best"
  4. "Combine all trees"
  - Tags: "random" on steps 1 and 2, "searched" on step 3
- Support: F8 [W2, W3, W4]; F18 [W3]; F4, F5 [W3, W4]; F9 [W4]
- Visual: horizontal four-step process flow. Step 1 shows ten dots resampled so that some repeat and some are missing. Step 3 shows one feature axis with several candidate ticks and the best one highlighted. Illustrative icons, no data.
- Source: scikit-learn RandomForestClassifier and Ensemble methods docs, v1.10.0 [W3, W4].
- Purpose: context
- Builds: one step at a time
- Notes: Random Forest makes its trees different in two ways. First, each tree gets a bootstrap sample: we draw training points with replacement, so some appear more than once and some not at all. Second, at each node the tree may look at only a random subset of the features. For those features it searches the candidate split points and keeps the best one, judged by a score called Gini impurity that we will compute in a few minutes. Finally, the trees are combined. Bootstrap is the default in scikit-learn, and you can switch it off. Notice that step three is not random at all, and that is exactly the step Extra Trees changes.

### 05 — Extra Trees also draws its thresholds at random, then keeps the best
- Message: ET does not accept a random cut blindly; it scores random candidates and keeps the best.
- On-slide copy (cycle):
  1. "Use the full training set (default)"
  2. "Pick random features"
  3. "Draw one random threshold per feature"
  4. "Score each split"
  5. "Keep the best"
  6. "Repeat until a stopping rule"
  7. "Combine trees"
  - Callout: "Random candidates, not a blind choice."
- Support: F1 [W2, W4]; F2 [W4]; F3 [W1]; F8 [W2, W4]; F16 [W2]
- Visual: loop diagram. Step 1 enters from the left, steps 2-5 form the loop at one node, step 6 is the return arrow to the child nodes, step 7 exits to the right. Highlight step 3 in the Extra Trees color.
- Source: scikit-learn ExtraTreesClassifier and Ensemble methods docs, v1.10.0 [W2, W4]; Geurts et al. (2006) [W1].
- Purpose: context
- Builds: 1) step 1; 2) steps 2-3; 3) steps 4-5 and the callout; 4) steps 6-7.
- Notes: Extra Trees keeps the same skeleton but changes the threshold step. By default, each tree here sees the full training set, without bootstrap. In scikit-learn, for every feature it considers, it draws one threshold at random. Then it scores these random splits and keeps the best one, so it does not accept a random cut blindly. The same thing happens again in each child node, until for example the leaf is pure, meaning it holds only one class. Finally, the trees are combined. One detail will matter later: if only one feature is considered at a node, there is normally only one candidate, so there is nothing to choose from. Let us put both methods side by side.

### 06 — The core difference is how each method picks a threshold
- Message: Everything else is shared or configurable; the threshold rule is the real difference.
- On-slide copy (table):

| | Random Forest | Extra Trees |
|---|---|---|
| Many trees | Yes | Yes |
| Random feature subset per split | Yes | Yes |
| Threshold | Searched: best candidate | Random: best of the draws |
| Bootstrap (scikit-learn default) | Yes | No |
| Combining trees | Vote* | Vote* |

  - Footnote: "*General idea: majority vote. scikit-learn averages class probabilities."
- Support: F2, F4, F5 [W3, W4]; F7, F8 [W2, W3, W4]; F9, F10 [W2, W3, W4]; E3, E4
- Visual: two aligned mini charts above the table, both for the same root node, weighted Gini (y, lower is better) against threshold (x).
  - Random Forest: curve from `root_exhaustive.x2.curve_t` / `curve_g`, with the minimum marked (`threshold` 0.47, `weighted_gini` 0.318).
  - Extra Trees: only two dots, the middle draw for each feature: `root_candidates.x1[2]` (x1 ≤ 0.32, 0.453) and `root_candidates.x2[2]` (x2 ≤ 0.77, 0.398). Ring the x2 dot as kept. Label "example draw, both features considered".
  - Highlight the threshold row of the table.
- Source: scikit-learn docs v1.10.0 [W2, W3, W4]; charts: our notebook, section B.
- Purpose: evidence
- Builds: 1) table; 2) highlight threshold row with the Random Forest chart; 3) Extra Trees chart.
- Notes: Most rows in this table are the same. The row that matters is the threshold. On the left, Random Forest searches its candidate split points and takes the lowest score on the curve, 0.318 in our data. The best cut on x1 scores only 0.384, so x2 wins. On the right, Extra Trees sees only one random draw per feature and keeps the better one, here 0.398. That is a weaker split, and it is also cheaper to find. Two honest remarks: the bootstrap row is only a default, so you can change it, and scikit-learn does not literally count votes, it averages the class probabilities of the trees and picks the highest. Now let us look at random thresholds on our own points.

### 07 — The same points split well or badly, depending on the threshold
- Message: A threshold is a number on one feature; its position decides how clean the two groups are.
- On-slide copy:
  - Panel heads: "Vertical cuts: x1 ≤ t", "Horizontal cuts: x2 ≤ u"
  - "Threshold: a numeric boundary on one feature"
  - Highlight: "Best shown: x2 ≤ 0.47, score 0.325"
  - Tag: "Illustration: scikit-learn draws one threshold per feature"
- Support: E3: parent 0.500; x1 scores 0.485, 0.412, 0.453, 0.450, 0.435; x2 scores 0.376, 0.325, 0.398, 0.429, 0.495. F1 [W2, W4].
- Visual: two scatter plots of the 280 training points (S1 `X_train`, `y_train`) with the same axes.
  - Left: five vertical lines at `root_candidates.x1[*].threshold`. Right: five horizontal lines at `root_candidates.x2[*].threshold`.
  - Label each line with its `weighted_gini` to three decimals.
  - Best per panel solid, the rest dashed: x1 ≤ -0.52 (0.412) and x2 ≤ 0.47 (0.325). Only x2 ≤ 0.47 gets the highlight and light shading on both sides, with group counts 48/128 and 92/12.
- Source: our notebook, section B (280 training points). Weighted Gini: lower is better.
- Purpose: evidence
- Builds: 1) points; 2) x1 lines with scores; 3) x2 lines with scores; 4) highlight the best and shade its two sides.
- Notes: Here are our 280 training points at the very first node. A threshold is just a number on one feature: on x1 it gives a vertical line, on x2 a horizontal line. We drew five random thresholds on each feature and scored how clean the two groups are, where lower is better. The line x1 at most minus 1.15 cuts off only eight points, so its score is almost as bad as doing nothing. The best one shown is x2 at most 0.47, with a score of 0.325. This is a teaching picture: scikit-learn would draw only one threshold per feature, not five. The tree then repeats the step inside each side, and that is how straight cuts become a complex shape. So how is such a score calculated? Let us do one by hand, on just ten points.

### 08 — Gini impurity turns "good split" into one number: lower is better
- Message: The score is simple enough to compute by hand.
- On-slide copy:
  - "Gini = 1 − Σₖ pₖ²" (k = 1…K)
  - "Gini_split = (N_L/N)·Gini_L + (N_R/N)·Gini_R"
  - Symbols: "pₖ: share of class k in the node · K: number of classes · N: points in the node · N_L, N_R: points going left, right · Gini_L, Gini_R: impurity of each child"
  - Worked line: "x1 ≤ 0.51: 3/10 · 0 + 7/10 · 0.408 = 0.286"
  - "Before the split: 0.500"
- Support: E2 `parent_gini` 0.5; `candidates[1]`: left [3, 0], right [2, 5], `gini_left` 0, `gini_right` 0.408, `weighted_gini` 0.286. F25 [W2, W3] (children weighted by sample share). Gini formula: standard definition.
- Visual: left, scatter of the ten `tiny.points` with a vertical line at 0.51. Right, both formulas, then two boxes: "Left: 3 of class 0, pure, Gini 0" and "Right: 2 of class 0, 5 of class 1, mixed, Gini 0.408", joined into 0.286.
- Source: standard definition; example: our notebook, section B (10 training points).
- Purpose: evidence
- Builds: 1) first formula and symbols; 2) ten points and the cut; 3) left and right Gini; 4) second formula and the weighted result.
- Notes: Gini impurity measures how mixed a node is. If all points have the same class, the impurity is zero and we call the node pure; with two classes in equal numbers it is 0.5, the worst case. Here we have ten points, five from each class, and we cut at x1 equal to 0.51. Three points go left, all from class 0, so the left side is pure. Seven go right, two from one class and five from the other, which gives one minus two-sevenths squared minus five-sevenths squared, or 0.408. We weight each side by its share of the points: three tenths times zero plus seven tenths times 0.408 is 0.286, better than 0.5. Both algorithms can use this same score; they differ only in which thresholds they get to score. So why would anyone give the tree fewer choices on purpose?

### 09 — Extra randomness can make trees less alike, but also weaker
- Message: Diversity and strength pull in opposite directions; both effects are visible in our measurements.
- On-slide copy:
  - Left: "Less alike: error correlation 0.57 → 0.41"
  - Right: "Weaker: single-tree accuracy 89.4% → 88.3%"
  - "Error correlation: how strongly two trees' errors coincide (0 = unrelated, 1 = identical)"
  - "Diversity alone does not guarantee accuracy."
- Support: E9, rows with `max_features` 1 and `bootstrap` false: RF `error correlation` 0.566, `single-tree acc` 0.894; ET 0.409 and 0.883. F13 [W4]: errors "somewhat decoupled", "some errors can cancel out". F12 [W4].
- Visual: two-panel slope chart, Random Forest on the left end and Extra Trees on the right end of each slope. Panel 1 `error correlation` (axis 0 to 1), panel 2 `single-tree acc` (axis 85% to 92%, labelled as cropped). Subtitle on the chart: "Both without bootstrap, one feature per split".
- Source: our notebook, section F (average over 40 training sets); Ensemble methods docs v1.10.0 [W4].
- Purpose: tension
- Builds: 1) correlation panel; 2) accuracy panel; 3) closing line.
- Notes: Think of a group of friends answering a quiz. If they all make the same mistakes, asking the whole group does not help; if their mistakes are different, the group can correct them. We measured this with error correlation, where one means two trees fail on exactly the same points and zero means their errors are unrelated. To isolate the thresholds, we switched bootstrap off in both models. With random thresholds the correlation fell from 0.57 to 0.41, so the trees became less alike. But each tree also became a little worse, from 89.4 to 88.3 percent accuracy. So diversity is not a free gift, and whether the group wins depends on which effect is larger. To describe this trade-off for the whole ensemble, statistics uses two words: bias and variance.

### 10 — Averaging cuts variance; too much randomness adds bias
- Message: Extra randomness trades a little bias for less variance.
- On-slide copy:
  - "Expected prediction error ≈ Bias² + Variance + Irreducible noise"
  - "Bias: systematic error, the model misses the pattern"
  - "Variance: sensitivity to the training sample"
  - "Irreducible noise: overlap no model can remove"
  - Measured strip: "Variance 0.021 → 0.011 · Bias² + noise 0.044 → 0.045"
  - Tag: "Conceptual; classification error is more nuanced."
- Support: E9, `max_features` 1, `bootstrap` false, RF → ET: `variance` 0.0207 → 0.0108; `bias2+noise` 0.0442 → 0.0455. F11, F12, F14 [W4]. Decomposition: standard definition.
- Visual: four boundary panels in a row with equal axes: S1 `Extra_Trees__tree0`, `Extra_Trees__tree1`, `Extra_Trees__tree2`, then a larger `Extra_Trees__ensemble`. Draw the 0.5 contour as a line and class probability as the fill. Captions "Tree 1", "Tree 2", "Tree 3", "100 trees combined". Formula above, measured strip below.
- Source: standard definition; measurements and boundaries: our notebook, sections D and F; [W4].
- Purpose: evidence
- Builds: 1) formula with the three definitions; 2) three single trees; 3) ensemble panel; 4) measured strip.
- Notes: This formula is a way of thinking, taken from regression; for classification error the exact decomposition is more complicated. Bias means the model is systematically wrong because it is too simple. Variance means the model changes a lot when the training sample changes, and the noise is the overlap that nobody can remove. Look at the single trees, Extra Trees in the top row and Random Forest below, both with default settings. Each tree draws a different shape, but when we combine one hundred trees, much of that disappears. This works best when the trees' errors are not strongly correlated. For the bars we switched bootstrap off in both models. In our measurement on predicted probabilities, random thresholds cut the variance about in half, from 0.0207 to 0.0108. Bias squared plus noise rose slightly, from 0.0442 to 0.0455, and because the noise is the same for both models, that rise is bias. The scikit-learn guide describes the same tendency: usually a bit less variance, and slightly more bias. Now let us test both algorithms properly.

### 11 — On one fair split, the two models disagree on only 2 points
- Message: The comparison is fair, but one small test set cannot name a winner.
- On-slide copy:
  - Fairness strip: "Same data · Same 70/30 stratified split · Same metrics · One setting changed at a time · Fixed seeds"
  - Under the matrices: "Extra Trees: 8 errors (93.3%)" and "Random Forest: 10 errors (91.7%)"
  - Callout: "2 disagreements in 120: not evidence of a winner"
- Support: E1; E5 `confusion`: ET [[56, 4], [4, 56]], RF [[56, 4], [6, 54]]; `test errors` 8 and 10; `disagreements` 2. F15 [W2, W3] (100 trees, no depth limit are defaults); F8; F26 [W4] (cross-validate parameter choices).
- Visual: fairness strip as five icon chips on top; below, two confusion matrices side by side (rows "true class", columns "predicted class", error cells emphasized). Between them, a row of 120 small squares with 2 highlighted.
- Source: our notebook, sections C and D; 100 trees, no depth limit, max_features "sqrt", default bootstrap, seed 42.
- Purpose: evidence
- Builds: 1) fairness strip; 2) matrices; 3) the 120 squares and callout.
- Notes: For a fair test, both models get exactly the same training and test points. Stratified means both parts keep the same class balance. A hyperparameter is a setting we choose before training, and we change only one at a time. A confusion matrix counts the right and wrong predictions for each class. Extra Trees makes 8 errors and Random Forest makes 10, so it is tempting to say that Extra Trees wins. But the models disagree on only 2 of the 120 points, and one point is already worth 0.83 percentage points of accuracy, so this is not evidence. Also, with default settings the models differ in two things, the thresholds and the bootstrap. We never use these test points to choose settings; for that we would use cross-validation on the training data. Let us now change the settings one by one, starting with the number of trees.

### 12 — Beyond about 50 trees, accuracy barely changes but training time grows
- Message: More trees stabilize and cost time; accuracy need not rise at each step.
- On-slide copy:
  - Chart 1 title: "Test accuracy, mean ± spread over 20 seeds"
  - Chart 2 title: "Training time (ms)"
  - Callout: "10 → 300 trees: Extra Trees 91.9% → 92.7%, Random Forest 91.9% → 91.7%"
  - Tag: "Spread = algorithm randomness only"
- Support: E6: `test mean (20 seeds)` ET 0.919, 0.926, 0.926, 0.927; RF 0.919, 0.918, 0.918, 0.917. `test sd` ET 0.0072 → 0.0037; RF 0.0072 → 0.000. `fit time (ms)` ET 5, 22, 41, 131; RF 6, 28, 58, 175. F20 [W4].
- Visual: two line charts side by side, equal-spaced categories 10, 50, 100, 300. Large: `test mean (20 seeds)` with error bars `test sd`, y axis 90% to 94% marked as cropped. Small: `fit time (ms)`.
- Source: our notebook, experiment A; fixed split, default bootstrap. Times: one laptop, one thread, median of 7 fits. [W4]
- Purpose: evidence
- Builds: 1) accuracy chart; 2) time chart.
- Notes: The parameter n_estimators is the number of trees. A seed is the number that starts the random generator, so with 20 seeds we see how much the result moves just because the algorithm is random. With more trees this spread gets smaller: the prediction becomes more stable. The average accuracy hardly changes after about 50 trees, and for Random Forest it even goes down slightly, so more trees do not mean better accuracy at every step. The time, however, grows roughly in proportion to the number of trees. Extra Trees was faster to train here, but that is one small dataset on one laptop, not a general law. The error bars do not include the uncertainty from having only 120 test points. Next, the depth of the trees.

### 13 — At depth 2, Extra Trees fits worse on training and test data alike
- Message: When trees are very shallow, extra randomness shows its cost as bias.
- On-slide copy:
  - Chart title: "Test accuracy, mean ± spread over 20 seeds"
  - Callout at depth 2: "Test 91.5% vs 94.5% · Training 82.9% vs 87.5%"
  - "Too shallow: underfitting, high bias"
  - "Deep: single trees can have high variance"
  - "From depth 5 the order reverses here."
- Support: E7: `test mean (20 seeds)` ET 0.915, 0.932, 0.949, 0.927, 0.926; RF 0.945, 0.946, 0.928, 0.918, 0.918. Depth 2 `train acc (seed 42)` ET 0.829, RF 0.875. F16 [W2, W3].
- Visual: one large line chart over categories 2, 3, 5, 10, None, with error bars `test sd`, y axis 89% to 96% marked as cropped. Shade the depth 2 column and attach a paired-dot inset with training accuracy (`train acc (seed 42)`) and test accuracy for both models.
- Source: our notebook, experiment B; fixed split, default bootstrap; training accuracy from seed 42.
- Purpose: evidence
- Builds: 1) full chart; 2) shaded depth 2 with inset; 3) the line about depth 5.
- Notes: The parameter max_depth limits how many questions a tree can ask in a row. With only two questions, Extra Trees reaches 91.5 percent on the test data, against 94.5 for Random Forest. It is also worse on the training data, 82.9 against 87.5. When a model is bad even on the data it has seen, it is underfitting, and that is a sign of bias: two random cuts are often not enough to follow the moons. With deeper trees the order changes, and from depth 5 Extra Trees is ahead on this split. Random Forest behaves differently here: depth 2 and 3 give its best test results, and deeper trees do worse, which suggests overfitting. Combining trees reduces variance, but depth still matters. I am describing these curves, not choosing a winning depth from them, because the best depth depends on the dataset. The models also differ in bootstrap here, so thresholds are not the only difference. One setting is left: how many features each split may look at.

### 14 — With two features, max_features shifts accuracy by under one percentage point
- Message: max_features sets the number of features considered per split; its effect needs more features to show.
- On-slide copy:
  - "max_features: features considered at each split, not features in the data"
  - Left chart title: "2 features" with bracket: "“sqrt” = 1, identical results"
  - Right chart title: "Separate dataset: 20 features"
  - "One feature: normally one random candidate. Two: keep the better."
- Support: E8 `test mean (20 seeds)`: 1 and "sqrt" ET 0.926, RF 0.918; 2 ET 0.920, RF 0.919. E11 `CV mean`: ET 0.808 at 1 → 0.853 at 20; RF 0.822 at 1, highest 0.845 at 8, 0.827 at 20. F7, F14, F18, F19 [W2, W3, W4].
- Visual: left, dot plot with error bars for categories 1, 2, "sqrt" (`test mean (20 seeds)`, `test sd`), a bracket joining 1 and "sqrt". Right, line chart of `high_dim` `CV mean` with `CV sd` bars over `max_features` 1, 2, 4, 8, 14, 20. Each chart has its own labelled y axis.
- Source: our notebook, experiment C and section G; default bootstrap. Right: 5-fold cross-validation repeated twice. [W2, W4]
- Purpose: evidence
- Builds: 1) left chart; 2) bracket; 3) right chart.
- Notes: The parameter max_features says how many features a split may look at; the dataset itself always keeps all its features. The default, "sqrt", means the square root of the number of features, and for two features that becomes one. That is why the results for 1 and "sqrt" are identical. With one feature, Extra Trees normally has a single random candidate at a node, so there is nothing to choose; with two, it keeps the better of two. More choice also makes trees more alike: without bootstrap, error correlation rises from 0.41 to 0.50 for Extra Trees. On our small dataset the change is less than one percentage point. So we added a separate dataset with 20 features, measured by cross-validation, which means training and checking on rotating parts of the data. There, Extra Trees rises from 80.8 to 85.3 percent when it may look at more features, although the spread between the folds is wide. Now let us put all the evidence together.

### 15 — Isolated, random thresholds help; with defaults, Random Forest is slightly ahead
- Message: What looked like an ET win on one split reverses across 40 training sets; the benefit of random thresholds appears when bootstrap is off in both.
- On-slide copy:
  - Table: "One split, 120 test points" (accuracy, precision, recall, F1, errors)
  - Three mini chart labels: "Trees", "Depth", "Features"
  - Main chart title: "Extra Trees minus Random Forest, percentage points, 40 training sets"
  - Row labels: "Defaults (bootstrap differs)", "Both without bootstrap", "Both with bootstrap" (1 feature per split)
  - Values: "−0.20", "+0.58", "+0.17"
  - Limit line: "One synthetic dataset: no universal winner."
- Support: E5 ET 93.3 / 93.3 / 93.3 / 93.3 / 8 errors; RF 91.7 / 93.1 / 90.0 / 91.5 / 10 errors. E10 `mean difference (pp)` with `95% CI low`, `95% CI high`: −0.20 (−0.31 to −0.10), +0.58 (+0.41 to +0.76), +0.17 (+0.08 to +0.25); sets where ET was ahead 8, 36, 30 of 40. E6, E7, E8 for the mini charts. E12: RF also slightly ahead (93.0% vs 92.2%). F8.
- Visual: two columns.
  - Right, 60% width, the focus: dot-and-interval plot of `paired` with a vertical zero line, sides labelled "Random Forest ahead" and "Extra Trees ahead", x axis −0.5 to 2.5.
  - Left, 40%: compact table from `baseline`; below it three unlabelled-value sparkline charts from `sweeps` (`test mean (20 seeds)`), repeating slides 12-14 for recall only.
- Source: our notebook, sections D, E and F; intervals are 95% confidence intervals over 40 paired training sets, 10,000 test points.
- Purpose: turn
- Builds: 1) table; 2) mini charts; 3) "Defaults" row; 4) the two like-for-like rows; 5) limit line.
- Notes: On our single split, Extra Trees looked better. The table adds precision, the share of predicted class 1 points that are right, recall, the share of real class 1 points that are found, and F1, which combines the two. The small charts repeat the three experiments: trees, depth and features. Because the data is synthetic, we could check the single-split result with 40 new training sets and 10,000 new test points, and with default settings the order reversed: Random Forest is ahead by 0.2 percentage points. The lines are 95 percent confidence intervals, the range of averages that fits our data, and this one does not touch zero, but the gap is tiny. This row also mixes two differences, random thresholds and bootstrap. So we gave both models the same bootstrap setting, and now only the threshold rule differs. Without bootstrap, Extra Trees is ahead by 0.58 points; with bootstrap in both, by 0.17. The unexpected lesson is that bootstrap is also a kind of randomness, so when it is already there, random thresholds add less. If someone asks about two features per split: without bootstrap the gap grows to 1.79 points, but there Random Forest has almost no randomness left and its trees are nearly identical, so that is not a fair headline. This is one synthetic dataset, so it does not tell us which algorithm is better in general. But it is enough to answer the lecturer's question.

### 16 — Potentially yes: extra randomness can improve generalization, but at a price
- Message: The answer is conditional, and the conditions are known.
- On-slide copy (three blocks):
  - "It can help": "Less alike trees, lower variance: +0.17 to +0.58 points with equal bootstrap"
  - "It has a price": "Weaker trees, more bias: worse at depth 2"
  - "It depends": "Bootstrap is randomness too: defaults gave −0.20 points"
  - Closing line: "So measure it on unseen data."
- Support: E10; E9 (`variance`, `error correlation`, `single-tree acc`); E7 at depth 2; F11, F12 [W4] "usually", "slightly greater increase in bias"; F23 [W1] (strength of randomization can be tuned).
- Visual: a balance scale diagram. Left pan "lower variance", right pan "more bias", pivot labelled "dataset and settings". The three text blocks sit under left pan, right pan and pivot. No numeric axis on the scale.
- Source: our notebook, sections E and F; Ensemble methods docs v1.10.0 [W4]; Geurts et al. (2006) [W1].
- Purpose: resolution
- Builds: 1) "It can help"; 2) "It has a price"; 3) "It depends"; 4) closing line.
- Notes: Can additional randomness improve classification generalization? Potentially, yes. It makes the trees less alike, so when we combine them some of their errors cancel and the variance goes down; in our test, when only the threshold rule differed, with one feature per split, this was worth between about 0.2 and 0.6 percentage points. But there is a price: each tree becomes weaker and the bias can grow, and with very shallow trees Extra Trees was behind. And it depends on what randomness you already have, because bootstrap adds some too, and with the default settings Random Forest was slightly ahead. The scikit-learn guide says the same carefully: usually a bit less variance, for slightly more bias. So the honest answer is to measure it, on data the model has not seen. Let me finish with what to remember.

### 17 — More randomness is a trade to measure, not a guaranteed win
- Message: Six ideas to keep, then open the discussion.
- On-slide copy (six short cards):
  1. "Both combine many decision trees"
  2. "Both subsample features at each split"
  3. "Extra Trees adds random thresholds"
  4. "Default bootstrap differs: Random Forest on, Extra Trees off"
  5. "Diversity can help; too much randomness hurts"
  6. "Bias-variance: no universal winner"
  - Footer: "Questions?"
- Support: F2, F8, F12, F18; E10
- Visual: 2 × 3 card grid with one small icon per card; cards 3 and 4 in the Extra Trees color, since they mark the differences. The slide 1 surface returns faintly in the background as a callback.
- Source: slides 4-16; notebook `Extra_Trees_vs_Random_Forest.ipynb`.
- Purpose: call-to-action
- Builds: cards in pairs (1-2 shared, 3-4 different, 5-6 consequence)
- Notes: Both methods combine many trees, and both look at a random subset of features. Extra Trees adds one thing: random thresholds, from which it keeps the best. In scikit-learn the bootstrap defaults also differ, so remember that when you compare them. More diversity can help, but too much randomness hurts, and the bias-variance trade explains why there is no universal winner. If you want to try it, open our notebook in Colab, change one setting, and see whether the result moves. We started by asking whether more randomness can improve generalization, and the answer is: it can, so test it. I am happy to take your questions.

### 18 — References
- Message: Every claim can be checked.
- On-slide copy:
  1. Geurts, P., Ernst, D., & Wehenkel, L. (2006). Extremely randomized trees. *Machine Learning, 63*(1), 3-42. https://doi.org/10.1007/s10994-006-6226-1
  2. scikit-learn developers. *ExtraTreesClassifier*, v1.10.0 documentation. https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html
  3. scikit-learn developers. *RandomForestClassifier*, v1.10.0 documentation. https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html
  4. scikit-learn developers. *Ensemble methods* (section 1.11), v1.10.0 documentation. https://scikit-learn.org/stable/modules/ensemble.html
  - "All results: Extra_Trees_vs_Random_Forest.ipynb, scikit-learn 1.10.0, fixed seeds. Web pages accessed 19 December 2026."
- Support: `research/citations.md` W1-W4
- Visual: numbered list with clickable links; no chart. The word budget does not apply here.
- Purpose: appendix
- Builds: none
- Notes: These are our four sources. From the original paper we used the description of the algorithm and its motivation, in Section 2 and Table 1. The details about defaults and implementation come from the scikit-learn documentation, version 1.10. The formulas for Gini impurity and for bias and variance are standard textbook definitions. All the numbers in the experiment slides come from our notebook, and anyone can run it again with the same seeds.

---

## Story in 60 seconds (titles only)

Can more randomness improve generalization? A classifier is judged on points it has never seen. An ensemble combines many imperfect trees into one prediction. Random Forest randomizes the data and the features, then searches for thresholds. Extra Trees also draws its thresholds at random, then keeps the best. The core difference is how each method picks a threshold. The same points split well or badly, depending on the threshold, and Gini impurity turns "good split" into one number. Extra randomness can make trees less alike, but also weaker. Averaging cuts variance; too much randomness adds bias. On one fair split, the two models disagree on only 2 points. Beyond about 50 trees, accuracy barely changes. At depth 2, Extra Trees fits worse on training and test data alike. With two features, max_features shifts accuracy by under one percentage point. Isolated, random thresholds help; with defaults, Random Forest is slightly ahead. Potentially yes: extra randomness can improve generalization, but at a price. It is a trade to measure, not a guaranteed win.

## Facts used

| Slide | Facts | Experiments |
|---|---|---|
| 1 | F3 | S1 |
| 2 | standard definitions | E1, S1 |
| 3 | standard definitions | E3 |
| 4 | F4, F5, F8, F9, F18 | none |
| 5 | F1, F2, F3, F8, F16 | none |
| 6 | F2, F4, F5, F7, F8, F9, F10 | E3, E4 |
| 7 | F1 | E3, S1 |
| 8 | F25, standard definition | E2 |
| 9 | F12, F13 | E9 |
| 10 | F11, F12, F14, standard definition | E9, S1 |
| 11 | F8, F15, F26 | E1, E5 |
| 12 | F20 | E6 |
| 13 | F16 | E7 |
| 14 | F7, F14, F18, F19 | E8, E11 |
| 15 | F8 | E5, E6, E7, E8, E10, E12 |
| 16 | F11, F12, F23 | E7, E9, E10 |
| 17 | F2, F8, F12, F18 | E10 |
| 18 | W1-W4 | none |

Not used: F6, F17, F21, F22, F24. F21 (the authors' claim of computational efficiency) is a good answer if someone asks about speed; it does not support "always faster".

## Where the evidence is thin

- **Paper read in part.** Sections 1 and 2.1 with Table 1 are read: one random cut-point per attribute, best of K, whole learning sample to minimize bias, majority vote (F27-F32 [W1]). Its empirical and bias/variance results were not read: do not cite them.
- **Depth 2 (slide 13).** The test gap comes from one split of 120 points, the training figures from one seed, and the models also differ in bootstrap. It is consistent with higher bias, not proof of it.
- **20-feature dataset (slide 14).** Fold spread is 2 to 4 points, so most gaps between the models there are within it.
- **Bootstrap on in both models.** `inside` has the means (max_features 1: ET 93.0%, RF 92.8%), but no paired interval was computed. Mention only if asked.
- **Speed.** One laptop, 280 points.

## Post-approval update (2026-12-19)
The paper's algorithm is now verified. Slide 5 source: Geurts et al. (2006), Table 1 [W1] plus [W2, W4]. Slide 6: majority vote is the paper's rule [W1, F31]; scikit-learn averages probabilities [W4]. Slide 6 and 9 may state that the paper uses the full sample to minimize bias [F29, F30]. Title slide: use Concept A's single-tree partition with training points instead of the dimmed ensemble surface.

## QA round 1 update (2026-12-19)
Slide 15 main chart now shows Defaults -0.20, both without bootstrap +0.58, both with bootstrap +0.17 (all one feature per split). The +1.79 result (two features, no bootstrap) moved to the notes because that Random Forest has nearly identical trees (error correlation 0.95). Slide 16 quotes +0.17 to +0.58. Notes above match the final slides.

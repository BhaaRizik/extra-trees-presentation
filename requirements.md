# Presentation Brief: Extremely Randomized Trees (Extra Trees)

## Task for Claude

Prepare an academically accurate, visually engaging presentation
answering the lecturer's question:

> **Can introducing additional randomness into tree construction improve
> classification generalization?**

Explain Extremely Randomized Trees (Extra Trees), random split
thresholds, feature subsampling, and the differences between Extra Trees
and Random Forest. Include a small two-dimensional classification
example and a reproducible Google Colab investigation.

### Audience and presentation style

-   Audience: students who understand basic classification and decision
    trees but may be new to ensemble learning.
-   Teach step by step, defining technical terms when first used.
-   Use concise slide text, clear diagrams, decision-boundary plots, and
    speaker notes.
-   Use one consistent example throughout where possible.
-   Do not invent experiment results or claim Extra Trees is always
    better or faster.
-   Cite the original paper and official scikit-learn documentation.

## Suggested slide-by-slide structure

### 1. Title and guiding question

**Extremely Randomized Trees: Can More Randomness Improve
Generalization?**

Introduce the central question and the plan: algorithm explanation,
visual example, experiment, and conclusion.

### 2. Classification and generalization

Introduce a binary classification problem with two numeric features
(`x1`, `x2`) and two classes. Show a scatter plot.

Explain: - Classification: assigning a class to a new sample. -
Generalization: performing well on unseen data, not merely the training
set.

### 3. From one Decision Tree to an ensemble

Explain a tree's nodes, feature questions, splits, branches, and leaves.
Then explain ensemble learning: combining multiple models. For
classification, predictions are commonly combined by majority voting;
for regression, by averaging.

### 4. Random Forest overview

Explain the standard Random Forest approach: 1. Each tree is trained on
a bootstrap sample of the training data (sampling with replacement, by
default in scikit-learn). 2. At each node, a random subset of features
is considered. 3. The algorithm searches candidate split points for the
selected features and chooses the best split according to a criterion
such as Gini impurity. 4. Tree predictions are combined.

### 5. Extra Trees overview

Explain the Extra Trees process: 1. Build an ensemble of decision trees.
2. At each node, randomly select a subset of features. 3. Generate
random candidate thresholds for those selected features. 4. Evaluate the
candidate splits using a criterion such as Gini impurity. 5. Choose the
best candidate among the randomly generated candidates. 6. Continue
recursively until stopping conditions are met. 7. Combine tree
predictions, usually by majority voting for classification.

**Important:** Extra Trees does not blindly accept a random threshold.
It evaluates random candidates and selects the best among them.

In scikit-learn, `ExtraTreesClassifier` defaults to `bootstrap=False`
(uses the full training sample for each tree), while
`RandomForestClassifier` defaults to `bootstrap=True`. These are
implementation defaults and can be changed.

### 6. The key algorithmic differences

Use a side-by-side diagram.

  -----------------------------------------------------------------------
  Aspect                  Random Forest           Extra Trees
  ----------------------- ----------------------- -----------------------
  Multiple decision trees Yes                     Yes

  Random feature subset   Yes                     Yes
  at each split                                   

  Threshold selection     Searches candidate      Generates random
                          split points and        candidate thresholds,
                          selects the best        evaluates them, selects
                                                  the best candidate

  Bootstrap sampling in   Yes                     No
  scikit-learn by default                         

  Classification          Majority vote           Majority vote
  aggregation                                     
  -----------------------------------------------------------------------

Avoid saying Random Forest checks every mathematically possible
threshold. Say it searches the candidate split points used by the
implementation.

### 7. Small two-dimensional example: random candidate thresholds

Construct a small reproducible dataset with exactly two features (`x1`,
`x2`) and a binary class label.

Show: - A scatter plot of the two classes. - Several possible vertical
splits (`x1 <= t1`, `x1 <= t2`) and horizontal splits (`x2 <= u1`,
`x2 <= u2`). - How different thresholds partition the same points into
different regions. - Several randomly generated candidate thresholds for
one node. - The weighted Gini score for each candidate and the selected
candidate.

Make clear that a threshold is a numeric boundary on one feature. A tree
applies splits recursively, creating more complex decision regions.

### 8. How does a tree evaluate a split? Gini impurity

Explain intuitively: a pure node contains one class; a mixed node
contains multiple classes.

For class proportions (p_1, `\ldots`{=tex}, p_K):

\[ Gini = 1 - `\sum`{=tex}\_{k=1}\^{K} p_k\^2 \]

For a split into left and right children:

\[ Gini\_{`\text{split}`{=tex}} = `\frac{N_L}{N}`{=tex}Gini_L +
`\frac{N_R}{N}`{=tex}Gini_R \]

The preferred split has lower weighted child impurity (or equivalently,
higher impurity reduction). Define every symbol and show a tiny
numerical example or diagram.

### 9. Why introduce additional randomness?

Explain: - Randomness can make individual trees more diverse. - Diverse
trees may make less-correlated errors. - Combining less-correlated
models can improve an ensemble. - But randomness can also weaken
individual trees and increase bias.

Do not claim diversity automatically improves accuracy.

### 10. Mathematical focus: bias--variance tradeoff

Explain: - **Bias:** systematic error from a model that is too
restrictive or misses patterns. - **Variance:** sensitivity to the
particular training sample. - **Ensembling:** combining predictions can
reduce variance, especially when tree errors are not highly
correlated. - **Extra randomness:** may reduce correlation among trees,
but too much randomness can increase bias.

A conceptual regression-style decomposition may be shown:

\[ Expected prediction error `\approx `{=tex}Bias\^2 + Variance +
Irreducible noise \]

State that this is a conceptual decomposition; classification error has
more nuanced decompositions.

Use a visual comparing individual tree boundaries with the ensemble
boundary.

### 11. Google Colab experiment: fair comparison

Compare `ExtraTreesClassifier` and `RandomForestClassifier` using: - The
same generated two-dimensional dataset. - Exactly the same train/test
partition. - The same metrics. - One hyperparameter changed at a time. -
Reproducible random seeds.

Use a stratified split, for example 70% train and 30% test. Report
accuracy and confusion matrices; optionally precision, recall, and
F1-score.

Do not tune against the test set. If model selection is needed, use
cross-validation or a validation set drawn from the training data.

### 12. Experiment A: number of trees

Vary `n_estimators`: `[10, 50, 100, 300]`.

Compare both algorithms with all other settings held fixed. Plot test
accuracy against number of trees; optionally show training time.

Explain that more trees often stabilize ensemble predictions but
increase computational cost. Accuracy need not rise monotonically.

### 13. Experiment B: maximum tree depth

Vary `max_depth`: `[2, 3, 5, 10, None]`.

Use the same settings for both models. Explain: - Shallow trees may
underfit and have higher bias. - Deep trees can capture complex
patterns; individual trees may have high variance. - The ensemble may
reduce variance, but depth still affects the model. - The best depth
depends on the dataset.

### 14. Experiment C: feature subsampling

Vary `max_features`: `[1, 2, "sqrt"]` for the two-feature dataset.

Explain that `max_features` controls how many features are considered at
each split; it does not change how many features exist in the dataset.
For two features, `"sqrt"` resolves to one feature.

Discuss the effect on split choices and tree diversity. Optionally add a
separate higher-dimensional experiment to make feature subsampling
effects more visible, while retaining the required two-dimensional
example.

### 15. Results and interpretation

Populate this slide only after running the notebook. Include: - A table
comparing both algorithms. - Charts for number of trees, maximum depth,
and feature subsampling. - A short interpretation of the observed
trends. - Limitations and unexpected findings.

Do not fabricate values. Do not generalize one synthetic dataset's
winner to all classification problems.

### 16. Answer the lecturer's question

Use a nuanced conclusion such as:

"Potentially, yes. Additional randomness can create more diverse trees
and reduce correlation among their errors. When tree errors are
sufficiently diverse, combining them can improve generalization by
reducing ensemble variance. However, randomness can also weaken
individual trees and increase bias. The benefit therefore depends on the
dataset and parameter settings and must be measured on unseen data."

### 17. Takeaways and questions

Summarize: 1. Both methods combine multiple decision trees. 2. Both use
feature subsampling. 3. Extra Trees adds random candidate split
thresholds. 4. In scikit-learn, their default bootstrap settings differ.
5. More diversity can help, but excessive randomness can hurt. 6.
Bias--variance tradeoff explains why there is no universal winner.

------------------------------------------------------------------------

## Google Colab notebook requirements

Create a runnable notebook with Markdown explanations above code cells.
Use Python, NumPy, pandas, Matplotlib, and scikit-learn.

### A. Create a two-dimensional dataset

Use a reproducible dataset such as:

``` python
from sklearn.datasets import make_moons

X, y = make_moons(
    n_samples=400,
    noise=0.25,
    random_state=42
)
```

This dataset has exactly two numeric features. Plot the points, colored
by class.

### B. Demonstrate random candidate thresholds

Build an educational one-node demonstration: 1. Select one feature, such
as `x1`. 2. Generate several random threshold candidates within that
feature's training range. 3. For each threshold, divide training samples
into left and right groups. 4. Calculate weighted Gini impurity. 5. Plot
the vertical partition line and show the groups. 6. Highlight the best
candidate among those shown.

Repeat for `x2` if useful. Label this as an educational illustration of
the Extra Trees idea. Do not claim manually generated candidates exactly
reproduce scikit-learn's internal implementation.

### C. Create one fixed train/test split

Use `train_test_split` once with `stratify=y` and a fixed
`random_state`. Reuse exactly the same `X_train`, `X_test`, `y_train`,
and `y_test` for all comparisons.

### D. Baseline comparison

Use:

``` python
from sklearn.ensemble import ExtraTreesClassifier, RandomForestClassifier

extra_trees = ExtraTreesClassifier(
    n_estimators=100,
    max_depth=None,
    max_features="sqrt",
    bootstrap=False,
    random_state=42,
    n_jobs=-1
)

random_forest = RandomForestClassifier(
    n_estimators=100,
    max_depth=None,
    max_features="sqrt",
    bootstrap=True,
    random_state=42,
    n_jobs=-1
)
```

Fit both on the same training data and evaluate on the same test data.
Report actual accuracy and confusion matrices. Plot both decision
boundaries with matching axes and color scales.

### E. Controlled hyperparameter experiments

Change one parameter at a time, keeping the same train/test partition
and all other settings fixed.

-   `n_estimators`: `[10, 50, 100, 300]`
-   `max_depth`: `[2, 3, 5, 10, None]`
-   `max_features`: `[1, 2, "sqrt"]`

Run both algorithms for each setting. Store actual metrics in DataFrames
and plot the results. Explain what the experiment does and does not
prove.

Optionally repeat model training with several model random seeds or use
cross-validation on the training data to assess variability. Do not tune
repeatedly on the test set and then present that same test score as an
unbiased final estimate.

### F. Reproducibility and good practice

-   Set random seeds.
-   Print package versions if useful.
-   Avoid data leakage.
-   Feature scaling is generally unnecessary for tree-based models.
-   Explain that synthetic data is educational and may not represent
    real-world classification.
-   Report only results actually produced by running the notebook.

------------------------------------------------------------------------

## Technical accuracy checklist

Before finalizing, verify that:

-   [ ] Extra Trees means Extremely Randomized Trees.
-   [ ] Both methods build multiple decision trees.
-   [ ] Both methods use feature subsampling at each split in the
    configurations discussed.
-   [ ] Extra Trees generates random candidate thresholds, evaluates
    them, and selects the best candidate.
-   [ ] Random Forest searches candidate split points for the selected
    features.
-   [ ] In scikit-learn, Random Forest defaults to `bootstrap=True`.
-   [ ] In scikit-learn, Extra Trees defaults to `bootstrap=False`.
-   [ ] Bootstrap settings are configurable, not immutable definitions.
-   [ ] Classification uses voting; regression commonly averages
    predictions.
-   [ ] `max_features` controls features considered at each split.
-   [ ] `max_depth` controls tree depth.
-   [ ] `n_estimators` controls the number of trees.
-   [ ] More randomness does not guarantee higher accuracy.
-   [ ] More trees do not guarantee monotonically increasing test
    accuracy.
-   [ ] Both models use the same train/test partition in the experiment.
-   [ ] Results are real, not invented.
-   [ ] The conclusion addresses both potential variance reduction and
    potential bias increase.

## References

Cite relevant sources on the slides:

1.  Geurts, P., Ernst, D., & Wehenkel, L. (2006). *Extremely randomized
    trees*. Machine Learning, 63, 3--42.
    https://doi.org/10.1007/s10994-006-6226-1
2.  Scikit-learn --- ExtraTreesClassifier:
    https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html
3.  Scikit-learn --- RandomForestClassifier:
    https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html
4.  Scikit-learn --- Ensemble methods:
    https://scikit-learn.org/stable/modules/ensemble.html

Use the original paper for the algorithm's motivation and formal
description, and scikit-learn documentation for implementation-specific
defaults and parameters.

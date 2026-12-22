# Storyline v2: Extremely Randomized Trees

Version 2, 21 December 2026: a redesign of how the subject is taught, as the user asked. Version 1 (18 slides, approved 19 December 2026) is kept in `archive/v1/`.

- **Governing thought:** extra randomness can improve generalization, because it makes trees err less alike and lowers variance. It costs individual tree strength, so the gain must be measured, not assumed.
- **Audience:** first-time learners of ensembles; graded by the lecturer.
- **Teaching route:** Explain → Demonstrate → Compare → Experiment → Conclude. Every term is defined before it is used. One running example (16 points, two features, two classes) is used by the concept slides, both animations, the playground and the Gini examples.
- **Interactive parts:** step-by-step Random Forest demonstration (slide 10, 9 steps), Extra Trees demonstration (slide 12, 10 steps), and a playground (slide 14). All are computed live in the page by `source/scripts/10-ml.js`; they are teaching implementations, labelled as such, not scikit-learn's code.
- **Experiment slides** each show: question, what changed, labels (defaults vs controlled; one split vs averaged), how to read the chart, result and conclusion.

| # | Section | Conclusion title |
|---|---|---|
| 1 | Introduction | Extremely Randomized Trees: Can More Randomness Improve Generalization? |
| 2 | Introduction | Our question: can building trees with more randomness make them better on new data? |
| 3 | Classification and generalization | Classification means predicting a class from measured features |
| 4 | Classification and generalization | Generalization: a classifier is judged on points it has never seen |
| 5 | Trees and ensembles | A decision tree asks yes/no questions, one feature and one threshold at a time |
| 6 | Trees and ensembles | A good question leaves each side as pure as possible: one class, not a mix |
| 7 | Trees and ensembles | One deep tree depends on its sample: three samples give three different trees |
| 8 | Trees and ensembles | An ensemble lets many trees vote, so their individual mistakes can cancel out |
| 9 | Random Forest | Random Forest makes trees different with random data and random features, then searches for the best threshold |
| 10 | Random Forest | Watch Random Forest build a tree: sample, pick features, search, keep the best |
| 11 | Extra Trees | Extra Trees keeps the skeleton but draws thresholds at random, then keeps the best |
| 12 | Extra Trees | Watch Extra Trees build a tree: draw thresholds at random, then keep the best of them |
| 13 | Comparison and playground | Same skeleton, one different rule: Random Forest searches thresholds, Extra Trees draws them |
| 14 | Comparison and playground | Change the settings and watch both algorithms respond |
| 15 | Gini impurity | Gini impurity is the chance that two points drawn from a group belong to different classes |
| 16 | Gini impurity | Weighted Gini scores a whole split, so a tree can compare candidate cuts |
| 17 | Why randomness helps: bias and variance | Averaging helps only when trees make different mistakes, and random thresholds make them less alike |
| 18 | Why randomness helps: bias and variance | Bias: a model too simple to follow the pattern stays wrong, whichever sample it sees |
| 19 | Why randomness helps: bias and variance | Variance: a deep tree changes with every sample, and averaging many trees smooths it out |
| 20 | Why randomness helps: bias and variance | Random thresholds halved the variance and added a little bias in our measurement |
| 21 | Methodology | We tested one question at a time, and we label every result by how it was produced |
| 22 | Results | On one split with default settings, Extra Trees made 8 errors and Random Forest 10: too close to call |
| 23 | Results | Beyond about 50 trees, accuracy barely changes, but training time keeps growing |
| 24 | Results | With very shallow trees Extra Trees underfits; from depth 5 it is ahead on this split |
| 25 | Results | With two features, max_features moves accuracy by under one point; with 20 features it matters more |
| 26 | Results | When only the threshold rule differs, random thresholds win; with defaults, Random Forest is slightly ahead |
| 27 | Discussion | What the results mean, and what one synthetic dataset cannot tell us |
| 28 | Answer | Potentially yes: extra randomness can improve generalization, but at a price |
| 29 | Answer | More randomness is a trade to measure, not a guaranteed win |
| 30 | References | References |

# Strategy

**Governing thought:** Extra randomness can improve generalization, because it makes trees err less alike and lowers variance. It costs individual tree strength, so the gain must be measured, not assumed.

**Audience:** students who know classification and single decision trees but not ensembles. The lecturer grades accuracy, so every claim is either sourced, measured in our notebook, or labelled as a standard definition.

**After the talk they can:**
1. State the one step where Extra Trees and Random Forest choose differently: the threshold.
2. Compute a weighted Gini score by hand.
3. Explain the bias-variance trade behind extra randomness.
4. Answer the lecturer's question with evidence, including its limits.

**Arc (teaching spiral inside the fixed 17-slide order):**
question (1) → foundations (2-3) → two algorithms and their difference (4-6) → worked example (7-8) → why it could work, and its price (9-10) → test (11-14) → what the evidence says (15) → answer (16) → takeaways (17) → references (18).

**Turning point:** slide 15. Slide 11 tempts the audience to call Extra Trees the winner (8 errors against 10). Forty fresh training sets reverse that order, and switching bootstrap off in both models shows what random thresholds do by themselves.

**Motif:** the same moons dataset and the same two model colors throughout. The question on slide 1 is answered word for word on slide 16.

**Constraints:** 17 slides in fixed order plus references; about 26 minutes at 1.5 minutes per slide; live projector and PDF; offline.

**Tone:** plain, precise, honest about uncertainty. No "always better", no "always faster".

# Knowledge gaps and conflicts

## Inaccessible sources
- **W1 is partial.** The DOI page gives the abstract, citation metadata and reference list. The article body is only in a PDF linked from that page (https://link.springer.com/content/pdf/10.1007/s10994-006-6226-1.pdf). The page offers "Download PDF" without a visible paywall, but the link was not followed because mode A needs the user's permission. Access to the PDF is therefore untested. **Unblock: the user allows that link, or uploads the PDF.**

## Missing evidence (paper body not read)
- How many cut-points the paper draws per feature. brief.md says one; only scikit-learn confirms this [F1].
- The paper's aggregation rule. brief.md says majority vote; unverified.
- That "totally randomized trees" means K=1. The abstract says only "in the extreme case" [F22].
- The paper's accuracy results, timings, default parameter values and bias/variance results.

## Missing evidence (scikit-learn pages)
- How Random Forest enumerates candidate thresholds (e.g. midpoints). Say "searches candidate split points".
- That "sqrt" of 2 features becomes 1. The docs give only `sqrt(n_features)`; confirm from the fitted trees' `max_features_` in the notebook.
- The Gini formula and the Bias² + Variance + noise decomposition are not in the passages read. Both come from requirements.md; present them as standard definitions, not as cited to W1–W4.

## Conflicts
- **C1, aggregation.** requirements.md (slides 3, 5, 6, checklist) says majority vote. W2, W3 and W4 say scikit-learn averages probabilities [F9, F10]. W4 also once says random forests "use a majority vote", in its boosting comparison. Recommended: "scikit-learn: average class probabilities (soft vote)". **Affects a key message.**
- **C2, several thresholds.** requirements.md slide 7 shows several random thresholds for a node. With one per feature [F1], several on one feature is an illustration and must be labelled.
- **C3, citation.** requirements.md omits the issue number; the full form is 63(1), 3–42.

## Stale data
- The `/stable/` docs are 1.10.0. Check that the notebook's scikit-learn version has the same defaults.
- W2 contains an "Added in version 1.11" note although its title says 1.10.0. Unexplained; it does not touch any fact used here.

## Assumptions
- F1's wording comes from W2's missing-values paragraph; it is read as describing the general rule, consistent with W4.

## Update 2026-12-19
Resolved: with the user's permission the publisher PDF was opened (pp. 3-7). One cut-point per attribute, best of K, full sample and majority vote are now verified for the paper (see the last six facts). Still unread: the paper's empirical and bias/variance sections, so its experimental results are not cited.

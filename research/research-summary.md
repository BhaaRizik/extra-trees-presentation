# Research summary — Extra Trees vs Random Forest

Mode: A — USER_PROVIDED_SOURCES · 4 sources (3 read in full where relevant, 1 partial) · prepared 2026-12-19

## Question
Can introducing additional randomness into tree construction improve classification generalization?

## Answer in brief
Potentially. scikit-learn says random thresholds usually reduce variance a bit more than Random Forest, at the expense of slightly more bias [F12: W4]. Random Forest looks for the most discriminative thresholds; Extra Trees draws one random threshold per considered feature and keeps the best split [F1, F5: W2, W4]. In scikit-learn, both average class probabilities [F9, F10], and only Random Forest bootstraps by default [F8]. The paper's abstract names computational efficiency as the main strength besides accuracy [F21: W1].

## Confidence
- Solid: scikit-learn behaviour and defaults (official docs, version 1.10.0).
- Limited: anything attributed to the paper beyond its abstract.
- Missing: evidence for this dataset, which comes from the notebook.

## Scope statement
Read: the three scikit-learn pages (the guide's forest sections closely, not its boosting or stacking sections) and the paper's DOI landing page. No web search, and no links followed, including the paper's PDF link.

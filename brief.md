# Brief — Extremely Randomized Trees: Can More Randomness Improve Generalization?
Type: academic lecture/presentation · Language: en (ltr) · Duration: not specified (about 25–30 min) · Slides: 17 fixed by requirements.md + 1 references slide
Objective: After this presentation, students can explain how Extra Trees differs from Random Forest and answer, with evidence, whether extra randomness improves classification generalization.
Audience: students who know basic classification and decision trees, new to ensembles. The lecturer grades it.
Research mode: A (user-provided sources only) — the four references in requirements.md
Must include: the 17-slide structure, formulas with every symbol defined, 2-D example, real notebook results, speaker notes, citations
Must avoid: invented results, "always better/faster", "RF checks every possible threshold", "diversity automatically improves accuracy"
Delivery: live, projector; also PDF
One running example: make_moons(n_samples=400, noise=0.25, random_state=42), split 70/30 stratified, random_state=42

## Deliverables
1. presentation.html (offline, interactive, speaker notes)   2. presentation.pdf
3. notebook/Extra_Trees_vs_Random_Forest.ipynb (executed, Colab-ready) + notebook/results/
4. research/ package   5. quality-report.md   6. source/ (editable)

## Precision points beyond requirements.md
- scikit-learn draws ONE random threshold per considered feature and keeps the best of those splits [F1, F2]. Several thresholds on one feature is a teaching illustration only. The paper does the same [F27, F28].
- With 2 features, "sqrt" = 1 feature, hence normally one candidate per node: no real "best of" choice. max_features=2 normally gives two. ("Normally", because the search may inspect further features until it finds a valid partition [F19].)
- scikit-learn forests average class probabilities rather than counting one vote per tree [F9, F10]. Majority voting is the general idea. The paper uses majority vote [F31].
- With default settings, ET and RF differ in two ways at once: threshold rule and bootstrap [F8]. A gap between default models cannot be credited to thresholds alone.

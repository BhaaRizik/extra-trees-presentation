# Key findings

1. **Extra randomness is a trade: usually a bit less variance, slightly more bias.** [F11, F12, F14: W4] — verified
   So what: this is the answer to the lecturer's question; keep "usually". Visual: bias/variance trade diagram.
2. **The threshold rule is the core difference.** Random Forest seeks the most discriminative threshold; Extra Trees draws one at random per considered feature and keeps the best. [F1, F2, F3, F4, F5, F6: W1, W2, W3, W4] — verified for scikit-learn
   So what: slides 5–7. Several thresholds on one feature is a teaching illustration only.
3. **Default bootstrap differs: RF True, ET False.** [F8: W2, W3, W4] — verified
   So what: with defaults, two things change at once, so a gap between models cannot be credited to thresholds alone.
4. **scikit-learn averages class probabilities.** [F9, F10: W2, W3, W4] — verified, one wording conflict in W4
   So what: correct the "Majority vote" row on slide 6.
5. **Averaging works because tree errors are somewhat decoupled.** [F13: W4] — verified
   So what: slides 9–10; "some errors can cancel", not "diversity improves accuracy".
6. **max_features sets features per split, default "sqrt", but the search can go past it to find a valid partition.** [F7, F18, F19: W2, W3] — verified
   So what: slide 14; say "normally one candidate" when max_features=1.
7. **Other shared defaults: 100 trees, no depth limit, min_samples_split=2.** [F15, F16, F17: W2, W3] — verified
   So what: the notebook baseline matches the defaults for these.
8. **More trees give diminishing returns and cost time.** [F20: W4] — verified
   So what: slide 12.
9. **The paper's abstract claims computational efficiency and describes "totally randomized trees" as the extreme case; randomization strength is tunable.** [F21, F22, F23, F24: W1] — verified as authors' claims
   So what: cite as the authors' claim; it does not support "always faster".
10. **Split scoring weights children by sample share; tune with cross-validation.** [F25, F26: W2, W3, W4] — verified
   So what: slides 8 and 11.

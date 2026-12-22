# Quality report: Extremely Randomized Trees
2026-12-19 · engine 1.0.0 · 18 slides · English, LTR · subtle motion · research mode A · QA round 2, report only

## Verdict
Overall **8.8 / 10** (round 1: 8.3). No critical issues. One visible defect, the clipped "g" on slide 5, should be fixed before delivery. The rest is minor. The score is just under the 9.0 target.

## Scores
| Dimension | Weight | Score | Evidence |
|---|---|---|---|
| Content accuracy | 15% | 9.2 | Results match the new `summary.json`. Threshold effect shown with equal bootstrap settings (15); +1.79 only in notes, with its caveat. Slide 16 range omits "1 feature per split" |
| Narrative quality | 15% | 9.0 | Titles carry the argument. Slide 7 now leads correctly into slide 8. "Theory" is missing from the slide 1 plan |
| Audience relevance | 10% | 8.8 | Precision, recall and F1 explained; Random Forest depth result explained (13). Slide 15 notes are long |
| Visual design | 15% | 9.0 | Distinct partition identity, varied compositions (1, 5, 7, 17) |
| Typography | 10% | 8.3 | Clipped descender and a tight label (5), single word on the last line (16) |
| Data visualization | 10% | 9.0 | True numeric time axis (12), inset axis corrected (13), cut labels on the right sides (8), settings labelled (10) |
| Consistency | 10% | 8.7 | Encodings stable. Small anchor shifts on 6 and 10 |
| Readability | 10% | 7.8 | 11 slides exceed 100 words including ticks; slide 8 has 160 |
| Technical integrity | 5% | 8.5 | 0 critical. 3 automated majors: 2 false positives, 1 density |

## Automated QA
Critical 0, major 3 (slide 7 contrast twice, slide 8 density), minor 10 (text density). PDF: 18 pages, maximum difference from HTML 0.06%, no findings. Keyboard navigation reached the last slide.

## How content was checked
- Round 2: PNGs 4 to 10 and 12 to 16 were read again at full size. Slides 1, 2, 3, 11, 17 and 18 were viewed in round 1 only.
- A script compared the decimal and percentage values on all slides, in all notes and in notebook section H with the new `summary.json`. The unmatched ones were axis ticks or limits, a section number, and "minus 1.15" written in words. Counts and milliseconds were checked by eye.
- Mark positions were checked against axes by reading coordinates on slides 10, 12, 13 and 15 in round 2, and on 9 and 14 in round 1.
- All notes were read against the builds; the order matches.
- The PDF was checked through its automated report; only page 10 was opened, in round 1. The notebook was read, not re-run. The paper and scikit-learn pages were not reopened.

## Technical accuracy checklist
All items in `requirements.md` are met. Both round 1 gaps are closed: every symbol on slide 8 is defined, and the effect of max_features on tree diversity is in the slide 14 notes.

## Slide review
| # | Verdict | Notes |
|---|---|---|
| 1 | Minor | Plan lacks "Theory" |
| 2 to 4 | Pass | |
| 5 | Major | Clipped "g"; tight label in step 2 |
| 6 | Pass | Source line anchor, accepted |
| 7 to 9 | Pass | Slide 8 is dense |
| 10 | Pass | Title rule anchor, accepted |
| 11 to 14 | Pass | |
| 15 | Minor | One unclear "that" in the notes |
| 16 | Minor | Single word on the last line; scope of the range |
| 17, 18 | Pass | |

## Issues fixed during QA
| Round | Slide | Issue | Verified |
|---|---|---|---|
| 1 | 15, 16, notebook | +1.79 shown without its caveat; comparison with bootstrap in both models added | Yes |
| 1 | 13 | Inset axis line; Random Forest depth result | Yes |
| 1 | 8 | Cut labels; undefined symbols; 0.408 derivation | Yes |
| 1 | 10 | Mixed settings labelled; notes cover both rows; four decimals | Yes |
| 1 | 12 | Time axis spacing | Yes |
| 1 | 4 to 7, 9, 14, 15 | Labels and notes wording | Yes |

## Remaining limitations
Open items are in `qa/repair-list.md`. One synthetic dataset. The slide 15 intervals cover variation between training sets, with one shared test set of 10,000 points. The paper's own experimental results were not read and are not cited.

## Files
`presentation.html`, `presentation.pdf`, `notebook/Extra_Trees_vs_Random_Forest.ipynb`, `qa/repair-list.md`

## After round 2 (added by the orchestrator, not re-scored)
R1-R6 were applied after the 8.8 score above and the deck was rebuilt. R7 (two anchor offsets) is accepted. See qa/automated-qa.md for the final automated result.

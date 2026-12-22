# Design proposal: Extremely Randomized Trees

Two concepts, each with three rendered sample slides: the title, the one-node split, and the Random Forest / Extra Trees comparison. All points, thresholds and scores come from `notebook/results/`.

**Recommendation: Concept A, Partition.**

## Design analysis

| Question | Answer | Effect on the design |
|---|---|---|
| Who is in the room? | Students new to ensembles, and a lecturer who grades accuracy | Every mark is labelled and traceable; no decoration posing as data |
| Where is it shown? | Classroom projector, then PDF | Strong contrast, body text at least 24 px, marker shapes as well as colour |
| What shape is the content? | 2-D scatters, straight cuts, boundary maps, formulas, small tables | The plot is the main image on most slides; formulas need a real italic |
| Brand rules? | None | The identity comes from the algorithm: straight cuts that divide a space |
| Mood | Clear, exact, curious | |

Rules shared by both concepts:

- Four colours keep one meaning in the whole deck: class 0, class 1, Extra Trees, Random Forest.
- Class 0 is always a circle and class 1 always a triangle.
- In line charts, Extra Trees uses a filled square and Random Forest a hollow diamond, with the name written at the line end.
- A dashed line is a candidate threshold. A solid line is the kept threshold.

## Concept A: Partition

**Idea.** A tree cuts a plane into rectangles, and so does every slide. The title background is a real tree from our Extra Trees forest, and the title sits inside the region that tree calls class 0.

**Directions blended:** modern minimalist, academic, and flat poster colour.

| Token | Hex | Role | Contrast |
|---|---|---|---|
| bg | `#FFFFFF` | canvas | |
| text | `#111820` | text and cut lines | 17.9 on white |
| text-muted | `#48535F` | notes, sources | 7.8 on white |
| class0 | `#1B4F9C` | class 0 marks | 7.9 on white, 6.2 on the class 1 field |
| class1 | `#B84E00` | class 1 marks | 5.1 on white, 3.8 on the class 0 field (marks only) |
| class0-field / class1-field | `#CFE0F6` / `#FFDDB8` | predicted regions | carry dark text |
| class1-solid | `#F28C28` | title and section fields only | 7.3 with dark text; never white text |
| et / et-field | `#7C0340` / `#F3D9E3` | Extra Trees | 10.8 on white |
| rf / rf-field | `#2D7E86` / `#D3E9EB` | Random Forest | 4.7 on white; table header uses `#236A72` (6.2 with white) |

- **Type:** `ibm-plex-sans` 400/600/700 for everything except formulas; `source-serif-4` with italic for formulas. Title slide 106, slide titles 54–60, key statements 38, body 30, small 24, sources 20.
- **Layout:** cells that run to the slide edge, separated by 5 px cut lines. Left margin 88 px. A plot normally takes two thirds of the slide. No floating cards.
- **Signature:** T-junction cuts. In the comparison table, the column is cut where the methods differ and left whole where they agree.
- **Charts:** white canvas, no frame, few gridlines, labels on the data. Regions are flat fill with a dark boundary. Probability maps run from the class 0 field to the class 1 field through white.
- **Diagrams:** square-cornered nodes, right-angled connectors, 3 px lines.
- **Images and icons:** none. The data is the image.
- **Risks:** strong colour fields can overpower text, so solid fields stay on the title and closing slides. Random Forest teal on a tinted field is only 3.5–3.7, so use it there for thick lines, not small text. Slides 13 and 15 need white cells, not tinted ones.

Samples:
- `design-concepts/a/previews/slide-01.png`
- `design-concepts/a/previews/slide-02.png`
- `design-concepts/a/previews/slide-03.png`

## Concept B: The Draw

**Idea.** A lecture on a green board. Random thresholds are chalk lines drawn across the whole slide, and the kept one becomes solid. On the one-node slide each line runs from the scatter to its score, beside the curve of a full search.

**Directions blended:** academic, editorial, and a dark canvas.

| Token | Hex | Role | Contrast on bg |
|---|---|---|---|
| bg | `#0F2E28` | board green canvas | |
| text | `#F4F5EE` | text | 13.3 |
| text-muted | `#BFD0C8` | notes, axes | 9.1 |
| class0 | `#5FB0F5` | class 0 | 6.3 |
| class1 | `#F2A01E` | class 1 | 6.8 |
| et | `#F2B9C9` | Extra Trees | 8.7 |
| rf | `#C7F075` | Random Forest | 11.2 |

- **Type:** `source-serif-4` with italic for everything, formulas included. Title slide 94, slide titles 58, table headings 38, body 30, small 25, sources 20.
- **Layout:** open page with 112 px side margins. Plots share an axis across panels, and notes sit in the margin. Thin rules only.
- **Signature:** the dashed line that becomes solid, at real threshold positions.
- **Charts:** lines and dots with no filled areas. Two panels on one slide share a scale.
- **Diagrams:** thin line trees with no boxes around text.
- **Images and icons:** none.
- **Risks:** dark slides look flat in a lit classroom. Boundary maps on slides 1, 10 and 17 need large fills, which fight a line-only style. Extra Trees pink is hard to tell from muted text for some colour-blind viewers, so it always needs a label or thick stroke. Printing uses a lot of ink.

Samples:
- `design-concepts/b/previews/slide-01.png`
- `design-concepts/b/previews/slide-02.png`
- `design-concepts/b/previews/slide-03.png`

## Colour-blind check

Simulated for protanopia, deuteranopia and tritanopia. The figure is the smallest OKLab distance (×100) between any two of the four colours across those three types; higher is easier to tell apart. The markers and labels above cover the closest pairs.

| Concept | Smallest distance | Closest pair |
|---|---|---|
| A | 10 | class 0 and Random Forest, tritanopia |
| B | 10 | class 1 and Extra Trees, tritanopia |

## Why Concept A

1. **It fits the content.** Scatters, boundary maps and tables all become regions, which is what the algorithm produces.
2. **It survives the room.** Dark marks on a light canvas stay readable with the lights on, and the PDF prints well.
3. **The comparison explains itself.** The table shows where the methods differ before anyone reads it.

One idea from B is worth bringing into A: the score curve beside the scatter on a shared axis. It suits the mini charts on slide 6.

## Motion

**Profile: `subtle`, with `fade` transitions.** Motion only reveals the next reasoning step. Cut lines use `draw`, text uses `fade`, and there are no counters or zooms. The PDF shows every finished state.

Five slides gain most from step builds:

| Slide | Build |
|---|---|
| 5 Extra Trees steps | Draw random thresholds, score them, keep the best, repeat |
| 7 One-node split | Points, then x1 lines, then x2 lines, then the kept line turns solid and its two sides fill |
| 8 Gini | Formula, then left child, then right child, then the weighted result |
| 10 Bias and variance | Three single trees, then the combined boundary, then the measured values |
| 15 Results | Single-split table first, then the 40-training-set rows that change the reading |

The other slides can keep the short builds in `storyline.md`, or appear complete.

## Status

Both sample decks pass `pa all` with no critical or major findings. The remaining minor notes are one 17 px subscript in A and word count: these samples hold more text than the 50-word budget in `storyline.md`, because each one combines content from two planned slides or shows the full table.

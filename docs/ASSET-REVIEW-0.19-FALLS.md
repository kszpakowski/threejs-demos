# Waterfall and terrace ratings · 0.19.0

This batch covers four waterfall parts and six terrace parts from the 56 pending entries after the bridge review. Scores apply to seed 42 defaults. The [import ledger](../catalog/review/imports-0.16/README.md) defines the exported parts. Water motion, spray and adjoining terrain belong to Jungle. No geometry, budgets or prior ratings changed.

## Evidence

Compare the [first shape sheet](../catalog/review/falls-0.19/shape-0.jpg) and [second shape sheet](../catalog/review/falls-0.19/shape-1.jpg) with the [first shaded sheet](../catalog/review/falls-0.19/sheet-0.jpg) and [second shaded sheet](../catalog/review/falls-0.19/sheet-1.jpg). Two visual reviewers covered all frames and the upper and lower 55% respectively, with the upper reviewer owning the overlap. The independent photographic vote counts twice. Add both visual votes and Chrome technical points, divide by five and round once.

The [crossing frames](../jungle/reference/study/crossing/README.md) establish the falls relative to the bridge. [Terraces A](../jungle/reference/study/extensions/01-tarasy-a.png), [B](../jungle/reference/study/extensions/01-tarasy-b.png) and [C](../jungle/reference/study/extensions/01-tarasy-c.png) show the ledges and pools from opposite banks and above. These references cannot establish underwater geometry or the backs of embedded rocks.

## Installed checks

Chrome checks covered view-1, view-3 and view-6, plus terraces A–C. A separate inspection used the following eye and target coordinates in metres. The field of view is vertical. One obstructed bank angle was discarded.

| View | Eye | Target | FOV | Visible evidence |
|---|---|---|---:|---|
| [Outlet](../catalog/review/falls-0.19/view-1-detail.jpg) | 1.3, 1.52, 4.5 | 3.58, 1.18, −1.7 | 50° | The flow separates around the central boulder and rejoins in the pool. |
| [Upper channel](../catalog/review/falls-0.19/view-2-detail.jpg) | 2.22, 4.12, −2.04 | 5.3, 2.4, −5.7 | 55° | The narrow fall sits between dark wet rock faces. Water conceals the bed. |
| [Lower lip](../catalog/review/falls-0.19/view-4-detail.jpg) | 6.9, 6.7, −12.1 | 6.92, 6.38, −15.27 | 59° | Three lower curtains cross the same ledge beneath the twin chutes. |

The terrace surge changed foam coverage at 2,000, [6,000](../catalog/review/falls-0.19/terraces-a-surge-6000.jpg) and 9,400 ms. The stone action changed the pool surface at 700, [1,370](../catalog/review/falls-0.19/terraces-b-stone-1370.jpg) and 2,090 ms. The [bank detail](../catalog/review/falls-0.19/terraces-b-detail.jpg) shows the pale loose stone above the orange rock. These frames establish context only. They do not prove watertight joins or individual submerged cobble contacts.

## First ratings

| Model | Photo | Upper | Lower | Technical | Overall | Visible triangles |
|---|---:|---:|---:|---:|---:|---:|
| cascadeSheet | 43 | 76 | 74 | 89 | 65 | 36,608 |
| cascadeBed | 51 | 72 | 71 | 89 | 67 | 21,632 |
| gorgeBlock | 46 | 52 | 52 | 100 | 59 | 180 |
| cascadeBoulder | 61 | 71 | 73 | 97 | 73 | 980 |
| terraceBank | 42 | 59 | 64 | 82 | 58 | 63,360 |
| terraceBasin | 35 | 60 | 62 | 98 | 58 | 10,640 |
| terraceSpill | 36 | 64 | 59 | 98 | 59 | 1,976 |
| travertine | 55 | 74 | 75 | 84 | 69 | 55,088 |
| terraceCobble | 44 | 49 | 57 | 97 | 58 | 180 |
| ironStone | 66 | 79 | 78 | 99 | 78 | 972 |

## Photographic review

The [independent GLB sheet](../catalog/review/falls-0.19/orbits.jpg) follows table order. D, E and F use (yaw, pitch, distance) of (1.94, 0.18, 2.24), (−1.28, 1.14, 2.30) and (3.10, 0.42, 1.65), in radians and normalized units, centered at the origin with a 32° field of view.

- **Waterfall sheet and bed** have readable forks and steps. E shows a crosshatched surface above nearly parallel rock fingers. Unequal shelves should extend beyond the wet margins and break the water into clear and aerated sections.
- **Gorge block and cascade boulder** differ most in profile. The block fails the shape check at F because triangular planes dominate its rounded mass. Look for fractured shelves and unequal faces. The boulder passes for its hollow and asymmetric crown at D. Keep grain scale consistent over the shoulder at F.
- **Bank and basin** show a clear valley and shallow floor. D exposes thin vertical bank cuts. E reveals a straight pool perimeter and diagonal grid. Vary soil slopes, shallow margins and ripple spacing.
- **Spill and travertine** have a convincing bend and distinct ledges. F shows regular pleats and uniformly colored ridges. Look for separated jets, uneven impact widths, pitted lips and darker wet recesses.
- **Cobble and iron-rich stone** differ in edge wear. D exposes the cobble’s angular sides and dragged grain. Round the transitions. The iron-rich stone passes for asymmetry and mineral patches at E. The installed orange face needs darker damp crevices.

## Visual review

The upper reviewer used a 1,250 × 720 viewport and two sequential drags from canvas center of (+165, +85) and (−275, −135) pixels. The lower reviewer used (+0.31, +0.095) and (−0.54, −0.22) times canvas height from Home. Each inspected all ten models. The largest visual difference was eight points for the cobble. The lower reviewer credited the low wedge profile. The upper reviewer emphasized the sharp cuts. The side view confirms both, so the two votes stand. The waterfall sheet earned higher construction scores than photographic credibility because the branches align but the static material repeats.

Independent catalog inspections succeeded. Reviewers relied on the coordinator’s installed frames after live capture limitations. Exact stone undersides, buried bank margins and channel depth remain uncertain. A dry overhead channel survey, a low upstream photograph and underwater shoreline views would resolve those gaps. External photo searches for [Kuang Si](https://secon.dev/entry/2019/11/22/000000/) and [Penang](https://www.greatstravel.com/image/cache/content/penang_island_malaysia3-850x531w.jpg) did not yield verifiable full-size comparisons. The ratings use the supplied studies and renders.

## Compatibility with 0.18

The review used the 0.19 working tree. At commit 84846b2 the 0.18 generator produced byte-identical shape and shaded sheets for all ten defaults. The catalog scores matched the table above.

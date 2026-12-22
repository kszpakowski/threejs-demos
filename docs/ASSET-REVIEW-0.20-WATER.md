# Water review · 0.20.0

The five lowest Water scores at 3403c33 determined the batch. Three independent reviewers inspected seed 42 defaults. The [shape sheet](../catalog/review/water-0.20/shape-0.jpg) and [shaded sheet](../catalog/review/water-0.20/sheet-0.jpg) follow the table order. Scores describe reloaded GLBs. Chrome supplies technical points. Double the photographic vote, add both visual votes and technical points, divide by five and round once.

| Model | Previous | Photo | Upper | Lower | Technical | Current |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| poolSurface | 44 | 30 | 52 | 43 | 85 | 48 |
| cenotePool | 50 | 36 | 69 | 52 | 100 | 59 |
| poolLitter | 54 | 41 | 74 | 59 | 95 | 62 |
| ravineSpill | 55 | 40 | 62 | 58 | 85 | 57 |
| terraceBasin | 58 | 45 | 67 | 60 | 98 | 63 |

Both visual reviewers inspected the whole frames and their respective 55% regions. Extra poses use origin target, 32° vertical FOV, yaw and pitch in radians and normalized distance. The upper reviewer used (−1.42, .19, 2.18) and (2.23, 1.14, 2.3). The lower reviewer used (1.7, .21, 2.1) and (−1.9, 1.25, 2.3). The photographic reviewer used (1.63, .18, 1.9), (−1.9, 1.31, 2.1) and (2.65, .58, .86). The first ravine export accidentally overwrote the impact colors. Restoring them raised the two visual votes from 56 and 54 to 62 and 58. The photographic vote applies to the corrected export.

## Shape and scene findings

- [River](../catalog/review/water-0.20/view-3-detail.jpg) · [playing](../catalog/review/water-0.20/view-3-moving.jpg). The rectangular standalone grid is a weak silhouette with cloudy patches. The banks hide its limits in Jungle. Independent waves now radiate from both mouths. The [crossing](../jungle/reference/study/crossing/supplied/frame-03.png) does not show the full submerged contour.
- [Cenote](../catalog/review/water-0.20/cenote-b-detail.jpg) · [playing](../catalog/review/water-0.20/cenote-b-moving.jpg). The irregular bowl reads well. Faint radial spokes in the export disappear in context. The live floor and stones follow the same shelf height. The [chamber study](../jungle/reference/study/extensions/02-cenota-b.png) leaves the bottom profile uncertain.
- [Drift](../catalog/review/water-0.20/view-1-detail.jpg) · [playing](../catalog/review/water-0.20/view-1-moving.jpg). Folded blades are recognizable. Broad stains and midribs replace speckling in the integrated recheck. Pointed outlines and amber tones still repeat. A grazing macro would establish edge contact.
- [Ravine](../catalog/review/water-0.20/wreck-b-detail.jpg) · [playing](../catalog/review/water-0.20/wreck-b-moving.jpg). The standalone rim is regular and the strands are straight. Moving low foliage away exposed a mirrored foam pattern. All three reviewers confirmed its removal after rotating and offsetting noise samples. Translucent ribbons soften the contact, though angular tips and a transparency boundary remain. The [wreck study](../jungle/reference/study/extensions/wreck-a.png) obscures the landing. A downstream view would establish the contact.
- [Terraces](../catalog/review/water-0.20/terraces-a-detail.jpg) · [playing](../catalog/review/water-0.20/terraces-a-moving.jpg). The lip reads clearly. The standalone side wedge is hidden by the banks in views A and B. The animated streams vary in width but retain similar spacing and white impacts. A straight cyan band remains in the upper pool from B. The [terrace study](../jungle/reference/study/extensions/01-tarasy-b.png) lacks an end-on cross-section.

## Reproduction

Run Vite, set BASE_URL to its origin, then run the following in installed Chrome with an isolated profile. Water lenses temporarily bypass orbit limits only inside the inspection tab. Public cameras and controls are unchanged.

```sh
JUNGLE_METAL=1 IMPACT_DETAILS=1 IMPACT_WATER=1 node catalog/checkImpact.mjs view-1 view-3 cenote-b terraces-a wreck-a wreck-b terraces-b:stone:700,1370,2090
```

All seven inspection frames changed during playback and held during pause. The stone action changed at all three sample times. These frame comparisons include all visible motion. The lower reviewer also inspected live public views. Two reviewers used coordinated scene frames after slow independent scene loads. All three reviewed the final landing close-ups. The export votes stayed fixed during scene-only revisions.

# Model review 0.13

At `cef3bc7`, the five lowest defaults were microphone and boulder (65 each), then forest, roots and chair (66 each). The next model, shrub, scored 67. Three independent reviewers compared the reloaded GLBs with photographs, beginning with two silhouettes and a clay view. The two regional reviewers saw the full images and overlapping upper and lower 55% crops. One specialist rated photorealism across all views.

## Scores

Each cell gives **overall** followed by photorealism, upper visual, lower visual and technical points. Double the first vote, add the other three and divide by five before rounding. The fresh baseline used the same default seed 42. A dash retains round 2. The remaining 60 entries retain earlier visual votes, including assemblies such as desk, station and the distinct cenoteRoots. Technical points reflect the active generator. Custom variants have no separate visual review.

| Model | Baseline | Round 1 | Round 2 | Round 3 |
|---|---|---|---|---|
| Microphone | **58** 46/45/55/97 | **83** 76/84/81/96 | **85** 81/86/86/93 | — |
| Boulder | **64** 59/53/58/92 | **80** 74/81/76/95 | **82** 74/81/84/95 | **84** 78/84/85/95 |
| Forest tree | **64** 55/55/56/97 | **78** 71/78/75/94 | **84** 78/84/84/95 | **85** 80/85/86/95 |
| Hanging roots | **60** 53/49/59/86 | **75** 68/74/78/87 | **81** 74/80/82/94 | **84** 78/85/85/95 |
| Bentwood chair | **59** 49/47/54/94 | **85** 80/86/87/90 | **87** 83/88/89/90 | — |

None of the five baseline silhouettes earned consensus. The microphone and chair passed after reconstruction. In round 1 the specialist still questioned the other three, particularly the root origins. Round 2 resolved the tree and boulder proportions. A host branch resolved the remaining hanging-root shape concern in round 3. All five final silhouettes passed. The fourth check addressed the in-scene contact only. All three reviewers confirmed the boulder votes after comparing identical standalone A–C exports.

## Photographs and acceptance criteria

- **Microphone**. [55S](https://commons.wikimedia.org/wiki/File:Shure_mikrofon_55S.jpg), [front](https://commons.wikimedia.org/wiki/File:Shure_Super_55_Limited_Edition.jpg) and [side](https://commons.wikimedia.org/wiki/File:Mic200345.jpg). Check a capsule about 1.5 times as tall as wide, with grille slots wrapping over the ends and the hinge below. Round 1 replaced a pole passing through a yoke with a bottom pivot. Round 2 added mapped acoustic fabric behind the ribs and seated the desk lead in the rim. The rear and stand hardware are inferred.
- **Boulder**. [Karst recesses](https://commons.wikimedia.org/wiki/File:Karst_italy_limestone_holes.jpg) and [tilted beds](https://commons.wikimedia.org/wiki/File:Limestone_outcrop_-_geograph.org.uk_-_901042.jpg). Follow sloping planes across the mass and check the shadow breaks beneath them. Round 1 replaced polar mapping and a rounded shell with a six-face mineral atlas and intersecting fracture planes. Round 2 changed root contact only. Round 3 sharpened the ledges and added cavities. Some edges remain soft. The underside and submerged foot are inferred.
- **Forest**. [Rain tree](https://commons.wikimedia.org/wiki/File:Rain_tree.jpg), [trunk and forks](https://commons.wikimedia.org/wiki/File:Samanea_Saman.jpg), [crown profile](https://inaturalist-open-data.s3.amazonaws.com/photos/32279278/medium.jpg) and [basal flare](https://commons.wikimedia.org/wiki/File:Rainforest_ST_Lucia_Buttress_Roots_0312.jpg). Round 1 replaced the pole with a fluted base and low spreading limbs. Round 2 exposed sky between forks. Round 3 staggered sprays and broke up the flare. Width now measures 1.40 times height. Straight outer limbs and sparse tips remain visible. Overhead and underside branching are inferred.
- **Hanging roots**. [Bangalore](https://commons.wikimedia.org/wiki/File:Big_Banyan_Tree_at_Bangalore.jpg) and [Kolkata](https://commons.wikimedia.org/wiki/File:The_great_banyan_tree_in_kolkata.jpg). Check the side depth and how finer drops fork from heavier leaders. Round 1 separated clusters, round 2 curved their origins and added ridges, and round 3 connected them to one woody parent. Depth measures 24% of height. The mounting ends remain visible in isolation. Close junction anatomy is inferred.
- **Chair**. [Cane](https://commons.wikimedia.org/wiki/File:Sedia_thonet_nr_14.jpg), [oblique](https://commons.wikimedia.org/wiki/File:Thonet_Chair_No._14.JPG) and [front](https://commons.wikimedia.org/wiki/File:Thonet-model14KJ.jpg). Compare the air gap between the two bows and the circular stretcher just below the rim. Round 1 rebuilt the continuous bent frame, set the legs under the rim and added a masked cane weave. Round 2 smoothed both bows. The seat underside and fastenings are inferred.

## Matched captures

Sheet rows follow the table order. Jungle pairs show microphone and boulder, forest and cenote roots, then chair and the pool control.

| Round | Shape | Shaded GLBs | Jungle |
|---|---|---|---|
| 0 | [Silhouettes](../catalog/review/exports/radio-shape-r0.jpg) | [Exports](../catalog/review/exports/radio-r0.jpg) | [Scene](../catalog/review/exports/radio-scene-r0.jpg) |
| 1 | [Silhouettes](../catalog/review/exports/radio-shape-r1.jpg) | [Exports](../catalog/review/exports/radio-r1.jpg) | [Scene](../catalog/review/exports/radio-scene-r1.jpg) |
| 2 | [Silhouettes](../catalog/review/exports/radio-shape-r2.jpg) | [Exports](../catalog/review/exports/radio-r2.jpg) | [Scene](../catalog/review/exports/radio-scene-r2.jpg) |
| 3 | [Silhouettes](../catalog/review/exports/radio-shape-r3.jpg) | [Exports](../catalog/review/exports/radio-r3.jpg) | [Scene](../catalog/review/exports/radio-scene-r3.jpg) |

Use the [audit workflow](../.agents/skills/audit-model-quality/SKILL.md) with `REVIEW_SHAPES=1`, IDs `microphone boulder forest roots chair` and `IMPACT_RADIO=1 IMPACT_DETAILS=1` for `view-1 interior-a interior-b interior-c cenote-a cenote-b cenote-c view-7`. Chrome rendered still frames at 960 × 680. Reviewers checked low oblique, side and overhead angles. Some independent live sessions timed out during loading, particularly the specialist's. Those judgments relied on the supplied captures.

The station uses the same chair and microphone builders. The cenote uses the boulder mesh, with separate roots fitted to its triangles. The generic forest tree and hanging roots remain standalone. Jungle retains its batched forest and its fitted cenote network. Views 7 and cenote B check those counterparts. The new standalone vegetation was not substituted into those views.

A 12-pixel root gap in the first cenote pass closed after concentrating tube rings at the rock. Sharper ledges exposed a smaller interruption in round 3. The [fourth contact check](../catalog/review/exports/radio-contact.jpg) shows continuous bark from two angles after smoothing the support profile across pits. The minimum sampled stone-to-footing overlaps are 251, 182 and 54 mm. The cenote test probes four bearings per stone and checks that each root tip enters its stone.

## Cost and checks

Default source vertex counts changed from 9,606 to 6,693 for the microphone and 6,252 to 2,435 for the chair by indexing shared bends and using masks for the weave. The boulder dropped from 13,485 to 4,704. The tree grew from 4,605 to 7,081 for forks and the trunk flare. Roots grew from 4,277 to 6,245 for the parent and tapered ridges. Regression tests cover default proportions, cane coverage, geometry budgets, extreme variants, PBR exports and the quality filter. Jungle checks cover the cenote, interior, station, planting, trunks, catalog plants and joinery. The production build still reports large chunks.

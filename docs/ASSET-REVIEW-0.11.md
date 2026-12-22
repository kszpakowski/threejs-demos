# Jungle quality review, version 0.11.0

At `6d10c18` the [quality workflow](3D-MODELS.md#8-export-quality) selected the first five defaults in score order. Window vines and web tied at 59. Registry order selected the vines. Three read-only agents reviewed seed 42 and returned for the rechecks. Each judged [shape](3D-MODELS.md#shape-review) separately before scoring. The table shows **combined score** followed by photorealism, upper, lower and technical votes. The upper and lower reviewers saw the entire asset and overlapping 55% crops. A dash retains the previous round.

| Model | [Before](../catalog/review/exports/form-r0.jpg) | [Round 1](../catalog/review/exports/form-r1.jpg) | [Round 2](../catalog/review/exports/form-r2.jpg) | [Round 3](../catalog/review/exports/form-r3.jpg) |
| --- | ---: | ---: | ---: | ---: |
| Stalactite | 56 | **72** (67, 61, 66, 97) | **80** (78, 74, 76, 95) | **84** (82, 80, 82, 96) |
| Ceiling fan | 57 | **85** (80, 85, 84, 97) | **88** (84, 88, 86, 97) | — |
| Trail steps | 58 | **72** (63, 76, 68, 89) | **81** (77, 82, 81, 89) | **85** (81, 84, 83, 95) |
| Bank tree | 58 | **77** (78, 73, 72, 85) | **82** (82, 81, 79, 85) | — |
| Window vines | 59 | **82** (79, 81, 81, 91) | **83** (80, 83, 82, 91) | — |

## Shape decisions

- [Baseline](../catalog/review/exports/form-shape-r0.jpg). All reviewers failed all five. Shading had obscured missing structure. The fan included a building beam, the steps were uncapped bent tubes and the tree lacked a crown. The vine leaves were discs and the stalactite resembled a fractured wedge.
- [Round 1](../catalog/review/exports/form-shape-r1.jpg). All passed fan and vine outlines. All passed the exported stairs but the station failed integration. The lower reviewer failed the bank tree. A low view confirmed a flat root shelf below the new crown. All failed the single radial drip and peaked shoulder.
- [Round 2](../catalog/review/exports/form-shape-r2.jpg). All three passed every shape after the root, drip, bracket and leaf changes. Matching the tread fill to the station soil removed the diagonal seams. The exposed ceiling cap and squared earth edges still looked artificial in isolation.
- [Round 3](../catalog/review/exports/form-shape-r3.jpg). All three passed both revised models. Extra oblique views confirmed the softened shoulder and uneven soil margins. Some radial texture stretching remains on the buried ceiling attachment. The exposed stair sides still look like cut sections.

## Photo comparisons and remaining uncertainty

The links below identify real reference photos used for visual comparison. They are not shipped textures. Dimensions and hidden joins are estimates.

- **Stalactite**. Compare [cave roof](https://commons.wikimedia.org/wiki/File:Stalactite_in_cave_01.jpg), [clustered flows](https://commons.wikimedia.org/wiki/File:Upclose_caves.jpg) and [wet ends](https://commons.wikimedia.org/wiki/File:Stalactite-drop.jpg). Follow the main taper and unequal heights of five smaller flows. The reverse ceiling junction is inferred and some secondary tips are still sharp.
- **Fan**. The [underside](https://commons.wikimedia.org/wiki/File:An_Old_model_three_blade_ceiling_fan.JPG) and [installed profile](https://commons.wikimedia.org/wiki/File:Old-school_ceiling_fans.jpg) show rounded corners, narrow brackets and stepped motor rings. Three blades occupy a 1.49 m sweep. The building keeps its joist. A bracket close-up would help refine the brass hardware and clean trim.
- **Steps**. Compare [earth and sleepers](https://commons.wikimedia.org/wiki/File:Spanish_Moss_Trail_steps_in_Cliffs_of_the_Neuse_State_Park.jpg), [wooden supports](https://commons.wikimedia.org/wiki/File:Steps_Along_the_Trail.jpg) and [rail profile](https://commons.wikimedia.org/wiki/File:Old_wooden_steps_-_geograph.org.uk_-_7528053.jpg). Four closed sleepers retain earthen landings with paired stakes. The isolated grade rises about 19 cm per 71 cm run. The exact rope termination and peg side profile lack matching photos. Exported gravel remains high contrast.
- **Bank tree**. [Exposed roots](https://commons.wikimedia.org/wiki/File:Buttress_Roots_(5156251514).jpg), [root blades](https://commons.wikimedia.org/wiki/File:Rainforest_ST_Lucia_Buttress_Roots_0312.jpg), [trunk scale](https://inaturalist-open-data.s3.amazonaws.com/photos/30860640/medium.jpg) and [forks and crown](https://inaturalist-open-data.s3.amazonaws.com/photos/32279278/medium.jpg) informed the continuous flare and branching hierarchy. The standalone model uses an inferred uneven root plate. Jungle samples the bank. The rear spread is uncertain and crown sprays still repeat.
- **Window vines**. Compare [leaf lobes](https://inaturalist-open-data.s3.amazonaws.com/photos/206707878/medium.jpg), [node spacing](https://inaturalist-open-data.s3.amazonaws.com/photos/223018697/medium.jpg) and [overlap](https://inaturalist-open-data.s3.amazonaws.com/photos/166225264/medium.jpg). Petioles meet folded blades at the basal notch. The hanging profile over the sill is inferred from climbers. Upper bends and lower intervals remain somewhat regular.

## Jungle and export checks

Compare [before](../catalog/review/exports/form-scene-r0.jpg), [round 1](../catalog/review/exports/form-scene-r1.jpg), [round 2](../catalog/review/exports/form-scene-r2.jpg) and [round 3](../catalog/review/exports/form-scene-r3.jpg). Read left to right, then down. Chrome rendered the same 960 × 680 shots at fixed time plus inspection lenses. Reviewers checked extra live GLB angles and used the saved scene frames when independent live sessions timed out or moved below terrain.

1. East bank shows the partly concealed cave drips. The scene uses 510 triangles per instance versus 500 previously. The catalog uses 4,052 to support the close profile.
2. Interior A shows the mounting point and [fan motion](../catalog/review/exports/form-motion.jpg) at rest, 870 and 1,620 ms. Tests compare rotor vertices and pivot with the equipped station.
3. Station A shows four sleepers without the first pass’s diagonal soil boundary. Ray tests at all eight peg centers measured at least 107 mm burial.
4. Terraces B shows the tree against the wet bank. The loose stone retains 16 mm support overlap. The tree now adds one masked crown draw. Random sampling for the adjoining fallen log remains in sequence.
5. Interior B shows the vines against the shutters. The separate foliage mesh preserves vein maps, folded profiles and variable petioles. View 1 is the pool control.

Default source vertices changed from 1,500 to 2,340 for the stalactite, 4,350 to 5,466 for the fan, 2,275 to 4,367 for the steps, 21,148 to 26,061 for the tree and 48,600 to 29,722 for the vines. Additional geometry supports the profiles and contacts. Alpha-tested sprays retain twig detail. PBR maps carry surface relief. The other 60 ratings carry forward, including the default station, whose optional full interior received integration checks. The butterfly was outside this batch and its historical rating predates the shape review.

Reproduce with the [audit skill](../.agents/skills/audit-model-quality/SKILL.md) environment and a fresh output directory.

```sh
REVIEW_SHAPES=1 node catalog/reviewExports.mjs stalactite fan steps bankTree sillVines
IMPACT_TREE=1 IMPACT_DETAILS=1 node catalog/checkImpact.mjs view-1 view-2 station-a terraces-b interior-b interior-a:fan:870,1620
```

Model and export checks passed, including extreme parameters and deterministic seeds. Chrome verified the catalog and 65 GLB downloads. Station, interior, terrace, passage, planting and trunk tests passed. The production build passed with a warning about bundles over 500 kB. No full navigation or frame-time audit was performed.

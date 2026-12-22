# Jungle quality review, version 0.10.0

At `7bcbd40` these five defaults ranked lowest, followed by stalactite at 56. The [rubric](3D-MODELS.md#8-export-quality) stayed fixed. Three read-only agents reviewed seed 42 across the batch and returned for targeted checks. Each cell gives the **overall score** followed by photorealism, upper region, lower region and technical points. Both regional reviewers also saw the whole model. Each linked sheet shows reloaded GLBs from two opposing angles and a close camera. A dash carries the preceding review forward.

| Model | [Baseline](../catalog/review/exports/karst-r0.jpg) | [Round 1](../catalog/review/exports/karst-r1.jpg) | [Round 2](../catalog/review/exports/karst-r2.jpg) | [Round 3](../catalog/review/exports/karst-r3.jpg) |
| --- | ---: | ---: | ---: | ---: |
| Butterfly | 53 | **83** (78, 87, 81, 90) | **85** (81, 89, 85, 90) | — |
| Beach rock | 53 | **81** (76, 84, 74, 96) | **87** (82, 89, 84, 96) | — |
| Outcrop | 53 | **74** (66, 74, 70, 94) | **80** (74, 82, 76, 93) | **84** (79, 86, 82, 94) |
| Leaf litter | 55 | **79** (72, 83, 76, 91) | **83** (78, 86, 82, 91) | — |
| Limestone | 55 | **77** (69, 78, 72, 96) | **82** (75, 84, 79, 96) | **85** (80, 88, 83, 96) |

The other 60 catalog ratings retain their previous visual votes. The footing in `cenoteRoots` shares the new outcrop. Its host assembly received contact checks and export coverage but no fresh whole-model rating. Older presets retain their options and seeds. The new generators change their appearance.

## Photographs and acceptance criteria

All images were inspected as references. The exported PBR textures are procedural.

- Butterfly. Compare [open wings](https://commons.wikimedia.org/wiki/File:Blue_Morpho_butterfly_(Morpho_peleides)_wings_open.jpg), [closed wings](https://commons.wikimedia.org/wiki/File:Morpho_peleides_wings_closed_(blue_morpho_butterfly)_(3355325172).jpg) and [side view](https://commons.wikimedia.org/wiki/File:Morpho_peleides_1.jpg). Check for dark edges around blue scales, brown eyespots from below and a visible body between the lobes.
- Beach rock. Use [mixed pebbles](https://commons.wikimedia.org/wiki/File:Pebble_Dash_(15366562092).jpg) and [smooth beach stones](https://commons.wikimedia.org/wiki/File:Beach_rocks_and_pebbles.jpg) to judge the rolled edge and thin seams from above and below.
- Litter. Compare [fallen leaves](https://commons.wikimedia.org/wiki/File:Fallen_leaves_on_the_forrest_floor.jpg), [Gmelina leaves](https://commons.wikimedia.org/wiki/File:Gmelina_leaves_forest_floor.JPG) and [debris around a skink](https://commons.wikimedia.org/wiki/File:Eutropis_multifasciata_in_leaf_litter.JPG). Look for curled silhouettes, broken fragments, branching twigs and varied decay.
- Outcrop. Follow the [outcrop profile](https://commons.wikimedia.org/wiki/File:Limestone_outcrop_-_geograph.org.uk_-_901042.jpg), [Malham Cove joints](https://commons.wikimedia.org/wiki/File:Limestone_pavement_above_Malham_Cove.jpg) and [Orton Scar overhead](https://commons.wikimedia.org/wiki/File:Orton_Scar_Limestone_Pavement.jpg). Check joint direction across blocks and reject pinched crowns and pointed bases.
- Limestone. Use [exposed karst](https://commons.wikimedia.org/wiki/File:Karst_italy_limestone.jpg), [dissolution](https://commons.wikimedia.org/wiki/File:Karst_italy_limestone_dissolution.jpg) and [cavities](https://commons.wikimedia.org/wiki/File:Karst_italy_limestone_holes.jpg) to judge split planes, erosion and pits.

## What changed

1. Separate dorsal and ventral wing surfaces replaced the uniform underside. A four-part atlas carries color, normals and packed surface properties. Curved leaves gained petioles and torn masks. Six padded UV tiles and shared edge normals removed radial stone texture distortion. Reviewers still saw regular spots and legs, a knobby shore stone, repeated sharp crowns and similar leaf folds.
2. Varied leg bends and spot sizes, softened beach erosion and mixed in shorter fragments and forked twigs. The new overhead photos guided intersecting limestone cuts and shared joints across the footing. The silhouette improved but low orbits showed spikes beneath the footing. Its exposed center was too bright in water.
3. Limited deep cuts to the upper block, darkened the wet footing and added pitting, pale rims and dark seams to the two karst models. Low and overhead rechecks confirmed the spikes were gone. Broad rounded crowns and shallow looping seams remain. The butterfly thorax is still smooth, beach mottling is strong and litter needs deeper layering. Wing roots, pebble undersides, leaf contacts and wet undercuts are inferred where macro or low-angle reference is missing.

## Jungle verification

Compare [baseline](../catalog/review/exports/karst-scene-r0.jpg), [first pass](../catalog/review/exports/karst-scene-r1.jpg), [second pass](../catalog/review/exports/karst-scene-r2.jpg) and [final](../catalog/review/exports/karst-scene-r3.jpg). Read from left to right, then down. Chrome rendered the same 960 × 680 still shots and temporary detail lenses in each pass. The impact runner selects shots programmatically with time paused. This checks rendering separately from pointer navigation. Reviewers used live GLB orbits and the supplied Jungle frames where live scene captures timed out.

- View 3 shows an edge-on blue butterfly behind ropes. The first run exposed missing lighting uniforms. Chaining the scene texture hook fixed shader compilation. The wing sweep passed 120 seconds at 120 Hz.
- View 4 shows the new seed 371 litter near the eastern root. The patch follows trail heights and clears the backstay by 52 cm at the closest sample. Existing distant scatter remains.
- Cenote B shows the footing behind water and root stones. Five bearings per stone gave at least 44 mm overlap. Cenote C shows the rounded shore scatter among smaller gravel. Water and occlusion limit visual inspection of the bases.
- Terraces B shows the limestone under the [moving stone](../catalog/review/exports/karst-action.jpg) at rest and 700, 1370 and 2090 ms. After the second pass a 56 mm gap required raising the support 70 mm. The new regression check measures 16 mm overlap across the full loose-stone mesh. View 1 gives the pool control.

The butterfly has 3,335 source vertices, beach rock 2,166, outcrop 6,144, litter 3,388 and limestone 3,174. Higher default budgets cover the continuous stone surfaces and curled leaf edges, stems and forks. Repeated beach and limestone geometry in Jungle fell from 320 to 300 and 980 to 972 triangles per instance respectively. The terrace retains its world-space shader. The shore and footing use UV-matched materials.

Reproduce with the [audit skill](../.agents/skills/audit-model-quality/SKILL.md), substituting the commands below after setting the local URL and output directory.

```sh
node catalog/reviewExports.mjs butterfly beachRock outcrop litter limestone
IMPACT_DETAILS=1 node catalog/checkImpact.mjs view-1 view-3 view-4 cenote-b cenote-c terraces-b:stone:700,1370,2090
```

## Test record

Model defaults, extremes, repeatability, antenna clearance, geometry budgets and export checks passed. Chrome checked the catalog controls and 65 GLB downloads. Jungle checks passed for catalog plants, cenote, wildlife, terraces, planting and wreck. The production build passed with a Vite warning about chunks larger than 500 kB. No full navigation or frame-time audit was performed.

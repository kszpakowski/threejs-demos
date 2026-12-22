# Jungle quality review, version 0.9.0

Starting revision `bd7f35f`. The five lowest default scores selected the batch. Three independent agents inspected the exported GLBs with seed 42, then rechecked each changed model. One rated photorealism. Two scored the whole model and overlapping upper and lower regions. Each cell gives the **combined score** followed by realism, upper, lower and technical scores. A dash means the previous result stands. The [rubric](3D-MODELS.md#8-export-quality) stayed fixed.

| Model | [Baseline](../catalog/review/exports/forest-r0.jpg) | [Round 1](../catalog/review/exports/forest-r1.jpg) | [Round 2](../catalog/review/exports/forest-r2.jpg) | [Round 3](../catalog/review/exports/forest-r3.jpg) |
| --- | ---: | ---: | ---: | ---: |
| Ground root | **51** | **83** (72, 86, 88, 97) | **85** (75, 87, 89, 97) | **86** (77, 89, 90, 98) |
| Loose rock | **51** | **70** (54, 73, 74, 97) | **73** (56, 76, 80, 98) | **84** (74, 89, 90, 95) |
| Moss | **52** | **75** (58, 83, 80, 94) | **80** (66, 86, 87, 93) | **84** (75, 88, 90, 92) |
| Toolbox | **52** | **85** (76, 89, 89, 97) | **87** (79, 91, 91, 97) | — |
| Fallen log | **52** | **80** (72, 81, 82, 95) | **84** (76, 86, 86, 95) | — |

The five overall ratings meet 80. The photorealism votes alone range from 74 to 79. The other catalog IDs retain prior visual ratings, including the lockers and furnished station that contain the toolbox. Their technical measurements follow the current geometry.

## Photo references, acceptance and open findings

Photos guided procedural artwork. No new external image files are required at runtime.

- **Ground root.** [Trail roots](https://commons.wikimedia.org/wiki/File:Exposed_tree_roots_on_forest_trail.jpg) and [exposed root mass](https://commons.wikimedia.org/wiki/File:Exposed_tree_roots_-_geograph.org.uk_-_6446016.jpg) show curved tapering forks. Branches follow the primary curve and smaller feeders follow each branch. The second pass varied reach and bends. The third lowered both ends. Soil contact improved, though a few feeder tips remain unusually sharp.
- **Loose rock.** Compare [gray limestone](https://commons.wikimedia.org/wiki/File:Gray_limestone_(GeoDIL_number_-_484).jpg) and [fossiliferous limestone detail](https://commons.wikimedia.org/wiki/File:Fossiliferous_Limestone_01_10x_(38772120595).jpg). A rounded first pass pinched grain at the poles. Clipped planes removed the pinch but smeared texture across oblique faces. Six padded tiles now sample a single 3D mineral field. Oblique views confirm the seam is gone. Pits and broken edges are still softer than the specimen.
- **Moss.** [Cushions](https://commons.wikimedia.org/wiki/File:Cushion_Moss_-_geograph.org.uk_-_2501012.jpg), [sporophytes](https://commons.wikimedia.org/wiki/File:Moss_Macro.jpg) and [macro detail](https://commons.wikimedia.org/wiki/File:Moss_-_macro_photography.jpg) show variation in height, lean and fringe. Added irregular pads and stalks, then adjusted coverage and directional shading on both sides of each tuft. The dark comb artifacts are resolved. Some repeating fans remain.
- **Toolbox.** The [folded metal box](https://commons.wikimedia.org/wiki/File:Metal_tool_box.jpg) informed rolled rims and pivots. A [wooden toolbox](https://commons.wikimedia.org/wiki/File:Toolbox-vintage-werkzeugkiste-alt-02.jpg) supplied secondary hardware context. Mounted the handle, hinges and clasp before adding lid ribs and edge wear. The lid finish remains soft and the pair repeats details. Rear hardware is inferred.
- **Log.** The [forest crossing](https://commons.wikimedia.org/wiki/File:Fallen_mossy_tree_trunk_crossing_a_forest_trail.jpg), [end detail](https://commons.wikimedia.org/wiki/File:Fallen_Log_Detail,_Willamette_National_Forest_(23849601431).jpg) and [moss on bark](https://commons.wikimedia.org/wiki/File:Moss-covered_decaying_log_on_a_forest_floor.jpg) informed taper, irregular capped ends, branch remnants and green deposits. The second pass broke up the grain and widened stub bases. Some junctions and splinters remain regular.

## Jungle evidence

[Baseline](../catalog/review/exports/impact-r0.jpg) and [first pass](../catalog/review/exports/impact-r1.jpg) show the preset cameras. [Second](../catalog/review/exports/impact-r2.jpg) and [third](../catalog/review/exports/impact-r3.jpg) show matched detail lenses in the same scene. From top left the views are the east bridge approach, radio room lockers, log above the falls and loose stone. Chrome used Metal, 960 × 680, still mode, time zero. Reviewers used the supplied scene captures where an independent live scene load timed out.

- Added a draped root and moss patch beside the existing trail. The initial position failed the backstay test at 3.4 mm from the axis. After relocation, sampled minimum distances were 404 mm for the root and 298 mm for moss. The clearance test sweeps bank heights. The trail uses seeds 137 and 617. The broader ground cover remains procedural.
- Both toolboxes sit above the lockers. Door clearance remained above 0.40 m laterally and 0.82 m overhead. The log still bridges the banks above the waterfall. Terrace travel checks passed.
- The terrace rock remained seated against woody roots. A downward ray sample found around 20 mm of local overlap with timber and 4 mm separation from the stone below. The low catalog shadow alone cannot establish contact in Jungle. Verified the rockfall action at 700, 1370 and 2090 ms.
- The new default source vertex counts are 3,274 for the root, 2,164 for the rock, 11,844 for moss, 10,050 for the toolbox and 6,280 for the log. Moss batches into three meshes. Toolbox hardware also increases the locker assembly to 37,308 vertices. These are geometry costs, not frame-rate measurements.

Run [the audit skill](../.agents/skills/audit-model-quality/SKILL.md) with `IMPACT_DETAILS=1` for the extra Vite-only camera checks. The [impact runner](../catalog/checkImpact.mjs) uses a private page, restores the original shots, checks for blank frames and records poses in its output directory. Keep the low-angle root contact, stone underside and toolbox rear on the reference list for future close-ups.

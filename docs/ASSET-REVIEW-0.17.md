# Aircraft and field equipment review · 0.17.0

Selection was frozen from the live 0.15 inventory at the start of this batch. The three pending parts came first under the quality workflow, followed by trunk and wing (both 69). Wreck (73) is an additional review requested for its windshield. The last published base was 58d1414. This release includes the three part exports without the independent inventory expansion. The version leaves space for that parallel work. Presets from 0.14 through 0.16 remain readable for supported IDs.

## Scores and evidence

Three independent reviewers compared the seed 42 GLBs against photographs, starting with silhouettes and neutral clay, then using overlapping crops, exterior and interior details, independent high, low and reverse orbits and live Jungle. R0 is a fresh baseline. Each entry gives photorealism / upper visual / lower visual / technical → combined. The first vote has double weight. The table uses Node technical checks. In Chrome the wreck includes instrument textures, giving technical 74 and the same final overall 80. The last round rechecks only the trunk and wreck. Other votes carry forward. The cot and journal were checked as assemblies and retain their earlier independent reviews.

| Model | R0 | R1 | R2 | R3 | Source vertices | Triangles |
|---|---|---|---|---|---:|---:|
| cotPillow | 39/48/48/97 → 54 | 65/77/76/97 → 76 | 76/83/82/98 → 83 | — | 24648 → 3134 | 8216 → 5728 |
| cotBlanket | 48/58/57/93 → 61 | 74/80/82/92 → 80 | 75/82/84/90 → 81 | — | 39528 → 10353 | 13176 → 17984 |
| pencil | 41/50/41/90 → 53 | 72/79/84/90 → 79 | 76/83/86/90 → 82 | — | 216 → 523 | 72 → 472 |
| trunk | 54/66/54/92 → 64 | 65/75/62/91 → 72 | 72/80/74/93 → 78 | 76/86/81/93 → 82 | 2527 → 5491 | 4490 → 9924 |
| wing | 55/63/63/93 → 66 | 77/83/81/92 → 82 | 78/85/82/92 → 83 | — | 57612 → 21404 | 19204 → 19982 |
| wreck | 51/61/60/79 → 60 | 59/78/76/79 → 70 | 72/85/84/78 → 78 | 76/86/86/78 → 80 | 570078 → 234339 | 191430 → 200378 |

| Round | Silhouettes and clay | Reloaded exports | Jungle close-ups |
|---|---|---|---|
| R0 | [Shape](../catalog/review/exports/flight-shape-r0.jpg) | [Shaded](../catalog/review/exports/flight-sheet-r0.jpg) | [Scene](../catalog/review/exports/flight-scene-r0.jpg) |
| R1 | [Shape](../catalog/review/exports/flight-shape-r1.jpg) | [Shaded](../catalog/review/exports/flight-sheet-r1.jpg) | [Scene](../catalog/review/exports/flight-scene-r1.jpg) |
| R2 | [Shape](../catalog/review/exports/flight-shape-r2.jpg) | [Shaded](../catalog/review/exports/flight-sheet-r2.jpg) | [Scene](../catalog/review/exports/flight-scene-r2.jpg) |
| R3 | [Shape](../catalog/review/exports/flight-shape-r3.jpg) | [Shaded](../catalog/review/exports/flight-sheet-r3.jpg) | [Scene](../catalog/review/exports/flight-scene-r3.jpg) |

## Aircraft

The aircraft is a fictional wreck. The [Douglas front quarter](https://commons.wikimedia.org/wiki/File:Douglas_C-42_(SN_38-503)_Big_Chief_front_view.jpg), [DC-3 in flight](https://commons.wikimedia.org/wiki/File:Douglas_DC-3,_SE-CFP.jpg), [low front quarter](https://commons.wikimedia.org/wiki/File:DSTunitedOAK_(4412476240).jpg) and [side view](https://commons.wikimedia.org/wiki/File:Dc3.takeoff.thales.arp.jpg) establish brow height relative to pane width, nose curvature, outboard rise and chord taper. The [beach wreck](https://commons.wikimedia.org/wiki/File:Plane_wreck_of_DC-3_at_Sölheimsandur_beach.jpg) and [damaged cabin](https://commons.wikimedia.org/wiki/File:Sólheimasandur,_Iceland.jpg) inform the surviving window bays and torn skin. The exact fracture pattern, planform and head-on pane dimensions are inferred.

- R0 failed both aircraft outlines. The glass, tall outer posts and tubular brow followed different coordinates. The port tip was square and the outer panel rose too quickly.
- R1 moved the seals and glass onto shared swept corners. The tapered wing passed. Two reviewers passed the wreck, but the specialist still saw a vertical rectangle above a shelf. A direct front view confirmed this. The issue stayed open.
- R2 lowered the opening and rebuilt the cheeks with continuous elliptical sections. The waist stripe now follows the shell. Parked wipers follow the panes and the panel seams reach the rounded tip. Both shapes passed.
- R3 rolled the gasket corners, narrowed the posts and varied torn roof strips. All reviewers confirmed the forward transition. Slight roof faceting and near-regular rear tears remain. The engine center, flight deck, interaction pivots and starboard vegetation anchors stay fixed. Regression tests guard the center projection, rake, pane aspect and wing taper.

## Equipment and trunk

- **Pillow**. [Loose cotton pillow](https://commons.wikimedia.org/wiki/File:Average_White_Pillow.jpg) and [loaded corners](https://commons.wikimedia.org/wiki/File:Bed_in_Seattle_hotel.jpg). R0 failed for a corrugated dome and flat rim. R1 joined a compressed underside to lifted corners, preserving the cot contact height. R2 added a separate portable linen weave with normal and roughness maps. Some edge wrinkles repeat. Low-side compression is inferred.
- **Blanket**. [Draped throw](https://commons.wikimedia.org/wiki/File:Afghan_blanket.jpg), [bunched blanket](https://commons.wikimedia.org/wiki/File:Cutecathaha.jpg) and [woven edge](https://commons.wikimedia.org/wiki/File:Sarape_1850.jpg). R0 failed for sawtooth sides. Reverse views showed folds with no proven holes. R1 increased bend radius at the rails and softened the hanging hem. R2 curved the individual fringe strands. Tuft spacing and underside binding lack exact references.
- **Pencil**. [Sharpened facets](https://commons.wikimedia.org/wiki/File:Pencils_hb.jpg), [crimp and eraser](https://commons.wikimedia.org/wiki/File:TwoHBpencils2_and2_5.jpg) and [full length](https://commons.wikimedia.org/wiki/File:Number-2-pencil.jpg). R0 failed on the stubby end. R1 added six faces, wood taper, graphite, ridged ferrule and a rounded eraser edge. R2 extended the point and added gold bands. The exposed wood remains uniform.
- **Trunk**. [Fluted roots](https://commons.wikimedia.org/wiki/File:Buttress_roots.JPG) and [spreading forks](https://commons.wikimedia.org/wiki/File:Bombax_LalBagh.JPG). One reviewer accepted R0 at shaft scale. Two rejected the abrupt ends. R1 extended and split the roots, but an underside orbit still showed needle tips. R2 passed with thicker curved forks. An oblique close-up revealed a step at the shaft. R3 buried the starts inside the shaft and used the same moisture and lichen field over the junction. The matching orbit confirmed the step was gone. Some ends remain angular from overhead.

## Integration

The scene sheets pair the sleeping corner, journal and blanket with the nose, wing and pilot views. The early desk close-ups missed part or all of the pencil. R2 and R3 show its full placement on the page. Standalone parts and parent models share the geometry builders. Indexing repeated vertices reduced source counts for the cloth and aircraft, while the pencil and trunk required larger budgets for visible contours. Source vertex counts do not measure rendered triangles.

The production grove uses a different instanced system. The [isolated trail trial](../catalog/review/exports/flight-trunk-trial.jpg) placed the catalog trunk at view 7 for a separate visual check. Nearby leaves hide part of the far-side contact. View 1 and cenote B served as controls. The cenote calls the same root generator with real boulder meshes and anchors sampled from the displaced roof opening. The catalog cutaway supplies a local limestone cap and foliage only for the portable model. Jungle keeps its skylight open.

Run the following with BASE_URL set to the Vite origin. Keep separate QA_OUTPUT directories for exports and scene shots on case-insensitive volumes because wreck-A and wreck-a differ only by case.

```sh
REVIEW_SHAPES=1 node catalog/reviewExports.mjs cotPillow cotBlanket pencil trunk wing wreck
IMPACT_FLIGHT=1 IMPACT_DETAILS=1 node catalog/checkImpact.mjs view-1 interior-a interior-b interior-c wreck-a wreck-b wreck-c cenote-b view-7
IMPACT_TRUNK=1 IMPACT_DETAILS=1 node catalog/checkImpact.mjs view-7
```

Chrome passed the gallery and all 68 downloads. Model, GLB, aircraft, interior, station, plant and cenote checks passed. The aircraft check measured 0.323 m minimum radial clearance at the engine and 0.190 m minimum camera and near-corner clearance. The [cenote control](../catalog/review/exports/flight-cenote.jpg) retains the roof opening. The relative-base production build passed with a bundle size warning. These checks cover affected views and assemblies. Full location navigation was outside the review.

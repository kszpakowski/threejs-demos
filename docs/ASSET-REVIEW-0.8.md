# Five Jungle models in 0.8.0

Three independent agents inspected the exported GLBs using the [catalog rubric](3D-MODELS.md#8-export-quality). Each cell shows **combined score** followed by photorealism, upper and lower reviewers, and technical checks. The two regional reviewers also assessed the entire asset. All versions use seed 42. A dash means no change or new vote in that pass.

| Asset | Baseline | [Round 1](../catalog/review/exports/five-r1.jpg) | [Round 2](../catalog/review/exports/five-r2.jpg) | [Round 3](../catalog/review/exports/five-r3.jpg) |
| --- | ---: | ---: | ---: | ---: |
| [Fish](../catalog/review/exports/sheet-4.jpg) | **21** | **76** (65, 80, 74, 97) | **84** (76, 86, 83, 97) | **87** (80, 91, 88, 97) |
| [Bat](../catalog/review/exports/sheet-4.jpg) | **24** | **76** (63, 83, 76, 95) | **81** (71, 88, 81, 95) | **87** (79, 92, 88, 95) |
| [Throttle](../catalog/review/exports/sheet-10.jpg) | **43** | **84** (73, 89, 86, 97) | **89** (83, 94, 91, 96) | — |
| [Pendant](../catalog/review/exports/sheet-12.jpg) | **46** | **72** (68, 68, 65, 90) | **84** (75, 87, 85, 97) | — |
| [Pebble](../catalog/review/exports/sheet-11.jpg) | **48** | **87** (84, 88, 82, 96) | **91** (88, 91, 89, 99) | — |

The 60 other catalog entries retain their earlier review votes. This includes the complete wreck, where the revised console is a small part of the assembly. The wreck cockpit was checked in context. The combined score describes the default export, and a high score can still leave close-up defects.

## Photo references and decisions

The photos informed proportions and material behavior. The library generates its own maps. Species and cockpit details are interpretations of the fictional Jungle location.

- **Fish.** The [surface Mexican tetra](https://commons.wikimedia.org/wiki/File:Mexican_Tetra_(Astyanax_mexicanus)_(2687270083).jpg) informed the eye, lateral stripe and slender silhouette. The [neon tetra](https://commons.wikimedia.org/wiki/File:Neontetra-vis.jpg) shows delicate fin rays. First replace the wedge with a forked tail and add paired fins. Then thin the profile and fade scales over the head. Front views exposed projecting eyes, so the final lenses and gill covers follow the body cross-section. The mouth is angular and fins still look opaque.
- **Bat.** [Outstretched wings](https://commons.wikimedia.org/wiki/File:Big-eared-townsend-fledermaus.jpg), [ear folds](https://commons.wikimedia.org/wiki/File:Megaderma_spasma.jpg) and [flight posture](https://commons.wikimedia.org/wiki/File:Pipistrellus_flight2.jpg) informed the digits, cupped membranes and face. Round two added a tail web. The third pass closed daylight gaps by the legs, pitched the torso and anchored the inner wing during flapping. A lateral flight photo would help refine the ear angle. The membranes look thick and the crown fur pinches.
- **Throttle.** Use the [King Air quadrant](https://commons.wikimedia.org/wiki/File:Throttle_Quadrant_King_Air_100_Instrument_Panel.jpg) for the track and scale construction and Wreck C for the three grips and right-hand red lever. Controls now sit on plates inside the pedestal footprint. The second pass replaced stepped rails with continuous bent channels. Side wear, slot depth and underside fittings need closer references.
- **Pendant.** [Ceiling formations](https://commons.wikimedia.org/wiki/File:Upclose_caves.jpg) and [a dripping tip](https://commons.wikimedia.org/wiki/File:Stalactite-drop.jpg) show flutes and irregular deposits. The first closure overlapped at concave edges. The second uses separate radial caps with planar UVs. The ceiling hides the upper rim in context. Its exposed edge and several streaks remain angular in isolation.
- **Pebble.** [Close grain](https://commons.wikimedia.org/wiki/File:Pebble_Dash_(15366562092).jpg) and [river gravel](https://commons.wikimedia.org/wiki/File:River_side_pebbles_and_rocks.jpg) informed the flattened, uneven outline. Round two reoriented the UV poles and reduced high-frequency noise near them. A small pinch remains visible underneath. A wet, side-lit macro would help judge vein contrast.

## Jungle verification

Compare [baseline](../catalog/review/exports/jungle-r0.jpg), [first](../catalog/review/exports/jungle-r1.jpg), [second](../catalog/review/exports/jungle-r2.jpg) and [final](../catalog/review/exports/jungle-r3.jpg) frames. Chrome used Metal, 760 × 560 at device scale 1, still mode, reset before each action and a controlled clock. The sheets show Wreck C at rest, Cenote B at 440 ms, Cenote A at 2100 ms and Cenote C at 420 ms. The latter two include the hanging formations.

- Checked the cockpit with the radio action and measured minimum camera clearance of 0.190 m. All three grips remain visible. The previously detached cylinders are gone.
- Verified the shoal at 440 and 1450 ms, flight at 700 and 2100 ms, and the pebble throw at 420, 1210 and 1890 ms. Two blank first-pass shoal captures were discarded and recaptured. Motion and placement are visible at scene scale. Fine facial judgments use the reloaded GLBs.
- The fish rotates its tail at the narrow base. Fourteen fish share two prototypes. Nine bats share body geometry and materials, with independent deforming wings. The catalog checks 37 wing poses from −54° to +54°. The detailed animals increase visible geometry costs. No frame-rate improvement is claimed.
- The interactive stone uses the detailed mesh. The 7,400 scattered pebbles retain 80 triangles per instance. The 1,110 ceiling pendants retain 308 triangles each and share Jungle’s rock material. The higher-resolution closed mesh is for standalone use.

Run `node catalog/reviewExports.mjs fish bat throttle pendant pebble` with Vite running and `BASE_URL` set to the server origin. For motion timing use [the action checks](../jungle/rebuild/checkActions.mjs). Also run `node catalog/checkModels.mjs`, `node catalog/checkExport.mjs` and the Cenote, Wildlife and Wreck checks under `jungle/rebuild`.

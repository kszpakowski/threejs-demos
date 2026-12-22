# Tropical catalogue review

The catalogue is an isolated asset viewer. The original collection predates the 0.4 bridge planting described below. The [source log](REFERENCES.md) groups the photographs by species. Typical inspection distance is one to three model widths. The mesh budget favours silhouette and texture detail over macro inspection.

## English catalog images

Files in [catalog/review](../../catalog/review/) use stable model IDs. The English interface update refreshed the default and `-back` views of the original 20 entries at seed 42. The `-detail` and `-focus` close-ups have no visible headings and retain the original captures. The notes below describe the historical review passes.

## Capture and review

The baseline, first pass, PBR pass and final pass used the default model parameters, deterministic construction, Chrome with Metal, 1250 × 760 CSS viewport, DPR 1 and the unchanged catalogue lights. The camera fits each model, so sizes across views are relative. All models were static. Each capture used the default view, an orbit from centre by −275, +68 CSS pixels and a zoom on that orbit by a −1300 wheel delta. The butterfly was the unaffected control. Final images are in the repository under catalog/review, with -back and -detail suffixes for the additional views.

Three independent reviewers returned for each pass. Upper covered 0–55% and owned the overlap. Lower covered 45–100%. The third assessed photographic credibility across the full set. They checked other views including near-ground, underside and overhead. Initial crops were supplemented with the full images and corrected for the first recheck. The lower reviewer used saved images for the banana on pass two and checked it live on the final pass.

## Findings and checks

| ID | Baseline and pass condition | Implementation and result |
| --- | --- | --- |
| A | Floating banana and climber rosettes. Trace each leaf back to the base. | Added pseudostem, overlapping sheaths, stem nodes and petioles. Continuous support verified from both sides. |
| B | Papery fern blades and low tips. Check leaflet outlines and ground support. | Changed coverage, bend and rib relief. Replaced round props with uneven compressed bases. Both ferns reach ground and the bird’s nest centre is filled. |
| C | Repeated palm rings and uniform crown. Look for mottling and leaf ages. | Moved scars into maps, introduced aged fronds and added a root flare. Default palm went from 39,745 to 1,081 vertices. |
| D | Star-shaped stump and opaque first canopy. Check buttress height, silhouette gaps and forks. | Added irregular ridges, secondary roots and forked branches, varied coverage. Improved from below. The standalone fragment is capped. |
| E | Repeated holes and sharp bracts. Look for variation around the model. | Two Monstera profiles and a separate bract bake. Alternating red bracts and openings read clearly. |
| F | Material response and export. Verify maps survive the GLB path. | The second pass added packed roughness and shared static batches. The final pass refined bases and bract colour. The catalogue test checks embedded images, PBR material slots and masking. |

## Photographic credibility

The specialist confirmed recognisable forms and better support, crown depth, leaf-age variation and texture. The closest views still reveal the limited mesh budget. Pinna spacing remains regular, the Ceiba recesses are shallower than in Ceiba30/32, sheaths and petiole bends remain angular and the green rim on Heliconia32 is subtle. The two climbers have similar stem layouts. No external support or attached Monstera root system is supplied. Fine reconstruction would need the rear of the vine nodes, a side view of the exposed fern rhizome, ground-level Heliconia and a top view of the inflorescence. The cut surface of the trunk fragment is inferred. No macro-photographic match is claimed.

## Close inspection follow-up, version 0.3

A new independent team inspected the 0.2 baseline. The same three people rechecked each of three iterations, one photographic specialist across the set, one reviewer covering y=0–55% and one covering y=45–100%. The upper reviewer owned the overlap. They inspected the default poses, rotated views, reverse and low angles, top views and close-ups. The browser and framing protocol above was retained. The second pass reduced ambient fill and shadow bias, so brightness alone is not evidence of geometric improvement. The final review folder supersedes the older views. Files ending in -focus show actual surface focus at 1440 × 900.

1. The first revision separated palm and fern pinnae, bent petioles and roots around sampled curves, added aerial roots and modelled the bract axis. It derived aligned albedo, normal and roughness/occlusion data from Jungle bark and blade luminance, with thickness approximated by a shader. The growth curves use the general idea of [tapered sections](https://tympanus.net/codrops/2025/01/27/fractals-to-forests-creating-realistic-3d-trees-with-three-js/). Reviewers found better side silhouettes and gaps between leaves but repeated tears and similar rosette bases.
2. The second revision separated the two fern bases, varied banana edge damage, reshaped bracts, added a separate cut surface, changed crown groups to folded meshes, and enabled inspection by panning and focusing. Ceibaqu and Ceibaob informed the cut. Monstera63 and 64 informed the stem. The revised canopy still formed a ring from above and bark stretched across the flares.
3. The final revision staggered crown groups around forks, adjusted the buttress UVs using arc lengths, lightened the cut, varied sheaths and extended petiole contacts. An index correction kept leaflet tips separate from the next midrib section. A topology regression test now covers both pinnate species.

The photographic reviewer confirmed the canopy ring was resolved and found better leaflet, sheath and cut colour variation. Other reviewers confirmed the improved bark direction, distinct rosette bases, intact Heliconia attachments and irregular canopy centre. At extreme magnification the Ceiba canopy still uses clustered surfaces, some fern spacing and Monstera cuts repeat, and root ends and the cut contour can show facets. The reference set does not fully cover the whole cut with bark, the exposed rhizome, reverse sides of all vine nodes, or the end-on bract profile. These are visually informed approximations. No claim of indistinguishability from photographs is made.

## Version 0.4 · seeded variants and Jungle

Three independent reviewers covered the top and bottom 55% with overlap and a separate whole-set photorealism review. They returned for verification after each pass, including alternate views. Default seed 42, Chrome with Metal, 1250 × 760 catalogue viewport. The repository holds the latest front, reverse, detail and focus images in catalog/review. See [additional source studies](REFERENCES.md#additional-studies-for-04).

| Round | Visible deficiency | Acceptance criterion | Verification |
| --- | --- | --- | --- |
| 1 | Cut palm apex, protruding petiole ends, uniform parameters | Joined leaves and stems, visible species-specific organs, repeatable configuration | Side inspection confirmed the heliconia join. Palm petioles still narrowed abruptly. Seed, URL, storage and GLB extras round-tripped. |
| 2 | Feeler intersections, regular pinnae, smooth stem, few depth cues | Clear antennae, unequal pinnae, projecting sheath lips | Reviewers confirmed clear antennae over the wing sweep. Scaly trunk and coils visible. First Jungle placement masked the near post and a pin. |
| 3 | Broad fruit tips too sharp, round petioles ending before the rachis, bloom hidden by pin | Blunter fruit, connected crown, clear flower and continuous rope in views 3–5 | Better side views and pin clearance. Mesh sampling still found potential collisions with backstays, including transparent areas. |
| 4 | Rope clearance, rounded palm cap exposed, detached canopy sprays | Leave clearance across sampled heights, overlap sheath bases, attach canopy masks to forks | Closest sample was 47.6 mm from the 14 mm radius backstay axis. Checked all four plants at six elevations in checkCatalogPlants.mjs. Palm and canopy focus images show overlapping sheath bases and denser twigs. |

The Jungle placements are artistic additions to the bridge shoulders. The original distant forest, routes and cameras remain in place. The backstay test samples triangles at fixed elevations and is not a continuous collision solver. The gallery includes jungle-4.jpg and jungle-5.jpg.

Final recheck confirmed continuous antennae, stronger leaf bases at the palm crown, an unobstructed pin in the east approach, a clearer left post in view 5, and connections between previously isolated ceiba silhouettes. The photorealism reviewer still saw faceting on bananas, regular dry palm pinnae and flattened ceiba clusters in oblique macro views. Some leaves obscure the inflorescence from behind. This is separate from the blade-to-stem clearance check.

Additional references needed for tighter matching include the undersides of terminal ceiba twigs, a side-lit monstera underside, the transition to the flowering axis in macro, exposed root profiles, and raised blue butterfly wings. The existing free orbit can enter rocks or foliage after a large drag. The standard bridge views remain usable. This planting pass did not change camera constraints.

## Version 0.5 · Jungle inventory and macro review

The baseline was 9051356, seed 42. Three independent read-only reviewers compared 0–55% and 45–100% crops, with one additional dedicated photorealism reviewer across every view. The same three people rechecked each change. Two baseline Jungle captures timed out in Chrome. Those reviewers used saved bridge frames for the baseline and later verified Jungle live. The catalogue renders used Chrome with Metal, 1250 × 760 CSS pixels. The scene captures used 840 × 700, still time zero. We checked views 1, 4, 5, 7, 8 and Terraces A. See the latest front, rear, detail, focus and scene frames in catalog/review. The comparisons use the [0.5 source log](REFERENCES.md#jungle-studies-for-05).

| Pass | Gap and visible pass condition | Result |
| --- | --- | --- |
| 1 | Musa70 shows a tight bunch with black flower remnants. Cocos127 shows uneven pendant leaflets. Ceiba70 shows connected forks under a spreading crown. | Added tapered fruit sections, tip pigment, stalk scars and pointed bud. Separated aging fronds from living pinnae and opened gaps. Broadened the canopy and added forks. Five seeded palms replaced the living palm assemblies, including the terrace specimen. View 7 revealed a pole-like trunk base. |
| 2 | Keep all root tips grounded. Close gaps at cushion poles. Remove magenta flecks and flat outer clusters from the canopy. | Root tips touch the substrate and duplicate moss vertices now coincide. Clamped atlas colours prevent channel overflow. Added aligned normal and packed maps plus seven separate leaflets at terminal nodes. The extra vertices are confined to organ contours, terminal clusters and projecting tufts. The crest still has a visible opening from above. |
| 3 | Flare the near palm foot into the slope in 4 and 7. Remove rings from the moss. Match overlapping pale shelf edges in Trametes101/107/108. | Two oblique views confirmed the broader foot without a visible gap. Shelf margins read clearly. Planar moss UVs removed concentric rings, with parallel streaks still apparent in extreme close-up. Fern axes are better covered at their tips. |

Photographic review found tighter, less regular banana hands, better silhouette continuity on the palm and a wider kapok crown. Oblique views can still reveal masked sprays. Extreme enlargement shows faceted shelf outlines and repeated fibre patterns. A camera orbit can still move into foreground foliage or rock around the terraces and upstream view. No orbit limits or routes changed. No source establishes the exact shape of the hidden root contact, bracket underside, the same kapok from above or the reverse of the dry leaf on the ground. The butterfly was outside this vegetation pass.

## 0.15 standalone radio room imports

The [shape sheet](../../catalog/review/imports-0.15/shape-0.jpg) and [reloaded GLBs](../../catalog/review/imports-0.15/sheet-0.jpg) show the three parts followed by their assembled parents. Check the [room](../../catalog/review/imports-0.15/interior-a.jpg), [desk](../../catalog/review/imports-0.15/interior-b.jpg) and [cot](../../catalog/review/imports-0.15/interior-c.jpg) against the [05 studies](../../jungle/reference/study/extensions/). These imports preserve the source meshes. Checksums of the default cot, journal and fully equipped station matched before and after extraction across transforms, indices and vertex attributes.

Two general reviewers covered full frames with overlapping upper and lower regions (0–55% and 45–100%). One specialist assessed photographic credibility. All inspected additional low angles in the catalog. Disk space prevented the lower reviewer from saving an extra cot frame. The assembled cot is present in both sheets. No numerical ratings were assigned.

| Part | Shape evidence and next acceptance check |
| --- | --- |
| Pencil | The lower reviewer accepted the overall silhouette. The upper reviewer and specialist confirmed a blunt end. Retain the shaft proportions and verify a tapered wood cone and graphite point in profile. |
| Pillow | The seam sits at the base of an open surface. Check for a closed, compressed lower cushion, a soft crown and irregular corner creases. |
| Blanket | The overall drape is recognizable. Repeated triangular edges and abrupt shading remain visible. Check for a continuous hem, loft at the folds and distinct fringe. |

The specialist also identified strong pillow highlights and limited material separation on the pencil. Close-ups of a lifted pillow, the wall side of the cot and the pencil at page level would resolve hidden surfaces and contact. Keep visual scores pending until the full reference and scoring pass.

## 0.16 Jungle imports

The [contact sheet](../../catalog/review/imports-0.16/sheet.png) covers all 66 [imported IDs](../../catalog/review/imports-0.16/README.md). Two independent reviewers covered overlapping upper and lower areas. A third assessed photorealism across the sheet. This qualitative review leaves numerical ratings pending.

| Finding | Acceptance criterion | Recheck |
| --- | --- | --- |
| The ravine ended in open air and scattered leaves were hard to read. | Water meets a basin and leaves remain visible at card size. | The ribbons end 9 cm below a new receiving surface. The default shows a cluster and variant 1 retains the full scatter. |
| The beacon lamp floated and the rim fern spanned three anchors. | Connect the lamp to the housing and group leaves at one attachment. | In both power states the plate overlaps the housing by 2 mm and lamp by 1.5 mm. Each fern variant uses one roof vertex. |
| The gorge block stretched its texture near the poles. | Avoid collapsed texture coordinates on the cap. | All 180 faces use per-triangle planar projection. An overhead close-up would help check seams. |
| The gravel beach occupied too little of the preview. | Frame the visible surface. | Removing unused submerged vertices restored framing. All 66 cards passed the framing check. |

The recheck used the revised sheet and source measurements. A low side view would show the basin rim and lamp clearance more clearly. Installed fern contact needs a skylight close-up. The terrace waterfall still looks smooth, the glass shards repeat and individual floating leaves read as ovals. Wiring and travertine are separated where adjoining parts supply support.

Static exports approximate the scene's moving water and shader-based staining. Flowstone uses a lighter grid, foliage uses a portable atlas and some terrain contacts assume a level support. The Jungle scene keeps the original flowstone resolution. Geometry and transform hashes matched the pre-import bridge, equipped station, mast, recorder, wreck, engine, panel and wing.

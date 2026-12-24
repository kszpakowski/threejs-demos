# Jungle reconstruction journal

This is a trial workflow for rebuilding a scene from multiple images. Start with the [reference preparation record](../reference/WORKFLOW.md). Keep the original frames for poses, restored frames for detail studies and generated views for hypotheses. The [comparison page](reviews/index.html) shows the original, primitive layout and detailed scene for each current pose.

## Improving an existing location

Use the [quality workflow](../../docs/SCENE-QUALITY.md) to inventory the active cameras, choose controls and verify each pass. The [pool audit](POOL-BASELINE-AUDIT.md) records the starting findings. The [canopy review](WRECK.md#canopy-waterfall-review) shows how the team verified corrections across views and conditions. Rebuild the [interactive comparison](../../docs/SCENE-QUALITY.md#build-an-interactive-comparison) from those captures.

## Adding a location

Follow the [connected location rules](../../.agents/skills/expand-scene/SKILL.md#connected-locations). Keep the live camera in one world with shared depth. The station, terraces and cenote use distinct geometry within this scene. Remove caps, join edges and inspect the passage from the side. When the path crosses a barrier, adjust the geometry or route. At blockout and after integration, test the actual flight in both directions with motion enabled. Include intermediate frames and clearance measurements in independent reviews. Reserve cuts, fades, scene swaps or teleports for explicit requests.

Use the [extension brief](../reference/study/extensions/IMPLEMENTATION.md), [scene skills](../../docs/SCENE-SKILLS.md) and [navigation guide](NAVIGATION.md). Working navigation is required for every new location.

1. Map the zone, main entry, local cameras, return path and any interactive objects. Preserve existing camera links and reference frames.
2. [Generate and inspect the three concept images](../../.agents/skills/prepare-references/SKILL.md#concepts-before-blockout) before building the destination. Keep the wide anchor and two complementary views independent of the model.
3. Register the zone during blockout. Enter and leave through the scene markers before detailing. Check the flight in both directions.
4. Anchor each available action to its object. After integration verify zone switching, labels, keyboard access and touch targets. Check direct links and reference images in the production build.
5. Complete the [navigation checks](NAVIGATION.md#odbiór). Record the tested route, screenshots with markers visible and outstanding issues alongside the location review.

## Establish a shared world

1. Trace the near and far deck edges, four posts, cave mouth, waterfall impact and visible trail continuations. Record coordinates as fractions of the frame measured from the top left. Use the original images before cropping.
2. Choose a plausible scale. Here the deck spans 12 m along X, with a 1.52 m walking surface. Water is at Y = 0. The pool camera looks from positive Z. Both landings sit at 5.2 m and the center is 0.55 m lower. These dimensions are assumptions. The images alone do not establish metric scale.
3. Build named proxy groups in [layout.js](layout.js). Share the deck function, path centerlines and elevations with the detailed meshes. Test an unbroken route from the stairs over each sill and across the bridge. This is a geometric check. The demo has no walking physics.
4. Save eye, target and vertical field of view per frame in [cameras.js](cameras.js). Use a square viewport. Fit near and far post spacing before changing pitch. Check adjacent views for occlusions after every move. Treat the sequence as individual observations. Some apparent changes of bank cannot be reconciled with a single rigid bridge and one cascade.
5. Freeze the cameras while replacing a group. If a silhouette fails in both stages, revisit the pose or footprint. If only the detailed stage fails, inspect the asset bounds, vegetation and material first.

## Replace one subject at a time

| Subject and inspection views | Construction and check |
| --- | --- |
| Deck and rails, 03–06 | [Span](span.js) uses 60 individually varied rounded planks, longitudinal wood UVs, recessed-looking dark fasteners, hanging ties, support cables and wrapped posts. Merge fixed geometry and instance repeated pieces. Check grain direction, rail sag and the contact between cables and boards from below. |
| Landings and steps, 03–06 | [Banks](banks.js) build the cliff and path from one grid. Follow the centerline with log risers. Keep the walking strip clear and increase litter near its edges. Inspect the opposite approach for exposed ends. |
| Cave and falls, 01, 02, 08 | [Gorge](gorge.js) folds a grid over the arch and back into the tunnel. A common list of ledges locates rocks, translucent strips of water and the impact point. Check the dark opening against the bright water and look for floating sheets from the side. |
| Canopy and rims, all views | [Forest](forest.js) uses seeded clusters, masked foliage, tapered trunks and planted slopes. Preserve camera corridors. Check roots against the shore, silhouette repetition and overly bright near leaves. |
| Pool, 01, 02, 08 | [Pool](pool.js) combines an analytic bed, refracted lookup, absorption, ripples, planar reflection and local foam. Check submerged stone size and the transition from cave shadow to shallow water. Time is fixed during review. |

The [eight crops](../reference/study/details/index.html) contain the observed detail, proposed technique and visual check. The [asset notes](assets/prompts.md) document the generated wood, forest and [underside study](assets/underside.png). The hidden cable route is a modeling proposal. Current timber uses separate normal and roughness maps. The early forest cylinder has been retired. Review the real geometry through the tree gaps.

## Review history

- [First layout](reviews/blockout/view-03.png) and [revised layout](reviews/calibrated/view-03.png). Clear the oblique sightlines and fill gaps behind the paths before adding small objects.
- [First replacement](reviews/pass-1/view-04.png). The independent reviewer estimated the near deck at 87% of frame height against 89% in the source. Post spacing was about 57% against 50%. Move the eye back and raise it slightly. Keep the longitudinal view as a control.
- [Second replacement](reviews/pass-2/view-01.png). The reviewer flagged parallel canal walls, a narrow white cascade and low crowns. Flare the banks, break the stream around stones and adjust canopy height.
- [Third replacement](reviews/pass-3/view-07.png). A moved camera intersected the cliff. Ferns also covered the first boards. Exclude the center of the landing from rim planting and move the camera into free space.
- [Fourth replacement](reviews/pass-4/view-03.png). The reviewer identified a cropped post, unsupported trees, repeated palms and a flat cave interior. Test pose candidates against the actual meshes before accepting projected coordinates.
- [Camera candidates](reviews/candidates/view-07.png). Projected post locations improved the 03 landing. In 07 a large rock obscured half the screen despite a plausible projection. Move the eye forward, recess the edge of the ridge and inspect the nearest depth layer. Keep the 04 and 05 camera pair unchanged.
- [Matched review](reviews/index.html). Compare the original with both stages captured using identical poses. Earlier folders preserve failed experiments and may use different poses. The comparison page is a saved snapshot, while Space in the scene compares the live build with the original.

## Reproduce the review

Use Node 22.12+ or 24, npm ci and an installed Chrome browser. Playwright is pinned in the lockfile. Run `npm run qa` at the repository root for the CPU checks, production build, browser tests and full capture validation. One loopback preview supplies BASE_URL for the whole run and the tests write images to a new temporary directory. Set BROWSER_CHANNEL to select another installed Chromium channel. On Apple silicon use `JUNGLE_METAL=1 npm run qa` to request ANGLE Metal. Keep this setting constant across comparison captures. The audit-03 gallery used Metal.

For a new gallery revision run `npm run build`, then `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`. Run the capture commands in another terminal. Use a fresh folder label. Keep the extra lenses in checkRift.mjs on the development server only, as they inject a camera hook into the unbundled module.

```sh
npm run dev
# In another terminal, substitute the server origin and a fresh label.
BASE_URL=http://127.0.0.1:4173 node jungle/rebuild/validate.mjs trial-02
```

The runner writes eight detail crops and eight pairs of 800 × 800 PNGs to a new directory under reviews. It checks that the two stages differ, each reference decodes and matches the selected number, reset clears the reference and the detail viewer loads. It reports browser errors. It cannot certify image quality. Use the same browser and drawing-buffer size for subsequent reviews. Chrome software rendering does not measure Apple GPU performance.

Give a separate reviewer the source frames and renders. Ask for the largest visible errors in order, shot numbers, approximate landmark positions, likely causes and one falsifiable correction per issue. Check proposed changes against at least one adjacent pose and one unchanged control. Log rejected suggestions with screenshots.

### Reusable handoff

For each iteration record the source and crop, confidence, camera and object affected, observed discrepancy, proposed change, comparison capture, reviewer feedback and remaining uncertainty. Preserve the seed and scale. Split future procedures into reference selection, pose fitting, proxy geometry, close-up modeling, material calibration and independent validation. Test this division on another environment before packaging it.

### Open work at the blockout review

The current scene is a reconstruction study. In 04 and 05 the waterfall does not flank both landings as in the GIF. In 06 and 07 the reverse angle changes the visible background and the cascade position. A single physical layout takes precedence. The cave still needs indirect light and irregular recessed detail. Trees lack fine branching, the forest edge needs depth, and the water needs better contact with the wet rock. Next compare the cascade crop with 02 and 07, then verify the forest silhouette in 01 and 08. Check frame cost on the target hardware before increasing density.

## Waterfall study

Open `/jungle/rebuild/#cascade` or press **C**. Use **Space** for the corresponding restored detail. The 580 × 528 crop starts at (519, 620) in the 1254 × 1254 restoration. Add 26 pixels above and below it to obtain a square view offset (519, 594, 580, 580). This preserves the perspective of camera 02. The full-frame controls continue to show the original GIF. A restored image may invent detail. Use the originals to decide where the bridge and water belong.

### Iterations and evidence

| Capture | Review observation | Decision |
| --- | --- | --- |
| [Before](reviews/falls-before/cascade.png) | One vertical stripe, an opaque wall and one bright splash. | Back-project the two outlet landmarks onto Y = 0. Fit the upstream ledges with rays at estimated Z depths. |
| [First split](reviews/falls-1/cascade.png) | Right shoulder hides the second outlet. The upper step also disappears. | Trace rays from cameras 01 and 02 against the instanced rocks. Move the obstructing shoulders and keep the main landing fixed. |
| [Wet stone](reviews/falls-2/cascade.png) | A narrow pinch remains. Rays hit two stones and the extra width of the adjacent channel bed. | Narrow the auxiliary bed, reopen the middle step, derive humidity from a sampled centerline and add a separate material for the bed. |
| [Vegetation](reviews/falls-3/cascade.png) | Both branches are visible. The middle reads as a ramp. Roots stop abruptly. | Introduce closely spaced lip and foot knots, taper the roots, and attach ferns to displaced triangles using minimum separation. |
| [Ledges](reviews/falls-4/cascade.png) | Improved steps but white water nearly disappears on the connecting shelf. | Restore a translucent body below the strands, add turbulence at the foot of the step and break up the surface near impact. |
| [Continuity](reviews/falls-5/cascade.png) | Reviewer confirmed the flow. Narrow bright threads repeat, and foam forms outlines. | Reduce filament weight, blend a broader band of noise, add small glints, curled leaves and a patchy moss and earth boundary. |
| [Current](reviews/waterfall/cascade.png) | Inspect the [whole frame](reviews/waterfall/view-02.png) and the [reverse view](reviews/waterfall/view-07.png) after the detail. | Preserve one layout, including the two outlets. Treat fine wet highlights, plant variety and the far bank as open work. |

### Transfer to another scene

- Define a channel as successive sections with position and width. Keep the bed below the water. Use a narrower shoulder near tributaries. Check the center and both edges from two cameras. Increasing transparency cannot solve a hidden surface.
- Share the outlets between foam, spray and the environment. The main outlet also centers the local current map and volumetric mist. Sample the centerline for rock wetness. Use the material's roughness and normal response plus a sky tint approximation on wet faces. The pool uses a planar mirror. The cascades use procedural translucent geometry with a fixed time sample. These are visual approximations, without fluid simulation.
- Anchor debris, roots and fronds by raycasting against the final stone mesh. Transform instance normals with the inverse transpose. Reject unsuitable slopes. Keep the random seed fixed. Inspect empty gaps from the reverse side.
- Use [the catalogue](TECHNIQUES.md) and its asset checklist. Build all detailed models before [lighting registration](lighting.js). A new standard material receives the shared opaque passes. Choose specific surface rules for each family. Apply leaf masks before registration and set `userData.water` or `userData.backdrop` for exclusions. Register separate surfaces for multi-material terrain. Rebuild the static lighting and shadow maps when changing geometry. Runtime additions after initialization require a new bake and pass registration.
- For a new close-up capture use `BASE_URL=http://127.0.0.1:4173 node jungle/rebuild/inspect.mjs test-ledge 1 7`. Supply a fresh label. The full validator also saves the cascade and checks the restored overlay. The review gallery displays a fixed accepted capture folder, so updating the live scene alone does not update the gallery.

## Limestone cave study

Open `/jungle/rebuild/#cave` or press **G**. The detail uses camera 01 with a 533 × 533 view offset at (163, 440) in the 1254 × 1254 restoration. The original 533 × 334 detail has 100 pixels of context above and 99 below. **Space** overlays the restored square. Use the full GIF frames to check placement and judge repeated objects from other directions.

To reproduce one inspection, start Vite and run the following command using its origin and an unused label.

```sh
BASE_URL=http://127.0.0.1:4173 STUDY=cave node jungle/rebuild/inspect.mjs cave-check 2 3
```

| Evidence | Decision after independent review |
| --- | --- |
| [Starting state](reviews/cave-before/cave.png) | The opening looked rectangular and the left wall hid about 60 pixels of its intended width in the full 800 px view. Back-project landmark rays onto estimated depth planes. Move the rock face and the adjacent terrain together. |
| [First shell](reviews/cave-1/cave.png) | The pointed notch and sloping shoulders read correctly. The void was still too broad. Narrow the passage on the right, lower the crown and vary the bend with depth. |
| [Second fold](reviews/cave-2/cave.png) | Keep the inner shelf. Recess the left stack and vary the overhang with grouped pendant rock. Warm the wet shoreline, add moss around the outer shoulders and reduce water brightness. |
| [Initial planting](reviews/cave-3/cave.png) | The roots were occluded by waterfall rocks missing from the placement query. Include the neighbors in the raycast. Clear the central notch and reduce leaf size. |
| [Shared surface probes](reviews/cave-4/cave.png) | The root paths now showed up but formed a parallel bundle. Fork independently along the principal root. Add narrow vertical flutes to break up broad mineral faces. |
| [Branching study](reviews/cave-5/cave.png) | Check the continuity of the root at depth discontinuities and preserve the readable inner silhouette. |
| [Accepted capture](reviews/grotto-final/cave.png) | Check this detail alongside [camera 02](reviews/grotto-final/view-02.png), [camera 03](reviews/grotto-final/view-03.png) and the [cascade control](reviews/grotto-final/cascade.png). |

The interior beyond the visible shelf is a geometric hypothesis. The tunnel curves and descends below water level. Its local light loss and reflected warmth are art-directed approximations. The pool uses an analytic bed and a planar reflection, so actual rocks protrude through the surface while underwater color comes from the bed shader. The near deck occludes much of the cave in shot 03. Preserve a consistent crossing and use 01 and 02 to assess the entrance.

For future assets, follow the [catalogue](TECHNIQUES.md#cave-pass-integration). Test attachments with all neighboring solids present. Tune the outline at the largest visible scale, then the interior depth, followed by surface contrast and plant distribution. Keep an unmodified pose and a neighboring subject as regression controls.

### Square crop check

The [penultimate capture](reviews/grotto/cave.png) matched the central opening but missed foreground stones visible in the lower padding. Intersect the reference rays with the local water plane. Keep XZ centers and footprint radii in [one shared list](limestone.js) for the exposed geometry and an approximate soft darkening of the analytic bed in [pool.js](pool.js). This removes the need to place contact shadows by eye. Recheck the square, the original detail and the full frame whenever a crop changes.

## Parallel model review

Split the work by model. In the first round, one owner each handled forest, crossing and terrain. In the second round the same three owners covered the cave, pool and cascade respectively. Assign shared shader sections explicitly. Keep one integration build for all reviewers so a geometry change during capture cannot invalidate the camera comparisons.

- Freeze the poses and expand each detail rectangle to a square inside the 1254 px source. [Study bounds](studies.js) control both the off-axis camera and the restored image transform. The renderer samples the actual scene at 800 px per detail. The gallery enlarges earlier full renders where a dedicated crop was unavailable, so compare those for composition and shape first.
- Check every model in context. A denser planting pass [hid the water](reviews/models-3/pool.png). Filter instances once against all station volumes using transformed bounds. Retain the same objects in the main view, shadows and reflection. Recheck the [opposite direction](reviews/models-4/view-07.png) for remaining foreground obstructions.
- Use the integrated [detail comparisons](reviews/index.html) for the next correction. Review the walking surface from both ends, foliage at the margin of the ropes crop, the threshold of the cave and the impact point of the cascade. Anchor submerged landmarks using the refracted sightline.
- Run `node jungle/rebuild/checkGallery.mjs` with the same BASE_URL as the capture. Set `reviewFolder` in [studies.js](studies.js) to the reviewed capture directory. Both the gallery and the production copy step read that setting. Check the production preview again after rebuilding.

The reverse bank and buried surfaces remain inferred. In particular, views 06 and 07 have different sightlines to the falls and cave from the supplied sequence. Keep these discrepancies visible in the comparison.

### Integrated result

The [penultimate pool](reviews/models-final/pool.png) contained leaves near the bottom edge despite a clear radius around the eye. Include the lower sightline when checking a sloping bank against an elevated lens. Compare the [revised pool](reviews/models-reviewed/pool.png) and [reverse view](reviews/models-reviewed/view-07.png) after this correction. The primary palm has separated leaflets and more varied color. The [canopy](reviews/models-reviewed/canopy.png) still shows a rounded light rock and dense, flat-looking secondary clusters. The transition from the trunk to moss in 07 needs smaller roots and contact detail. Keep those as explicit checks for the next vegetation pass.

## Crown study

Use [the restored canopy crop](reviews/index.html#canopy) for the angle of the highest palm sprays and the [previous pass](reviews/models-reviewed/canopy.png) for the before image. Use 05 to detect overly bright highlights on the small leaves and 07 to check where a low frond crosses the walkway.

1. The original focal crown was roughly 36 px too high in the 800 px detail. Lower the growing point by 0.61 m. Move the smaller palm farther right. Turn the separate [RGBA specimens](assets/prompts.md#terminal-foliage-atlas) around their stems on bent geometry. Use forks under the outer clusters. The [first pass](reviews/crown-1/canopy.png) revealed a comb-like vertical shoot and strong yellow highlights.
2. The [second pass](reviews/crown-2/canopy.png) has a clearer upper fan. Increase pinna count while narrowing each strip. Keep the central frond away from the railing in [07](reviews/crown-2/7.png). The reviewer flagged the overly long brown tip and a gap in the lower fan.
3. [Final detail](reviews/crowns/canopy.png). Shorten the central frond, introduce an overlapping green one, increase the roughness floor, vary the young leaf tint and break up the opening with a small tree. Keep the sky visible through the upper canopy. Compare the projected foreground foliage in [07](reviews/crowns/view-07.png) after trimming the shelf plants.

Run the following with a fresh label and the same browser setup as the full review. The optional motion test verifies changed pixels, an unchanged pause and an identical initial frame after reset.

```sh
MOTION=1 STUDY=canopy BASE_URL=http://127.0.0.1:4173 node jungle/rebuild/inspect.mjs crown-trial 7 5 1
```

The current and previous gallery columns both use dedicated renders. Set `previousFolder` and `reviewFolder` in studies.js when advancing the comparison. The four photographic-style sprays represent plant surfaces in soft light. Some illumination is baked into the generated color and the leaf clusters still simplify parallax at grazing angles.

## Wind and background review

Compare [the former bank](reviews/crowns/view-07.png) with [the first terrain pass](reviews/wind-test/7.png) and [the planted slopes](reviews/wind/view-07.png). The cylindrical image hid gaps behind the ground plane. Remove it before placing the next depth layer. Use a shared height function for terrain and plants, sample the actual trail triangles, and raycast the central shelf. Verify clear sightlines from both directions in 01, 05 and 07.

The live scene starts moving. Use `?still` before the camera hash for matched captures. Run `node jungle/rebuild/checkWind.mjs` with the same BASE_URL as the other browser tests to check autoplay, pause and the local spray field. The motion check samples the upper part of the palm crop, excluding the moving water. Compare stems with tips at the cascade and check the background while orbiting.

## Materials and directional lighting

Review the [old deck](reviews/crowns/planks.png), [first lighting trial](reviews/timber-1/planks.png) and [current boards](reviews/breeze/planks.png) at the same pose. The first trial separated the boards but darkened the bevels too strongly. Preserve the actual gaps and reduce procedural seam darkening. Verify fasteners against the bent plank profile. Compare both [approaches](reviews/breeze/view-04.png) and [steps](reviews/breeze/steps.png) for silhouette variation and bark scale.

The current light is a deliberate warmer interpretation of the overcast reference. A lower key light, cool sky, stronger canopy filtering and illuminated humidity give more directional contrast. Inspect the cave entrance for lost depth, the waterfall for clipping and the foreground stones for excessive brightness. Keep the same settings across cameras. Remaining limitations include repeated bark motifs, approximate procedural relief, and the distance between shadow updates during playback.

## Waterline review

Compare the [flat surface](reviews/breeze/cave.png), [first displaced pool](reviews/surf-1/cave.png) and [current shallows](reviews/waterline/cave.png). The initial contact film looked too bright in the passage. Fade the foam toward the interior, retain narrow irregular eddies around the low stones and add short-lived bubbles along exposed contours. Inspect [the plunge](reviews/waterline/cascade.png) for visible spray against dark stone. Use the high reverse view for a second angle.

Run `node jungle/rebuild/checkWaterline.mjs` to test the entrance, open water and particle launch distances. Use the motion check in the crown workflow with `STUDY=cave` and `c 7 1` for the cascade and pool controls.

## Full-window review

[Viewer](viewer.js) expands the off-axis frustum along the longer axis. The square source occupies the central region of the window. Keep the automated review viewport at 800 × 800 with a device scale factor of one for pixel comparisons. The live renderer caps its drawing buffer at about 1.65 million pixels and limits pixel ratio to 1.5. The frame counter measures animation frames over at least 650 ms. It excludes offscreen passes as separate frames. Recheck performance with the same viewport and graphics backend.

The numbered controls project the positions from [cameras.js](cameras.js). Close pairs separate in screen space and outside cameras move to the edge with a directional indicator. These are navigation overlays and remain accessible through foreground foliage. Hide them with V before evaluating silhouettes. Run `node jungle/rebuild/checkViewer.mjs` to check spacing and framing.

### Material priorities after the waterline pass

1. [Waterfall](reviews/waterline/cascade.png) and [cave](reviews/waterline/cave.png). Large wet rock faces need spatially aligned mineral color, fractured normals and roughness. Use the same height data to anchor moss and wet crevices. Inspect specular continuity at grazing angles.
2. [Landing](reviews/waterline/landing.png) and [steps](reviews/waterline/steps.png). Blend packed dirt, gravel and leaf litter using height and path wear. Add contact occlusion under pebbles and a separate dampness mask along the margins.
3. [Rail and ties](reviews/waterline/ropes.png). Match twisted fiber normals and roughness to the cable UVs. Vary fraying near knots and darken compressed crossings.
4. [Pool](reviews/waterline/pool.png). Vary the mineral color and relief of submerged stone. Reduce repetition with clustered stone sizes. Use geometry for the larger exposed edges.

### Karst and material review

1. Keep the cameras, crops and still time fixed. Compare the [previous cave](reviews/waterline/cave.png) with the restored first frame. Trace the high point, the dark notch below the deck, the inner roof and the sloped buttress separately. A texture cannot correct their silhouettes.
2. Raise the crown and add overlapping limestone shelves. Bake [the limestone maps](assets/prompts.md) and displace the vault before attaching plants or computing water contacts. Inspect [the first pass](reviews/karst-1/cave.png) and the [cascade](reviews/karst-1/cascade.png) together because they share the material.
3. An independent review identified a pale arch, regular steps on the right, bright moss spots, hard wet highlights and excess foam around the inlet rocks. Change shelf inclination and depth, dampen light below the bridge, vary the moss with its own image, broaden wet highlights and reduce the film toward the left bank. Keep spray at the falls.
4. Integrate parallel work on trail contact, rope and timber fibers, submerged stone and leaf tissue. Run the viewer and waterline checks. Capture all eight crops, full views and blockouts with the same production build. Set the previous and current folders in studies.js after capture, rebuild and check the gallery.
5. Inspect the [cave](reviews/karst-final/cave.png), [cascade](reviews/karst-final/cascade.png) and [pool](reviews/karst-final/pool.png) together. The restored image guides shape and contrast. Its invented fine detail cannot establish physical surface depth.

### Surface and reflection pass

- Save one shared [material source](assets/surfaces.png) and bake region-specific maps. Keep the [prompts and channel definitions](assets/prompts.md) next to the files. Check each region for bleed before enabling mipmaps. Use the existing bark and wood images for aligned detail.
- Compare the [approach](reviews/reflections/steps.png) with the earlier shot. Judge trunk outlines at the base, knots and branch collars. Preserve the centerline to isolate cross-section changes. Inspect the nearest roots and the thinnest background stems separately.
- Pause the [pool](reviews/reflections/pool.png) and compare [the identical frame without reflections](reviews/reflections/pool-no-reflections.png) in the [side-by-side crop](reviews/reflections/pool-comparison.png). Look for a broken bright column beneath the cascade, darker reflected vegetation in the middle distance and visible stones near the camera.
- Check off-axis crops separately. The mirror reverses the camera right vector. Reverse the horizontal projection offset on the mirror source to keep the crop aligned. Run `node jungle/rebuild/checkReflections.mjs` to project nine water-plane landmarks in every view at three aspect ratios. Check the inlet for stretched edge pixels and confirm the cascade remains above its reflection.

### Bridge motion and contact

1. Compare [the ring approximation](reviews/reflections/ropes.png) with [the continuous lashings](reviews/suspension/ropes.png). Inspect both the post and each thin vertical line. Look for light between the rail and its wrap, detached tails and repeated torus silhouettes.
2. Open the landing at time zero. Trigger Test bridge with F. Watch for lateral lag in the rail, fixed post wraps and fasteners that stay on their boards. Pause with M and reset with R. The test applies a load without drawing a walker.
3. For a repeatable comparison use `?still&load=4.3#landing`. Only the bridge advances. Compare [the loaded span](reviews/bridge-load/loaded.png) with [the resting span](reviews/bridge-load/rest.png).
4. Run `node jungle/rebuild/checkSuspension.mjs` to validate convergence to the wind-only response, fixed endpoints, time stepping and reset. Run `node jungle/rebuild/checkBridge.mjs` with Playwright and BASE_URL set to the preview server for matched captures and playback controls.

### Branch and wildlife review

Check the [trail](reviews/forest-life/steps.png) and [canopy](reviews/forest-life/canopy.png) for taper discontinuities. Inspect [the inlet](reviews/forest-life/cave.png) for insects crossing dark and light backgrounds. Check [the pool](reviews/forest-life/pool.png) for fish below reflected foliage. Toggle P to distinguish water distortion from body movement. Verify that M freezes the complete scene and R returns the same school and wing positions. Run `node jungle/rebuild/checkWildlife.mjs` to sample two minutes of motion and compare cross sections along both branch templates.

### Camera travel and forest depth

[Camera travel](travel.js) eases eye position, heading, elevation, focus distance, field of view and the off-axis crop together. Take the shortest yaw arc and keep the eye above the deck. Start a redirected flight at the current interpolated pose. A drag interrupts travel. Camera travel can run with simulation time paused. The initial URL, reset, reduced motion and still captures go to the requested pose immediately.

Run `node jungle/rebuild/checkTravel.mjs` for every view pair and `node jungle/rebuild/checkTravelBrowser.mjs` with Playwright for intermediate frames and redirection. Keep `?still` in the capture script. Compare the same [trail](reviews/forest-depth/steps.png) and [reverse view](reviews/forest-depth/view-07.png) before making a second global lighting adjustment. The [art review](ART-REVIEW.md) records priorities and reviewer feedback.

## Dressing the trail and bridge

1. Use the same camera and crop before and after each pass. Read the bare areas first. On the trail, identify the walking strip, bypass, litter pockets and the outer limits of roots. Keep the tread and cave openings legible.
2. Anchor buttresses to the bent trunk axis. Sample the actual triangles of the stairs and bank for each root, fork and fallen frond. Alternate exposed ridges with buried tips. Check the contact shadows in both approach directions.
3. Attach plants on rock by surface probes. Attach plants on moving seams to the same suspension station as the board. Keep delicate web strands between fixed supports.
4. Compare the scale of lichen colonies on distant trunks and the near post. Inspect the wide views for repeated patterns and the tight views for floating edges. Review the strongest silhouettes before increasing scatter density.
5. Keep inferred details separate from reference evidence. The fungi, epiphytes, fallen palm leaves, twigs and dew web are interpretive details. Preserve the existing boards.

## Loading screen

[Boot](boot.js) paints progress before starting the viewer. The optional [worker](loadingScene.js) renders the library butterfly, palm fronds and monstera blades on an OffscreenCanvas. The worker shares production module URLs with the viewer and stops on completion or failure. Regenerate the two small color maps with `node jungle/rebuild/bakeLoadingMaps.mjs` from the repository root using FFmpeg and cwebp.

The illustrated baseline stretched silhouettes in narrow and wide views. Independent reviews of the overlapping left and right regions found that the perspective camera preserved proportions on recheck. Chrome captures covered desktop, portrait and landscape, including a long phase label, moving wings and a stationary reduced-motion frame. Blocking the wing map left progress and the handoff working. The gradient and text may appear alone for several hundred milliseconds while WebGL starts.

The first frame used 14 draws, 12,500 triangles and 150 points. The worker caps rendering at one million pixels and 24 frames per second during loading, with no shadow maps or reflection passes. These limits apply only to the loading screen.

The separate realism review found palm tips crossing the upper monstera blades during motion. Moving the palm planes back while scaling with camera distance kept the tips behind the blades in four motion samples and the live recheck. Oblique checks from (5, 4, 10), (−6, −4, 10) and (0, 6, 9) looked toward the origin at 42° vertical FOV. The composition is stylized and has no matched photograph.

### Vine and handoff

The initial timeline reached 95% with about 3.7 seconds of a 10.4 second load remaining. The revised interactive timeline reserves 31% for six warm-up views. Still mode rescales the earlier checkpoints. The native progress element records completed checkpoints. The [vine worker](loadingVine.js) estimates progress within each stage, using the same value for the tip and visible number. Only the ready signal permits 100%. Reduced motion uses discrete checkpoints and skips both fades.

The two regional reviewers checked the center seam and outer edges on desktop and phones. They found the growing tip legible and the track clearer over dark leaves. The separate multi-angle review confirmed that the vine stays in screen space. Its repeated leaf shapes are stylized. The background may appear after the progress display, especially during concurrent browser runs.

Once the first frame is ready, the butterfly banks and recedes in the loader’s perspective camera over 1.55 seconds. Its wings accelerate while the other layers clear. The viewer stays on the first frame until the handoff so the two WebGL renderers do not compete during flight. The butterfly remains in the overlay and has no depth interaction with the world. The fallback without a ready 3D worker uses a 720 ms fade. The controls become available when playback can start.

### Landmark and route review

Applied the navigation changes from c815148 on top of the current viewer. The first 32 px icon pass was too prominent. The final icons occupy 25 px within unchanged 44 px buttons. Chrome checks covered both local A–B–C–A and A–C–B–A loops at the terraces and wreck, plus the 360 px cockpit and radio room. The two regional reviewers checked the transition and both directions across the upper falls. The realism review flagged existing abrupt water sources and coarse bank textures in flight. These terrain details remain outside the navigation work.

An elevated orbit exposed a return path through the wreck supports. Depth alone could misclassify the exterior camera as a cabin view. The revised path uses the exterior ridge when starting east of the fuselage. The [wreck test](checkWreck.mjs) samples 36 additional return poses at the default orbit radius. Minimum eye and near-plane corner clearance across the tested routes was 0.19 m. The [cave check](checkPassage.mjs) measured 0.50 m at the lens.

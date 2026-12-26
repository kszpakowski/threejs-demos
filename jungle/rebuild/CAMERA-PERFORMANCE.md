# Camera motion and WebGL frame pacing

## Diagnosis

OrbitControls in Three r180 updates the camera and dispatches a change event on each effective drag, pan or wheel update. The original handler immediately projected the markers, rendered the reflected scene, refreshed the depth and GTAO passes, rendered the scene and refreshed volumetric scattering. The regular animation callback could then draw the scene again. Only the animation callback contributed to the FPS meter. Extra draws can queue GPU work that outlasts the gesture.

[The frame loop](frameLoop.js) lets controls update the camera immediately. Each change marks the view dirty. The next animation callback uses the most recent pose and performs one complete view update. While paused, one callback handles the last position and then stops. Static study selection remains synchronous for capture. Shadow refresh still follows animated geometry at 6 Hz. Reflections, occlusion and scattering refresh for every displayed camera change. Texture resolution, antialiasing, sample counts, geometry, effects and drawing buffer size are unchanged.

The markers move through CSS transforms. The change follows the [Three.js rendering-on-demand example](https://threejs.org/manual/pages/rendering-on-demand.html) and [web.dev animation guidance](https://web.dev/articles/animations-guide).

## Controlled input test

Run `node jungle/rebuild/checkFrameLoop.mjs` to check the latest pose and transitions between playback and pause. Run `node jungle/rebuild/checkOrbit.mjs` with Playwright available and BASE_URL set to a local production preview. The default preview is http://127.0.0.1:4182. The browser test submits four wheel events during one task at 640 × 480. The instrumentation counts clears with the color bit set. In this renderer the main view clears the default framebuffer once. Offscreen clear counts describe the work submitted to other targets. They are not timing measurements.

| Mode | Main clears before | Main clears after | Offscreen clears before | Offscreen clears after |
| --- | ---: | ---: | ---: | ---: |
| Paused | 4 | 1 | 20 | 5 |
| Playing | 5 | 1 | 26 | 6 |

The measurements used Chrome. A single input event per display interval offers fewer opportunities for coalescing. A view change still costs more than a stationary animation frame because the depth, reflection and scattering buffers depend on the camera. Avoid comparing pixel hashes across reloads. The GTAOPass denoiser constructs a random SimplexNoise field per instance. Compare the same wheel sequence batched and spaced within a single paused scene.

## Safari profiling

Safari WebDriver required remote automation, which was disabled on the test machine. No Safari FPS or GPU time is inferred from Chrome. For a native trace, use the [Web Inspector Timelines Frames view](https://webkit.org/web-inspector/timelines-tab/) with the same window and camera. Record a stationary interval, drag across the bridge, stop, and zoom. Compare frame duration, JavaScript dispatch, layout and paint. The 60 Hz frame budget is about 16.7 ms. If one full camera refresh still exceeds budget, compare L, A and H individually to isolate the dominant pass. Restore them after profiling. Check mirrored-frustum geometry and fragment overdraw before changing resolution or effect quality.

## Native Safari comparison

[profileSafari.mjs](profileSafari.mjs) serves local production snapshots to a regular Safari tab. Run `node jungle/rebuild/profileSafari.mjs path/to/previous-dist dist` and open http://127.0.0.1:4598/ in Safari. Leave the tab in the foreground. Each case resets the scene, resumes playback, warms up for 1.8 s, sends a four-second sinusoidal horizontal drag of ±40 CSS pixels and observes three seconds of recovery. The synthetic events are delivered directly to the canvas. No Safari automation setting is required.

Apple M1 Pro, Safari 27.3, 960 × 540 CSS viewport, 1440 × 810 drawing buffer. The original bundle was rebuild-CYVIGmhq.js and the first scheduling revision was rebuild-BH8Q9GFp.js. Values are median / 95th percentile animation-frame intervals in milliseconds. Each switch disables one effect at a time.

| Case | Original drag | Original recovery | Revised drag | Revised recovery |
| --- | --- | --- | --- | --- |
| All enabled | 18 / 21 | 17 / 17 | 18 / 21 | 16 / 19 |
| P, reflections off | 16 / 30 | 16 / 21 | 16 / 30 | 16 / 20 |
| A, AO off | 17 / 20 | 16 / 21 | 16 / 21 | 16 / 19 |
| H, fog off | 17 / 20 | 16 / 20 | 17 / 19 | 16 / 18 |

Disabling reflections gave the largest median reduction on the original build but raised the slow-frame tail on both. Disabling AO matched the median gain in the revision. No single effect explains the earlier 5 FPS report in this warmed orbit. Retain all passes. The scheduling tests establish correct cadence independently of this comparison. These samples include other scene edits and do not isolate scheduler speed or GPU timings. A cold first drag and larger viewports need separate measurements if the slowdown recurs.

## Touch playback and world growth

On devices reporting a coarse primary pointer, playback caps pixel ratio at 1.15 and the buffer at 850,000 pixels. The river mirror uses 448² pixels. A stationary camera refreshes reflections at up to 6 Hz and shadows and indirect screen effects at 3 Hz. Moving the camera still refreshes the mirror and screen effects on each changed view. Pause restores the 1.5 ratio cap, 1,650,000 pixel budget and 768² mirror. Use `?full` to compare with the original playback settings. Expect softer foliage edges and water highlights, and less fluid reflected motion. Geometry, terrain seams, shadow resolution and camera framing are unchanged.

[Spatial cells](cells.js) split large opaque instance batches after the light bake. Each camera, including the sun and mirror, uses its own frustum. The cell split trades more draw calls for fewer submitted triangles when only part of the world is in view. Keep animated placements and transparent batches out of this partition. Update the bounds margin if the wind shader gains more reach. The river reflection also checks the water bounds before submitting a pass. Update those bounds if the river grid or reflection fade changes.

The loader uses weighted milestones for procedural work and counts settled texture requests during decoding. The percentage estimates progress through startup, not bytes or seconds. After eight seconds waiting on maps, the scene can appear with late maps still pending. Capture tests wait for decoded maps and a hidden loader.

### Local comparison

Self-review in Chrome on Apple M1 Pro via ANGLE Metal, touch emulation at 390 × 844 CSS pixels and DPR 3. This was an isolated development snapshot including upstream terrain under construction. No iPhone or Safari timing was measured. Two trials per variant, one second warm-up followed by 2.4 seconds each of stationary animation, horizontal drag (±36 CSS pixels) and recovery. Each column gives median / p95 animation callback intervals in ms for the two trials. These are short samples, with 16–46 callbacks per segment, and include scheduling overhead. Image readback was separate.

| Camera and activity | Original | Touch playback |
| --- | --- | --- |
| Pool, stationary | 144/175, 144/163 | 100/118, 96/123 |
| Pool, drag | 140/402, 142/160 | 120/137, 106/126 |
| Pool, recovery | 139/163, 134/152 | 105/129, 110/120 |
| Station approach, stationary | 75/94, 72/92 | 51/67, 54/70 |
| Station approach, drag | 80/107, 81/104 | 55/78, 64/87 |

The first pool view still submits about 4.04 million triangles in 138 screen draws (previously 107). At the station the main pass dropped from 2.96 to 2.18 million triangles and the offscreen passes from 8.11 to 4.79 million on a camera change with a shadow refresh. Five paused views compared at 585 × 1266 with seeded randomness had mean absolute RGB differences of 0.17–0.27 out of 255. This comparison does not measure softness during playback. Local startup to a decoded paused view took 3.2–3.6 s originally and 3.4–3.9 s with progress feedback.

### Further growth

Prioritize projected-size LOD for dense leaves and branches if vertex cost still dominates on device. Use separate enter and exit thresholds and retain canopy silhouettes in the shadow pass. A single distance cutoff can remove visible hillside trees, particularly in detail crops and elevated views. Reserve hard cutoffs for small ground litter after checking projected size. For regions beyond the current route, measure memory on a return trip before adding asynchronous loading and eviction. Cells currently stay resident and share vertex buffers. Eviction would also need ownership of shared textures, a fallback for direct camera links, and a way to preserve the light bake across region boundaries.

## Graphics menu

Open the sliders in the top right. Changes apply immediately. Reset in Graphics restores the device default. The camera reset leaves graphics preferences alone.

| Preset | Pixel ratio cap / pixel budget | River / terrace mirrors | Shadow refresh | Ambient occlusion and volumetric mist |
| --- | --- | --- | --- | --- |
| Performance | 1.0 / 550k | Off | 3 Hz | Off |
| Balanced (touch default) | 1.15 / 850k | 448² / 256² | 3 Hz | On |
| Quality (desktop default) | 1.5 / 1650k | 768² / 384² | 6 Hz | On |

Advanced lets you change these settings and switch indirect light and leaf scattering independently. Shadow refresh also sets the stationary reflection refresh rate to twice the shadow rate. Camera changes still refresh visible mirrors. Full resolution on pause raises render and enabled reflection resolutions to High while paused. Balanced enables it by default. It leaves disabled effects off.

The viewer saves menu choices in local storage when available. Diagnostic keyboard toggles are temporary. For repeatable captures, `?still` and `?full` bypass saved preferences and leave them untouched. The latter starts at Quality.

## Pool spatial partition and visibility

The first pass of the [performance plan](../../docs/JUNGLE-PERFORMANCE-PLAN.md) keeps the Quality preset and all mesh detail. P enters walking mode. L toggles reflections in the rebuild. The passage and Safari profilers use the graphics fields directly. Run the benchmark from the repository root with other GPU work stopped.

```sh
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark
```

The printed directory contains metadata, three stationary samples, two flight traces, matched PNGs and a separate reset-frame draw breakdown. Group the latter by target and template to locate expensive geometry. A null target denotes the canvas. Template numbers identify shared position buffers within one capture. Never compare the numeric IDs between builds. Readback and the per-draw probe are outside the timed samples.

The baseline was the working tree at f662e74 with the local walking edits and the repaired benchmark, before changes to cells and reflections. Both runs used Chrome 144 with ANGLE Metal on M1 Pro, 960 × 540 CSS, 1,440 × 810 drawing buffer, dry noon, Quality, RNG seed 1234567 and a fresh seed of 87654321 after partitioning so Three UUID allocation cannot shift the AO noise. One reset view was repeated after the wind sample. The idle result pools 75 requestAnimationFrame intervals across three samples. FPS is the reciprocal of mean frame time. Each travel direction has only one flight per build. Neither these timings nor triangle counts are GPU execution times.

| Test | Before FPS | After FPS | Before p95 ms | After p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Pool, stationary | 4.79 | 4.90 | 221.2 | 217.7 |
| Pool → Cenote A | 21.73 | 21.72 | 209.2 | 211.2 |
| Cenote A → Pool | 8.17 | 8.49 | 289.8 | 275.2 |

The stationary frame went from 54,912,742 triangles in 1,505 draws to 54,314,062 in 1,498. Travel changes are inconclusive. An aggressive 2.5 m / 32,000 triangle partition reached 52,610,902 triangles but required 2,380 draws and averaged only 4.85 FPS. We discarded it. The retained partition prefers gaps near the median when splitting stands. It measures actual transformed vertices, allows for wind and keeps separate frustum decisions for each pass. The mirror retains its pixel density and oblique depth projection. It skips upper rows outside the projected water footprint plus distortion and filtering margins. Recheck these margins if wind, water deformation, the grid or reflection UV offsets change.

| Matched 1,440 × 810 frame | Changed pixels | Largest RGB channel difference out of 255 |
| --- | ---: | ---: |
| Pool 01 | 95 | 11 |
| East bank 02 | 27 | 7 |
| Reverse approach 06 | 2 | 1 |
| Upstream 07 | 11 | 4 |
| Pool eye shifted −0.8 m along X | 87 | 9 |
| Pool eye shifted +0.8 m along X | 98 | 5 |
| Pool at 1.25 seconds | 111 | 11 |
| Right bank orbit | 26 | 9 |
| Canopy orbit | 0 | 0 |

All nine pairs had mean absolute error below 0.00008 on the 0–255 RGB scale. The reset control reproduced Pool 01 within each build. Independent left, right and whole-scene reviews found no visible loss in the matched frames. Fine shoreline rims and repeated fern shapes were present before the change. Two follow-up orbits used drags from (480, 270) to (534, 286) and (450, 218) from reset. The first reproduced an abrupt rock edge and stretched bed texture at the right bank in both builds. This test does not establish parity at every camera, time or animation phase.

The final reset frame submitted 14.22 million triangles to the canvas, 13.98 million to depth, 13.36 million to the Pool reflection and 12.76 million to the sun shadow target. Across those passes the four 1,925-vertex exterior crown shoot templates accounted for 10.248 million submissions (18.9%). The 162-vertex terrace cobble template accounted for 3.954 million (7.3%). These shares measure geometry volume, not GPU time. The breakdown was collected separately during QA and its timings were excluded.

The remaining cost warrants a separate projected-size LOD pilot on distant crown shoots. First measure their contribution per pass and test one family at a time. Preserve original meshes for close views and crops. Require hysteresis, independently evaluated mirror and shadow coverage, matched images and forward/reverse motion checks. Keep the current meshes if the change is perceptible. No LOD or terrain occlusion rule is enabled here.

## Pool crown shoot LOD

The working tree based on cdb8912, including the earlier cell and reflection changes, is the baseline. This experiment targets the detailed shoots planted by [the Pool forest](forest.js). The terrace, station and wreck plantations and distant atlas cards are unchanged. The catalog and scene share [the same grid reduction](../../packages/three-assets/crownLOD.js). The [scene adapter](crownLOD.js) makes two instanced batches for each of the four variants per camera. It culls individual shoot bounds inside visible cells, retaining their original transforms, UVs and tint. The full model remains available for collision and sun shadows.

The eye and the AO depth pass use the same drawing-buffer scale. A separate mirror selection uses its actual perspective and target height before viewport cropping. Each shoot uses its longest template dimension times the largest instance scale, projected at its center depth. Between 90 and 40 pixels the shader moves the 6 × 10 grid onto the 3 × 5 surface and interpolates UVs and normals. At 40 pixels and below only the retained vertices are indexed. The original stems remain unchanged. The first implementation split every cell, added 196 draws and changed the packed sun map. We discarded it. Separate camera buffers avoid stationary mirror uploads without changing the full shadow pass.

Run `JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --sweep` on both revisions with the same profiler. The sweep writes 25 frames each of the main view, mirror and sun depth after timing. It requires roughly 325 MB per run. It is a diagnostic camera path, independent of public navigation. Keep both captures at the same viewport and hour. The reflection diagnostic uses a square-root display mapping of the floating-point target in WebGL readback order. Sun captures are packed depth, not grayscale photographs.

| Quality, M1 Pro, Chrome 144 Metal, 1,440 × 810 | Original | Crown LOD |
| --- | ---: | ---: |
| Stationary Pool FPS, 75 intervals | 5.02 | 4.97 |
| Stationary median / p95 ms | 199.8 / 211.7 | 201.0 / 213.3 |
| Draw calls per stationary frame | 1,508 | 1,353 |
| Triangles per stationary frame | 54,693,870 | 52,865,370 |
| Pool → Cenote A FPS / p95 ms | 21.68 / 203.1 | 21.31 / 200.2 |
| Cenote A → Pool FPS / p95 ms | 8.40 / 283.3 | 9.04 / 233.6 |

The benchmark uses dry noon and the seed settings described above. No stationary FPS improvement was measured. One flight per direction is insufficient to attribute travel changes to LOD. Movement required up to 50 bufferSubData calls per frame versus two before, including instance and blend uploads. Stationary frames stayed at two. Test upload cost and GPU pass time before expanding coverage.

At the Pool, 121 of 799 submitted Pool shoots used reduced geometry in the main and AO depth passes. Another 42 of the original 841 fell outside the tighter frustum test. The mirror sent 148 reduced out of 596, compared with 829 original shoots. The main and depth passes each saved 398,250 triangles, the mirror saved 1,032,000 and the shadow pass was unchanged.

### Image and movement checks

- The matched starting image differed by a mean absolute 0.0418 RGB levels out of 255. Of 1,166,400 pixels, 763 changed by over 15 in any channel. Changes concentrated in upper foliage. The largest mean absolute difference among the mirror samples was 0.0020 levels.
- The frozen sweep moved from Pool 01 to 55% of the distance toward its target in 12 equal steps and reversed. The 12 return pairs matched in each buffer. All 25 packed shadow PNGs were byte-identical across builds.
- A separate fixed-heading test moved the eye along negative Z by 0.8 m and back in 2 cm increments. The reduced count changed on 24 of 80 steps for the main camera and 30 for the mirror. We summed each pixel's largest absolute RGB change between adjacent frames. The largest relative change of that whole-frame sum versus the original was 0.029% for color and 0.067% for the mirror (upper bits of half-float channels). These aggregate measures can miss small local differences.
- Independent left, right and photorealism reviews covered the matched captures, additional angles and motion. No sudden silhouette loss, reflection jump or moving shadow boundary was identified. The pre-existing foreground obstruction on a large drag, repeated fern shapes and bright shoreline contours remain. These checks cover sampled viewpoints and lighting conditions only.

## Pool GPU time and dynamic uploads

Run from the root with other GPU work stopped. The benchmark uses a disposable production build. The GPU probes require EXT_disjoint_timer_query_webgl2. The isolation modes temporarily change the rendered output after all comparisons.

```sh
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu --sweep --isolate-gpu
```

The baseline includes the preceding Pool crown LOD. Chrome 144 on M1 Pro via ANGLE Metal, Quality, 960 × 540 CSS, 1,440 × 810 buffer, dry noon, same seeds as above. The revised batches interleave the full 16 matrix, three tint and one blend components in a single dynamic buffer. Unchanged slots reuse their data. Each changed batch submits the span from its first through its last changed record. This assumes immutable source transforms and tints. Main and reflected cameras retain separate buffers.

| Measurement | Before | After |
| --- | ---: | ---: |
| Stationary animation FPS, 75 intervals | 4.993 | 5.002 |
| Stationary median / p95 ms | 200.7 / 210.3 | 199.6 / 210.8 |
| Fixed movement FPS, 120 intervals | 4.962 | 4.987 |
| Movement median / p95 ms | 200.65 / 210.4 | 200.45 / 208.1 |
| Movement JS submission median / p95 ms | 11.6 / 13.4 | 11.1 / 12.2 |
| Mean movement bufferSubData calls / bytes | 48 / 269,120 | 9.6 / 90,909 |
| Pool → Cenote A FPS | 21.91 | 22.47 |
| Cenote A → Pool FPS | 8.87 | 8.93 |
| Whole frame GPU median / p95 ms | 183.2 / 189.7 | 186.6 / 193.2 |

The fixed movement test advances 0.8 m along negative Z in 4 cm increments and reverses with time frozen and all passes refreshed. Three runs after warm-up. Upload counts exclude the stationary start. Ordinary animation stayed at two uploads and 1,152 bytes per stationary frame. Single flights per direction include animation and navigation. No convincing FPS improvement. The GPU medians were slightly higher after the change. The stationary view submitted 1,353 draws and 52,865,370 triangles in both builds.

### GPU queries and isolation

Alternate whole-frame queries with queries split at render target changes. Discard two warm-up pairs and disjoint results. The 13 retained samples per mode used the reset Pool pose with all passes refreshed. Results below are median GPU milliseconds. The final column gives **whole-frame time** from a separate experiment on the revised build with that group of draws suppressed, eight trials in alternating order. The full control there was 187.5 ms.

| Pass | Before split | After split | Frame without draws |
| --- | ---: | ---: | ---: |
| Sun shadow map | 6.7 | 6.7 | 136.4 |
| River mirror | 14.9 | 14.6 | 171.3 |
| AO depth | 9.8 | 10.1 | 182.1 |
| GTAO + denoise | 3.4 + 3.7 | 3.1 + 3.7 | 183.8 |
| Main color | 160.3 | 162.8 | 25.0 |
| Mist scatter | 3.0 | 2.8 | 186.1 |
| Mist composite | 54.7 | 59.4 | 182.7 |

Split totals reached 261.5 and 262.3 ms. Target boundaries and GPU query accounting distort the individual readings on this backend. In particular, skipping the composite saved only a few milliseconds. Never add these estimates or interpret a suppression delta as guaranteed savings. Missing inputs can substantially alter downstream shading, especially an empty sun depth map.

The bottleneck was opaque pixel shading. Limiting main rasterization to a tiny scissor with geometry submitted took 30.5 ms. Suppressing opaque draws took 24.9 ms and suppressing transparent draws took 185.2 ms. Disabling shadow reception only during main draws while still rendering the map took 94.3 ms. Removing wet rock took 141.9 ms, alpha-tested materials 147.1 ms, all instanced draws 113.5 ms and crown batches alone 192.9 ms. These groups overlap and removing occluders exposes other surfaces. Prioritize reducing repeated shadow filtering on hidden pixels and measuring opaque overdraw before expanding LOD. Keep existing filtering and silhouettes as acceptance controls.

The eight pose PNGs and all 25 color, 25 mirror and 25 packed sun PNGs matched byte for byte between builds. The forward and reverse sweeps matched within each build. This covers the captured lighting and views, including the display-mapped mirror. It does not establish equality of every floating-point texel. The isolation experiments run separately from those captures.

## Pool soft shadows and opaque depth

The rebuild expands the fixed shadow sequence in [shadowFilter.js](shadowFilter.js). The shader keeps ten blocker samples, 24 penumbra taps, the golden-angle sequence, radius limit and original contact filter. The shadow map has no mip chain, so the expanded taps explicitly sample level zero. The original study keeps its previous shader. Testing level zero alone with the loops intact measured 183.9 ms GPU and 5.02 FPS. Expansion produced the gain. First use of a changed shader took up to 56 seconds to asset readiness in these runs. Later runs with the selected shader took about 17 seconds. The tests do not isolate shader compilation from caching or asset loading.

Near the Pool (camera z above 8 m and absolute x below 9 m), [lighting.js](lighting.js) requests a full-resolution depth pass before main color. [ambientOcclusion.js](../ambientOcclusion.js) reuses the depth materials and keeps the lower-resolution AO target separate. Temporary camera layer 4 isolates opaque solids within 18 m of their bounding sphere. The pass excludes blended and cutout surfaces, custom depth motion, displacement maps, polygon offsets, water and mobile objects. The color pass preserves depth and draws the complete scene. Mirror and sun retain independent selection. Run `node jungle/rebuild/checkPoolDepth.mjs` to check the shader sequence, selection, state restoration and error handling.

### Reproduce the comparison

Use Chrome on Metal with other GPU work stopped. Add `--stationary` to omit the flights and scripted movement. Add `--sweep` for 25 matched samples of each buffer. The switches only instrument the disposable benchmark build.

```sh
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu --stock-shadows --no-prepass
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu --no-prepass
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu --stock-shadows
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu
```

Chrome 144, M1 Pro, ANGLE Metal, Quality, dry noon, 960 × 540 CSS and 1,440 × 810 buffer. Same seed and timing method as above. GPU times are medians of 13 valid whole-frame queries with all passes refreshed. Idle FPS uses 75 animation intervals per build. The existing effect scheduler refreshes offscreen work less often per frame at higher FPS. The main canvas timer includes the prepass. Individual split queries still overcount total GPU time.

| Variant | Idle FPS | Idle median / p95 ms | GPU ms |
| --- | ---: | ---: | ---: |
| Initial baseline | 4.21 | 208.4 / 337.7 | 181.49 |
| Repeat baseline | 5.22 | 191.7 / 200.1 | 176.27 |
| Shadow filter only | 8.65 | 117.0 / 125.5 | 103.21 |
| Opaque prepass only | 6.78 | 149.9 / 158.4 | 132.53 |
| Both | 13.06 | 75.1 / 91.7 | 70.56 |

The first 25 idle intervals of the initial baseline were unusually slow. Use the faster repeat as the conservative idle comparison. Both baselines matched across eight stills. With both changes the full refresh submits 55,222,852 triangles in 1,410 calls against 52,865,370 in 1,353. The extra 2,357,482 triangles let the GPU reject hidden fragments before shading.

The original and combined builds also ran three fixed movement tests each. The 120 intervals improved from 5.02 to 11.51 FPS, median / p95 from 199.2 / 211.0 to 83.7 / 91.8 ms. One live flight each way measured 22.02 → 24.25 FPS outward and 8.91 → 12.05 on return. Return p95 rose from 234.0 to 257.7 ms. All five revised intervals above 200 ms started outside the prepass region. These single flights cannot establish a route-wide improvement.

### Image checks and rejected alternatives

The prepass alone matched all eight fixed poses byte for byte. The combined result matched the filter-only captures across those eight poses. The Pool image changed by 0.000062 mean absolute RGB levels out of 255. Across the 25 sweep pairs, at most 131 of 1,166,400 main pixels changed per frame, with a peak channel change of 14. Mirror diagnostics changed by at most three levels. All 25 packed sun images matched exactly. All 12 return pairs per buffer matched the outward frames in each build. Independent review covered the images and raw traces. This is sampled evidence at noon, including a wind pose. It does not cover every sun angle or floating-point mirror value.

- An unrestricted opaque prepass produced high-contrast foliage differences, including 525 Pool pixels above 15 levels in one channel. It was rejected.
- The terrace bed submitted 3,089 cobbles. A trial used the 80-face index in place of 320 faces for distant color, mirror and AO while retaining the full sun geometry. It saved 2,224,080 triangles per full refresh. At 70.19 ms GPU versus 70.56 ms, the small difference did not justify changed pixels or a new switching boundary.
- A separate trial with the cobble reduction and a 55-pixel crown cutoff measured 65.70 ms on the wider prepass. It changed 271 Pool pixels by more than 15 levels. The original 40-pixel crown cutoff and full cobbles remain. The profiler supports `--coarse-crowns` to probe the cutoff independently.

## Pool wet rock and layered vegetation

The baseline includes the expanded sun filter and the 18 m opaque prepass. The two changes use the same material maps, light settings, camera, coverage thresholds, model detail and animation.

- [Wet rock](../rockTexture.js) embeds the fixed, float32 channel endpoints in the wet material shader. This lets the compiler fold segment vectors and lengths. It compares squared distances and takes a single square root for the nearest point. Rebuild the material when the centerline changes. Its program key includes the profile.
- [Foliage](foliage.js) reads coverage and tissue from the same texture sample when both use the same UVs. The [Pool depth pass](../ambientOcclusion.js) admits selected instanced plants with matching vertex deformation, alpha test and multisample coverage. A separate depth material keeps the AO and sun passes unchanged. The small depth offset favors the color draw at nearly equal depths.

### Controlled comparisons

Run from the root with Chrome Metal. The profiling plugin changes only disposable builds. Modes 0, 1, 2 and 3 select baseline, rock, vegetation and both. Run the first command for all four modes. The next two replay navigation, fixed motion and forced refreshes separately. Add `--sweep` to save a camera sweep with color, mirror and sun depth. Use `node jungle/rebuild/checkPoolDepth.mjs` to check shader setup and depth state.

```sh
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --materials
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu --stock-materials
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu --sweep
```

Chrome 144, ANGLE Metal on M1 Pro, dry noon, Quality, 960 × 540 CSS and 1,440 × 810 buffer. First load and shader warm-up are excluded. [The probe](profileMaterials.mjs) warms all four modes in one page, then rotates their order through four rounds. Each mode contributes 60 animated idle intervals and 24 valid whole-frame GPU queries. Screenshots are outside timing. The GPU measurements force every pass at the same frozen pose.

| Mode | Idle FPS | Idle median / p95 ms | GPU median / p95 ms |
| --- | ---: | ---: | ---: |
| Baseline | 13.76 | 75.0 / 91.7 | 70.84 / 71.78 |
| Wet rock | 18.85 | 58.3 / 66.8 | 55.12 / 56.29 |
| Vegetation | 15.62 | 66.6 / 83.5 | 65.13 / 65.60 |
| Both | 20.17 | 48.7 / 75.0 | 53.37 / 54.06 |

The combined result improved throughput in all four rounds. Idle FPS rose 46.6% and median GPU time fell 24.7%. The existing scheduler refreshed every offscreen pass on 18 of 64 combined idle frames and 25 of 64 baseline frames. Rock alone had the best idle p95. The additional plant depth pass costs 44 draws and 1,869,252 triangles on a full refresh, increasing submissions to 1,454 calls and 57,092,104 triangles.

Early, separate browser sessions varied sharply in frame rate even with unchanged geometry. Compare variants within the same warmed run. An early back-facing shadow shortcut and a bounded flow loop did not improve playback consistently. Skipping moss texture samples with explicit gradients changed edge filtering. These trials were removed.

### Motion and image verification

A separate production-build comparison measured 13.22 → 19.32 stationary FPS and 80.11 → 53.02 ms median GPU time. Three fixed 0.8 m out-and-back moves with all passes refreshed (120 intervals, frozen time, 4 cm increments) measured 10.33 → 14.57 FPS. Median / p95 intervals fell from 96.1 / 104.3 to 66.7 / 75.0 ms. One animated Pool → Cenote A flight each measured 23.78 → 39.34 FPS and the return 9.12 → 26.10. Different frame counts and variability between sessions make the route results exploratory.

The comparison uses the working tree captured before editing. The repeat control reproduced all eight fixed baseline PNGs exactly. All 83 matched pairs were checked. At most three pixels per fixed pose, seven per sweep frame and one per reflection changed. Every changed channel differed by one level out of 255. All 25 packed sun images were identical. The forward and reverse samples matched within both runs. These are dry-noon comparisons including an animated wind pose. They cover the display-mapped mirror and sampled positions, without establishing floating-point equality or every possible camera and lighting condition.

## Pool GPU budget at 30 FPS

The target is 33.33 ms. The Pool still exceeds it on the M1 Pro in Chrome 144 with ANGLE Metal. Dry noon, Quality, 960 × 540 CSS, 1,440 × 810 buffer. No resolution, animation, shadow, sample or refresh settings changed. The first baseline ran unusually slowly at 5.95 FPS and 144.29 ms GPU. The later unmodified baseline reproduced the previous study's performance and all 83 captures. Use this repeat for the comparison. The source of the session variability is unknown.

[Lighting](lighting.js) now prepares [mist](../volumetricLighting.js) after AO depth and filtering at the Pool when the sun map is current. Color and mist composition then draw consecutively to the canvas. If the sun still needs updating, scattering waits until after color as before. The same target is reused until invalidated. The [depth test](checkPoolDepth.mjs) covers both sequences and composite failure recovery.

### Reproduce

Run the following separately from the project root without other GPU workloads. The first two runs include a fixed camera, a flight to Cenote A and back, three forced-refresh dolly runs, timers and a sweep. Add `--stationary` to skip travel. The matrix runs in a single warmed page.

```sh
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu --isolate-gpu --sweep --cadence --late-mist
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --benchmark --gpu --isolate-gpu --sweep --cadence
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --pool-matrix
```

### Warmed results

| Playback | Before FPS | After FPS | Before median / p95 ms | After median / p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Animated Pool, 75 intervals | 19.19 | 19.11 | 50.0 / 67.2 | 56.6 / 75.0 |
| Frozen 0.8 m out and back, 120 intervals | 14.65 | 14.68 | 66.7 / 75.1 | 66.7 / 75.0 |

A single animated crossing measured 39.40 → 39.10 FPS outbound and 26.45 → 26.47 returning. Every forced dolly interval exceeded 33.33 ms. Idle tail latency was worse in the standalone run. The same-page results below show no clear FPS change. Whole GPU time for a forced refresh fell from 53.61 to 52.58 ms (p95 54.49 → 53.12 ms, 13 valid warmed samples per run). Draws and triangles stayed at 1,454 and 57,092,104. A full refresh needs another 19.25 ms of savings to fit the budget.

| Matrix mode | Idle FPS | Idle p95 ms | Full GPU median / p95 ms |
| --- | ---: | ---: | ---: |
| 0 · Original | 20.17 | 67.0 | 53.06 / 53.72 |
| 1 · Extra crown depth | 19.99 | 66.8 | 52.76 / 53.28 |
| 2 · Early mist, retained | 20.06 | 66.7 | 52.68 / 53.25 |
| 3 · Both | 20.17 | 66.8 | 52.62 / 53.12 |

Each mode covers 60 idle intervals and 24 valid full GPU samples in four rotated rounds. The four Pool stills matched exactly. The additional crown pass submitted 2,124,750 extra triangles for only 0.06 ms beyond early mist. It remains a profiler experiment. Wider plant priming, upstream draw ordering, combining clears, priming the mirror, removing the cave clip from open water and unrolling the riverbed and fish loops produced no useful repeatable FPS gain. Reducing the priming radius from 18 to 10 m removed 2.14 million triangles but increased GPU time. Sorting opaque draws front to back changed edge pixels and the early gain vanished on repeat. Hiding upstream scenery, the aircraft or terrace cobbles removed visible detail.

### Pass readings

[The profiler](profileGPU.mjs) separates the canvas depth pass and composite even when color and mist share a framebuffer. The new boundary was verified in a repeat with a 52.70 ms whole GPU median. Split timings below come from the original baseline and this repeat. Their totals exceed 88 ms because of query boundaries and overlapping Metal work. Read each independently. For a second check, the last column shows whole-frame median time with that group of draws suppressed, against a 52.84 ms complete control. Downstream work can change when inputs are missing.

| Pass | Before ms | After ms | After with draws suppressed, ms |
| --- | ---: | ---: | ---: |
| Sun shadow | 6.62 | 6.59 | 47.73 |
| Planar mirror | 13.12 | 13.07 | 41.94 |
| AO depth | 8.11 | 7.98 | 47.65 |
| GTAO | 3.03 | 2.99 | 51.55 with both AO filters omitted |
| AO denoise | 3.09 | 3.53 | Included above |
| Opaque prepass | 4.08 | 4.25 | 55.83 |
| Main color | 30.77 | 31.00 | 23.35 |
| Mist scatter | 2.84 | 2.74 | 52.50 |
| Mist composite | 15.73 | 15.81 | 52.06 |

Omitting opaque main draws gave 23.47 ms and transparent draws 52.58 ms. Restricting main rasterization to one pixel gave 31.50 ms. Removing instanced main draws gave 35.05 ms, water 44.72 ms and wet rock 47.30 ms. These are overlapping diagnostics. Main opaque shading and the mirror remain the priorities. Removing the depth prepass costs about 3 ms.

### Image checks

All 83 PNGs matched byte for byte, including eight fixed samples, 25 dolly views, 25 display-mapped mirrors and 25 packed sun maps. The 13 distinct poses retraced exactly. The frozen sun map stayed constant as expected. Independent reviewers checked the traces and anonymous image pairs. Offline comparison passed at desktop and mobile widths. Orbit, reset, wind, pause, cell, reflection, depth and frame-loop checks passed. This covers sampled dry-noon renders and one wind pose. It cannot establish equality at every time of day, continuously animated viewpoint or raw half-float reflection value.

### GPU demand at the target cadence

The `--cadence` probe advances the actual animation and scheduler by 1/30 second per draw. It discards five warmup steps and queries each of the next 60 asynchronously. This measures GPU demand at a hypothetical cadence. Query readbacks delay wall-clock playback. Use the independent RAF samples for actual FPS.

| Frame type | Frames per second at 30 Hz | Triangles | Faster original run, median GPU ms |
| --- | ---: | ---: | ---: |
| Reused offscreen inputs | 18 | 18,055,931 | 32.80 |
| Mirror refresh only | 6 | 30,356,795 | 43.52 |
| All passes | 6 | 57,092,104 | 53.11 |

The mean cost was 38.99 ms and 26 of 60 draws exceeded 33.33 ms. Even this faster run requires at least 5.65 ms less GPU time per frame on average, with additional headroom needed for frame pacing. Delaying the same refresh work to other frames cannot close this gap. Most of the work remains even when no offscreen pass updates.

The next standalone run slowed to 124.12 ms on full-refresh timers. A subsequent same-page control (`--pool-matrix --cadence`, modes 0, 2, 2, 0) reproduced the slowdown on both paths. Mean GPU demand across the mix was 105.13 ms before and 105.28 ms after, 120 samples each. Keep this regime separate from the faster runs. No consistent overall throughput improvement was established. The early mist change saves a framebuffer transition between color and composition on a refresh and kept the sampled output identical.

The next experiment should measure conservative visibility for individual instanced batches in both eye and mirror cameras. Use static occluders, keep moving foliage bounds, test newly revealed geometry on every change of eye or projection and keep sun selection independent. Whole-region suppression was visibly incorrect even for the distant terraces.

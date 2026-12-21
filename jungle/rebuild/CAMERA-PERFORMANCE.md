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

Safari WebDriver required remote automation, which was disabled on the test machine. No Safari FPS or GPU time is inferred from Chrome. For a native trace, use the [Web Inspector Timelines Frames view](https://webkit.org/web-inspector/timelines-tab/) with the same window and camera. Record a stationary interval, drag across the bridge, stop, and zoom. Compare frame duration, JavaScript dispatch, layout and paint. The 60 Hz frame budget is about 16.7 ms. If one full camera refresh still exceeds budget, compare P, A and H individually to isolate the dominant pass. Restore them after profiling. Check mirrored-frustum geometry and fragment overdraw before changing resolution or effect quality.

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

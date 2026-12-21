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

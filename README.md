# Three.js studies

**[Launch Jungle on GitHub Pages](https://kszpakowski.github.io/threejs-demos/jungle/rebuild/)** · [Still view](https://kszpakowski.github.io/threejs-demos/jungle/rebuild/?still#view-1) · [Original study](https://kszpakowski.github.io/threejs-demos/)

Use a WebGL 2 browser with hardware acceleration. The [Pages workflow](.github/workflows/pages.yml) publishes only the Vite `dist` directory after a push to `main`. To reproduce the Pages build, run `npm ci --ignore-scripts`, then `npm run build -- --base ./` and `npm run preview`.

[Agent instructions](AGENTS.md) · [Reusable 3D scene skills](docs/SCENE-SKILLS.md) · [Navigation and interactions](jungle/rebuild/NAVIGATION.md)

## Experimental head tracking

In Jungle, click the **Head tracking** eye button beside Play in the bottom toolbar, allow webcam access and face the screen. After enabling tracking or refreshing, hold still for about half a second. The viewer takes the median position and average orientation of a stable set of head poses and starts from that position. It never saves your neutral pose. Lean sideways, up or down to see around foreground objects. Move closer to change perspective. Select **Recenter** from your usual seat to reset the neutral position. Tracking pauses during camera travel.

In **Scene options**, adjust **Sensitivity** (0–300%, default 170%) to control parallax strength within the camera limits. Use **Smoothing** (default 16%) for horizontal and vertical motion and **Depth smoothing** (default 44%) for forward and backward motion. Each ranges from 0% (no One Euro filtering) to 95%. A small stability threshold still suppresses sensor noise before prediction. Increase depth smoothing if the view pulses while you sit still. Lower it if leaning toward the screen feels slow. **Parallax strength** (0–200%, default 100%) sets the virtual window distance. At 100% the default screen plane is 55 cm away. At 0% only the eye translates. Higher values move the virtual plane closer and can restrict forward travel in fixed window mode. All four sliders apply live and persist across reloads. If you leave head tracking enabled, it restarts when the scene opens. Your browser may ask for camera permission again.

Use HTTPS or localhost. The viewer loads [MediaPipe Face Landmarker](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) on demand and processes frames locally. It uses the translation of the [canonical face origin](https://github.com/google-ai-edge/mediapipe/wiki/MediaPipe-Face-Mesh#face-geometry-module) for parallax and measures rotation separately. The viewer estimates a neck pivot 6 cm behind the face origin. It rotates that offset using the neutral and current 3D poses, then subtracts the resulting arc from face movement. In stable framing with turn assistance off, it reflects the lateral and vertical arc to preserve the direction of turns and nods. A lean passes through continuously even when the face crosses its starting position. The pivot radius is an estimate. It does not record video or measure gaze. Switching tabs releases the camera until you return. Turn tracking off to prevent automatic restart.

Face Landmarker runs in a dedicated Web Worker when supported. The viewer transfers a VideoFrame directly when supported and retries with ImageBitmap if necessary. Only one webcam frame is processed at a time. If detection is busy, the viewer skips incoming frames to avoid accumulating delay. The worker returns the face transform and timing. If worker initialization or image transfer fails, tracking falls back to local detection on the main thread for that camera session.

The viewer estimates velocity from consecutive head positions and predicts motion between webcam frames. After two movements in the same direction on an axis, it accounts for the age of the measurement and estimates up to 20 ms more for rendering and smoothing. The total prediction horizon is capped at 70 ms. Prediction weakens during deceleration. It stops predicting on a reversal or loss of face detection and fades back to the last target if frames stall. Prediction runs before smoothing and the camera bounds still apply.

### Matching the screen

By default, the viewer holds the focal length steady. By default the view responds to measured displacement during leans, turns and nods. Enable **Turn assistance** to look around by turning your face left or right or tilting it up or down. The projection blends between turn and lean on each axis. This uses yaw and pitch relative to the starting orientation, with a small dead zone around the neutral pose. Fixed window perspective uses eye position alone. Moving closer makes objects appear larger. Enable **Fixed window perspective** in Scene options to use the fixed rectangular window geometry from [Three.js CameraUtils](https://threejs.org/docs/pages/module-CameraUtils.html) and [Charlie Gerard’s head-coupled perspective example](https://charliegerard.dev/blog/interactive-frame-head-tracking/). The four window corners stay fixed while the eye moves. Leaning closer reveals more of the world behind the window. Distant objects can occupy fewer pixels.

For approximately life-size motion, enable **Fixed window perspective**, center the browser in front of you, set **Sensitivity** and **Parallax strength** to 100%, and open **Scene options → Match physical display**. Desktop defaults to the [16-inch MacBook Pro](https://support.apple.com/en-us/111901) display (34.56 × 22.34 cm) at 55 cm. Mobile defaults to the [iPhone 17 Pro Max](https://support.apple.com/en-us/125091) display (7.29 × 15.84 cm in portrait) at 35 cm. These are presets, with estimated viewing distances. The scene width scales to the viewport. For a custom fit, enter the measured visible scene width and eye-to-screen distance in centimeters and recenter. These values persist. Measure again after switching screens or browser zoom. This assumes a centered front camera and square pixels. Turn off **Use measurements** to preserve saved framing at neutral. Detail crops retain their own framing.

Head movement uses a separate clearance check from mouse and touch controls. It sweeps the eye and off-axis near plane against nearby mesh triangles, instances and water limits. An obstruction shortens the lean along the requested direction. The projection uses that same applied displacement. The swept box is conservative near corners. Animated bridge boards and swinging roots include extra clearance for shader motion.

### Guided calibration

Enable the eye button and wait for tracking to find your face. Open **Scene options → Calibrate head tracking**. Stay in your usual seat for the first five seconds, lean left and right for the next five, then lean closer and farther away for five. Each phase has a two-second countdown. Finish facing the screen at your normal distance.

Run calibration again after switching to Face Landmarker. The viewer keeps slider settings and stores depth drift separately for the new model. The guide uses unscaled motion to estimate still jitter, sideways reach, depth reach and depth drift. It suggests sensitivity to bring a large comfortable lean near the start of the soft limit. More jitter raises the smoothing recommendation. Depth noise and drift relative to your range increase depth smoothing. These are starting points for tuning. **Apply settings** saves all three and recenters. Calibration leaves parallax strength unchanged. **Repeat** reruns the test. Closing leaves the slider values unchanged.

**Extended travel** starts enabled. It doubles the soft threshold and maximum to 30 and 44 cm within scene clearance limits. **Reset** in Head tracking restores the four slider defaults and extended travel. It keeps your learned drift correction. The results show peak physical camera travel with your current settings and flag frames where the scene restricted movement. All distances are virtual. Calibration samples stay in memory during the run.

Depth compensation runs before sensitivity and prediction. A small motion threshold suppresses lateral jitter and isolated changes in estimated depth. Initially it reduces small depth changes during sideways motion. **Apply settings** saves separate left and right correction slopes from the sideways phase when the samples support them. The viewer subtracts the estimated drift at the current sideways position, preserving changes in depth at a fixed lean. Look straight ahead during the sideways phase. The diagnostics field `meanDepthCorrectionMm` reports the mean absolute correction before sensitivity scaling.

### Recording tracking diagnostics

Choose **Scene options → Head tracking → Record diagnostics · 15 s**. The browser downloads `jungle-tracking.json` automatically after 15 seconds. Press the same button to stop and download early. Switching tabs also ends the recording. Keep the scene in the foreground for a full recording.

The file includes the summary, settings revisions, display measurements, neutral pose, active drift profile, calibration results, camera and renderer details, pose matrices, filter states, predictions, projection matrices, collision fractions and frame timings. Calibration results from before this feature may be missing. Applying a new calibration saves its numeric results locally. The neutral pose is included in the download and never saved as a preference.

The recording stays local. It contains detailed movement and device information. Review it before sharing. It excludes webcam images, audio and face landmark arrays.

From the repository root, verify a download with `node jungle/rebuild/replayTracking.mjs ~/Downloads/jungle-tracking.json`. The offline tool checks each stage against its recorded inputs and restores filter state so recording can start mid-motion. It uses recorded collision fractions and base cameras. It does not rebuild the scene or run face detection. The exported `replayTracking(session, onFrame)` calls `onFrame(ms, camera, settings)` in render order. The camera object is reused. Times are relative to measurement start, positions are in metres, velocities in metres per second and rotations are XYZW quaternions. MediaPipe matrix translations use centimetres. Matrices are column-major.

Compare the recorded and current predictor with `node jungle/rebuild/comparePrediction.mjs ~/Downloads/jungle-tracking.json`. This offline estimate uses the original velocity observations and filter update times. It scores camera requests against interpolated tracking targets at render time. It cannot measure physical display latency or webcam transfer performance.

Run `node jungle/rebuild/checkTrackingSession.mjs` to test a synthetic session in installed Chrome. Add `--webkit` to include Playwright WebKit.

The JSON `samples` array tracks position relative to neutral in `raw`, motion after the pivot correction in `compensated`, and the scaled, limited position in `target`. The `frames` array links rendered camera positions to detections through `sampleId`. Each frame records the filtered offset in `requested` and the offset after collision checks in `applied`. Positive X is right, positive Y is up and positive Z is backward. Replay supports the earlier `face-pose-1` recordings and the continuous `neck-pivot-2` model.

Check `summary.camera.processor` for `worker` or `main`. The latter includes a fallback reason. `summary.skippedBusyFrames` counts incoming frame callbacks skipped during processing. Each sample records detector time in `detectionMs` and total elapsed time from frame submission to receipt in `processingMs`. The latter includes image preparation, transfer and scheduling. The sample also includes the transfer method in `transport`, preparation time in `prepareMs` and total time outside detection in `overheadMs`. It excludes webcam exposure and screen presentation.

The report includes browser and WebGL information, camera settings, rendering and detection rates, detection time, and aggregate motion statistics. Safari may hide the graphics backend. Camera FPS is the configured stream rate. Tracking Hz counts processed samples. The pre-filter gap measures the distance between the target and the previous filtered offset in virtual millimeters, not elapsed time. The report’s `camera.frameSync` identifies video frame callbacks or rate-limited polling. The [One Euro Filter](https://gery.casiez.net/1euro/) adapts to speed on each axis after prediction. Faster motion raises the cutoff frequency for that axis. The percentages control resting smoothing. The report’s `meanDepthGapMm` measures the average absolute gap on the depth axis before filtering. With extended travel off, movement stays linear through 15 cm and tapers toward 22 cm. `softLimitSamples` counts targets in that tapered region before individual camera bounds apply. For samples with an active forecast, compare `predictionErrorMm` with `holdErrorMm`. Both measure mean distance to the next detected target. A lower prediction error means extrapolation tracked that motion better than holding the last target. Neither value measures display latency.

## 3D model catalogue

[3D model workflow](docs/3D-MODELS.md) · [Generator API](packages/three-assets/README.md)

Filter by **Used in Jungle** or **Not used in Jungle**. Open **Pending imports** to search the remaining scene assets. See the [inventory workflow](docs/3D-MODELS.md#jungle-inventory) for the audit skill and import steps.

Open **Gallery** to browse the eleven collections at full width. Select a card to return to the studio, or press Escape to keep the current selection. **Needs work** lists flagged models across collections, lowest scores first. Select **Review** to see findings alongside the cards and step through the filtered results. Open **Quality** for the three reviewers’ findings on the default GLB and technical checks on the current variant. Visual quality and photorealism contribute 80% of the score. See the [score and GLB export guide](docs/3D-MODELS.md#8-export-quality).

Set a seed or use **Randomize**. **Save** stores the complete variant in this browser. Share the catalogue URL or copy the generated code to reproduce it with the same package version.

Open [the catalogue](https://kszpakowski.github.io/threejs-demos/catalog/) or run `npm ci` and `npm run dev` and visit `/catalog/`. See the [botanical references](packages/three-assets/REFERENCES.md) for the tropical collection and Jungle growth forms. Select a model, drag to orbit, scroll to zoom, double-click a surface to focus, right-drag to pan and adjust its parameters. Use the camera and lighting menus beside the orbit controls for repeatable views and silhouette checks. Copy the Three.js code or download a static GLB. The [shared package](packages/three-assets/README.md) includes installation instructions for other projects.

Version 0.7 adds 18 more [independent parts and decorations](docs/3D-MODELS.md#7-inventory-and-materials-in-07) to the 27 [shared Jungle models](docs/3D-MODELS.md#6-shared-jungle-models-in-06), including the bridge, station and furniture, wreck, cenote animals, rocks and terrace trunks. The scene uses the same builders with its own placement, materials and animation hooks. All five living palms in the rebuilt scene use the library. Visit views 1, 4 and 7 or the upper terraces to compare placement. See the [plant inventory](docs/3D-MODELS.md#5-jungle-vegetation).

With Vite running, use `BASE_URL=http://127.0.0.1:5173/ node catalog/check.mjs` to test all registered models, clipboard, GLB downloads, filtering and mobile layout in installed Chrome. Adjust the port to match Vite. Set `QA_OUTPUT` to an existing directory to save screenshots.

## Jungle reconstruction

The [cenote](jungle/rebuild/CENOTE.md) shares the gorge scene with the station and terraces. The camera travels above the water through the bend inside the cave in both directions. Select the gold pin at the cave mouth to enter `#cenote-a`. Visit the hanging roots at `#cenote-b` and the beach at `#cenote-c`. Shake the roots, throw a pebble, scatter the fish or disturb the bats with the green rings. Choose **Go to Pool** to return.

From **Upper pool**, choose **Go to Canopy wreck** to pass under the fallen trunk. [Canopy wreck](jungle/rebuild/WRECK.md) opens at `#wreck-a`. Select **Cargo bay** for the torn fuselage or **Cockpit** to enter and test the radio lamp. Choose **Go to Terraces** to return.

The [upper terraces](jungle/rebuild/TERRACES.md) feed the waterfall. Select the terraces entry dot for the [outlet](https://kszpakowski.github.io/threejs-demos/jungle/rebuild/#terraces-a), then choose a local dot for the [travertine lip](https://kszpakowski.github.io/threejs-demos/jungle/rebuild/#terraces-b) or for the [upper pool](https://kszpakowski.github.io/threejs-demos/jungle/rebuild/#terraces-c). Space compares each view with its concept. **L** toggles reflections and **R** resets the view and animation.

The [radio room](jungle/rebuild/INTERIOR.md) opens from the veranda via **Go to Radio room**. Visit `#interior-a` for the doorway, `#interior-b` for the receiver and `#interior-c` for the cot. Use the green rings to operate the fan, tune the receiver, run the tape, trace the river and tilt the shutters. **Go to Station approach** returns through the door.

The [abandoned research station](jungle/rebuild/STATION.md) is beyond the eastern bridge steps. Enter at the approach to reveal the mast and veranda dots. The URLs end in `#station-a`, `#station-b` and `#station-c`. Space shows the corresponding concept. Press **B** for the blockout and **5** to return to the bridge. The original numbered shortcuts are unchanged.

The [implementation brief](jungle/reference/study/extensions/IMPLEMENTATION.md) maps the upper pools, canopy wreck, cenote and radio station to the existing terrain. See the [twelve reference views](jungle/reference/study/extensions/index.html) and the project skill [expand-scene](.agents/skills/expand-scene/SKILL.md) for future extensions.

Run `npm ci` and `npm run dev`, then open `/jungle/rebuild/` on the printed server. The original study remains at `/`. White dots switch views within the current area. Gold icons lead to other areas. The suspension bridge returns to Pool, the house leads to Station approach, the cascades to Terraces, the cave to Cenote, the airplane to Canopy wreck and the radio to Radio room. Hover or focus a marker to see its destination. Press **1–8** to select a bridge shot. The arrow beside a point indicates a camera outside the frame. Use **V** to hide or restore the points, **B** for the blockout, **Space** for the matching reference and **R** to restore the camera. Drag to orbit and scroll to zoom. The reconstruction plays automatically across the viewport. The top right counter measures frames per second during playback and reads zero when paused. The square reference stays centered while the live frustum extends to fill the window. Press **M** to pause or resume wind, water, foam and spray. **R** pauses and restores time zero. Open `/jungle/rebuild/?still#canopy` for a repeatable static review. Showing the reference or blockout pauses playback.

Choose **Walk** or press **P** to explore the suspension bridge and hillside trails in first person. Start from **Facing west** (4) to cross from the east bank. Cenote views start at the cave entrance. Terrace views start in the upper pool. Wreck views start on the ledge, in the cargo bay or in the cockpit. Other views start on the west bank. Use **WASD** or the arrow keys to move, move the mouse to look around (drag if mouse capture is unavailable), and hold **Shift** to run. On the east trail, press **C** before the fallen trees to crouch. Press **C** again to stand. If a trunk is overhead, you stay low until there is room to stand. Follow the trail to the station, line up with the yellow door and walk up the steps. The door opens automatically. Walk through to the radio desk and leave by the same route. **Esc** or **P** returns to the previous camera. Walking also works while animation is paused.

For the [pool walk](jungle/rebuild/RIVER-WALK.md), start at **Facing west** (4), choose **Walk** and cross the bridge. Continue up the trail, follow the left bend around the ridge and take the log steps down to the water. Face the waterfall. Keep left under the bridge for the cenote, or head to the stone steps along the left edge of the falls to climb to the terraces. Swim freely in the main pool and cenote with the same movement keys. Rocks and banks block passage. Thin branches move aside on contact. From the upper pool, climb past the last falls and cross the fallen trunk to the torn tail. Follow the aisle to the cockpit and turn around to return.

Camera pins, keyboard shortcuts and detail selections use eased motion. Select another pin to redirect the camera or drag to take control. The transition also works while the scene is paused. Reduced motion, initial links, reset and `?still` preserve instant framing. See the [art review and implementation log](jungle/rebuild/ART-REVIEW.md).

Open **Scene options** in the top right to toggle **Rain** or set **Time of day** to the minute. Each visit starts with dry weather and the local time in your browser’s time zone. The clock and lighting follow browser time each minute until you move the time slider. Select **Sync time** beside the slider to resume automatic updates. The chosen light and weather follow the camera between locations. **M** pauses the rain along with the water and wind. **R** rewinds the animation while keeping your weather and hour.
Enable **Sound effects** in **Scene options** for interaction cues and rainfall during playback. Sound starts off each visit and pauses when the tab is hidden.


Look for butterflies near the cave, falls and posts. In the Pool view a small school swims under the reflected foliage. Both animations follow the same playback and reset controls as the water.

The suspended bridge responds to wind during playback. Press **F** or click the green ring on the bridge to send a moving load across it. Press **M** to pause and **R** to reset. Open `/jungle/rebuild/?still&load=4.3#landing` for the midpoint of the crossing with the environment frozen. The load has no visible character.

The station has green rings on the [dish](jungle/rebuild/index.html#station-a) and the [door handle](jungle/rebuild/index.html#station-c). At the terraces, click the [upper falls](jungle/rebuild/index.html#terraces-a) for a surge or the [stone under the roots](jungle/rebuild/index.html#terraces-b) for a splash. Each action resumes playback. Actions can overlap. A second click on a running action leaves it in progress. **M** pauses or resumes all motion and **R** restores the starting poses.

Choose Canopy, Landing, Steps, Ropes, Planks, Cave, Cascade or Pool under **Scene options → Detail study**. Use Space to compare the matching restored crop. Open the scene options in the top right to access Compare for the archived views and Details for the original crop notes. Deep links use the lowercase study name, such as `/jungle/rebuild/#canopy`.

For the cave, open `/jungle/rebuild/#cave` or press **G**. Space compares it with the restored detail from frame 01. For the waterfall, open `/jungle/rebuild/#cascade` or press **C**. Space now compares the zoomed view against the same square of restored frame 02. Press **C** again for the full frame. Toggle contact occlusion (**A**), volumetric light (**H**), diffuse bounce (**J**), thin-leaf transmission (**K**) and planar reflections (**L**). See the [rendering technique catalogue](jungle/rebuild/TECHNIQUES.md).

See the [prioritized backlog](jungle/rebuild/BACKLOG.md), [reference workflow](jungle/reference/WORKFLOW.md), [reconstruction journal](jungle/rebuild/PROCESS.md), [detail viewer](jungle/reference/study/details/index.html) and [matched captures](jungle/rebuild/reviews/index.html). Open HTML viewers through Vite.

## Jungle — geometry study

Run `npm ci` and `npm run dev` with Node.js 20 or 22. Open the local URL printed by Vite. Use `npm run build` to generate the static site in `dist/`.

Drag to orbit, scroll to zoom, and press **R** to return to the original camera. **Space** toggles the [photorealistic reference](jungle/reference/photoreal.png). **I** toggles the [original low-poly concept](jungle/reference/jungle.png). **L** switches the sun on or off so you can see how the sky light fills the shadows.

### Reconstructing the reference

The [ImageGen prompt](jungle/reference/photoreal-prompt.txt) uses the low-poly concept as a composition guide. Compare the [Three.js render](jungle/reference/render.png) with the generated image at the starting camera. Check the bridge sag, cave arch, waterfall lip and open water between the banks. Both images are comparison overlays only. All scene geometry and materials render independently of them.

### Framing and light

One unit represents one meter. The camera sits at (0, 2, 16) and looks slightly upward toward (0, 4.55, -4). The fixed 16:9 frame preserves the composition across window sizes. The river leads toward the cave on the left. The waterfall balances it on the right, and the bridge crosses the upper third.

In [main.js](jungle/main.js), try changing the vertical field of view from 44 to 55 degrees. Compare the bridge endpoints against the reference. Then restore 44 and move the sun along X to watch the cliff shadows change. Rendering runs continuously while either water animation is active.

[blockout.js](jungle/blockout.js) assembles the gorge and the following procedural meshes. The scene is designed for the starting camera and nearby viewpoints. Other angles can reveal gaps.

- [vegetation.js](jungle/vegetation.js) builds layered vegetation from folded leaves, split palm fronds, tapered trunks and hanging vines.
- [plantVarieties.js](jungle/plantVarieties.js) builds layered crowns, broad elephant ears, bromeliad rosettes and narrow grass tufts. The blades use different profiles for width, curvature and folding.
- [foreground.js](jungle/foreground.js) shapes the folded heliconia blades and alternating tapered red bracts on the left bank. The stem and bracts use procedural fibers and variable roughness. The leaves share the broad foliage mask.
- [bridge.js](jungle/bridge.js) uses beveled planks, support cables, ties and rope wraps.
- [water.js](jungle/water.js) shapes the river surface and curves the waterfall over the lip. The waterfall vertex shader deforms the sheet. The river fragment shader draws foam at the impact zone.
- [instances.js](jungle/instances.js) batches repeated geometry with per-instance transforms and colors.

Hover over the FPS meter to inspect triangles and draw calls. The default view with textures enabled submits 238,370 triangles in 54 draw calls in the main pass, including the sky. Press **G** to measure how much the fractal trees contribute. These counts exclude shadow map updates. Instancing reduces draw calls but each visible batch still processes all its instances.

## Indirect lighting and leaf transmission

Press **J** to compare the light reflected from the water onto the shaded banks. [bounceLight.js](jungle/bounceLight.js) estimates one diffuse bounce at startup. A 36 × 20 × 36 grid collects vertex colors from static geometry, traces visibility toward the sun and propagates reflected color into empty cells. Materials sample the resulting volume along the surface normal. GTAO then attenuates the indirect term in the main view.

The grid uses base material colors and one-meter voxels. It can leak across thin surfaces. Animation and visibility toggles do not rebuild the bake. Switching the sun off also suppresses its bounce.

Press **K** to compare thin-sheet subsurface scattering on the palms, ferns, crowns and heliconia. The shader estimates transmission from the shadowed sun, surface orientation, viewing direction and a midrib thickness profile. This approximates single scattering through leaves.

## Rock displacement

Press **D** to toggle displacement on the cliffs, cave and boulders. Compare the rock outlines against the sky and water, then use **L** to isolate the effect of directional lighting.

[rockDisplacement.js](jungle/rockDisplacement.js) splits triangles and partially rounds boulder edges. It welds shared vertices and samples three layers of procedural 3D noise at their world positions. Each vertex reads its own height from a single-channel data texture. No color textures are used.

Three.js moves vertices along their supplied normals by `height * displacementScale + displacementBias`. A height of 0.5 leaves the vertex in place. The cave bands share the same displacement directions and amplitude at their boundaries. Flat shading keeps the new faces visible.

Try changing the cave amplitude from 0.6 to 0.3 meters. Increasing the subdivision level adds finer detail at four times the triangle count per level. The displacement runs on the GPU, so CPU raycasting still sees the original surface.

## Frame rate

The top-left meter averages rendered frames over at least 500 ms. The time in milliseconds is the mean frame interval, including browser scheduling. Press **F** to force both render passes for comparisons. With both water animations and benchmarking disabled, the scene returns to idle 800 ms after camera movement stops. Idle means no new frames are requested.

During movement and continuous rendering the drawing buffer uses one pixel per CSS pixel. Idle frames restore the display pixel ratio up to 2. Camera motion reuses the static sun shadow map. When adding moving shadow casters, invalidate the shadow map after changes or re-enable automatic shadow updates.

**D** changes the displacement strength. The subdivided geometry and height map remain in use in both modes.

The second line shows the WebGL renderer reported by the browser. Hover over the meter for the full name. Browsers can hide or generalize this information.

## Procedural rock textures

Press **T** to toggle all procedural surface textures independently of displacement (**D**). To compare frame times, press **F** and toggle **T** while leaving the camera still.

[procedural.js](jungle/procedural.js) generates one shared 64 × 64 × 64 single-channel texture at startup. The fragment shader samples this noise volume at six scales using the displaced world position. Adjacent faces share a continuous pattern without a UV unwrap. The existing UV coordinates remain dedicated to the displacement map.

- Mineral bands follow a tilted, warped sampling plane. Change the Y scale of 0.19 in the strata calculation to adjust their spacing.
- Procedural texture splatting blends limestone, damp moss and brighter growing tips. The three weights sum to one and control color and roughness. Slope, noise, crevices and proximity to the spray determine coverage. Height derivatives add fine relief.
- The wet strip along the river darkens the stone and reduces surface roughness. Its height assumes water at Y = 0.

The shader modifies the standard material before lighting. The rock silhouettes and shadow maps stay unchanged when switching textures.

The photorealistic reference guides material and lighting choices. [mineralMap.js](jungle/mineralMap.js) packs a periodic Voronoi field into a 512 × 512 texture. Rock shaders sample it on three axes and blend the projections with the smooth displacement normal. A warped joint pattern, calcite streaks and inclusions vary the surface at different scales. Fine mineral noise varies both color and roughness, with mipmaps to filter detail in the distance. The denser rock meshes remain active with textures disabled.

## Jungle materials

The shaders in [surfaces.js](jungle/surfaces.js) share the noise volume with [rockTexture.js](jungle/rockTexture.js). The **T** switch restores the original colors and plain sky. Geometry stays in place.

- Timber uses local coordinates for directional fibers and growth rings. Rope uses mesh UVs to wrap a helical pattern around each cylinder or tube. Edge wear follows the two nearest faces of a plank, the ends of posts and the exposed ridges of the twisted strands. Noise varies abrasion and roughness.
- Canopy color combines large clumps with smaller patches in world space. Each crown uses 94 curved, instanced cards with a procedurally drawn twig mask. Its red channel varies leaflet color, green stores coverage and blue controls the normal across the fold. Press **M** to inspect the supporting geometry.
- The river combines flow-driven normals with a refracted gravel bed and depth-dependent absorption. The waterfall stretches noise along its local vertical axis. Foam uses two scales of noise. The flow map moves the surface pattern. Planar reflections follow the camera.
- The sky samples noise by viewing direction. It changes the visible background only. The hemisphere and sun lights still provide illumination.

## Foliage alpha masks

Press **M** to toggle cutouts independently of **T** (surface textures) and **D** (rock displacement). Look at the foreground leaves and the palm shadows on the cliffs.

[leafMask.js](jungle/leafMask.js) generates four 256 × 512 masks for broad blades, palms, divided leaves and heart-shaped vine leaves. UV coordinates follow the center rib and edges of each folded leaf. The green channel stores coverage for Three.js alpha testing. Mipmaps filter distant details and alpha-to-coverage smooths cutouts on multisampled targets.

The vines use segmented stems and tapered leaf clusters. The leaf shader uses screen-space derivatives of a vein height field to perturb normals and filters the ribs at a distance.

Changing masks invalidates the cached sun shadow map. Geometry and draw counts remain the same, though alpha testing adds fragment work.

## Fractal trees

Press **G** to toggle the four trees and their shadows. **M** also controls their leaf cutouts. [fractalTrees.js](jungle/fractalTrees.js) uses a fixed random seed to reproduce the same grove on reload.

Each trunk splits into three main limbs. The next three levels fork in two, yielding 24 terminal clusters per tree. A child grows in its parent's local coordinate system and bends slightly upward. Shorter lengths and smaller radii at each generation keep the crown compact.

All branches and roots share one instanced mesh. Leaves share a second mesh. To experiment with density, change the leaf count in `crown`. Increasing recursion depth costs substantially more because it doubles the terminal clusters per additional binary level.

## Soft sunlight shadows

Press **S** to compare contact-hardening shadows with the original Three.js PCF Soft filter. Press **[** or **]** to decrease or increase the simulated sun's angular radius. Adjusting the radius turns contact hardening back on. **L** still toggles the entire sun.

[softShadows.js](jungle/softShadows.js) implements percentage-closer soft shadows (PCSS) for the directional light. Ten depth samples estimate the mean distance to occluders. As that gap grows, the shader widens a 24-sample disk up to nine shadow texels. Near contact it uses the original filter. Look at the bridge shadow on the waterfall and the vine shadows near the cave.

Changing softness reuses the cached 2048 × 2048 shadow map. It adds fragment texture reads without adding geometry or draw calls. Use **F** to compare frame times from a fixed viewpoint. The shader extension depends on the Three.js shadow chunk in this project's locked version.

## River optics

[riverOptics.js](jungle/riverOptics.js) uses an air-to-water refractive index ratio of 1/1.333. The shader bends the view ray at the rippled surface and estimates its intersection with a procedural bed by sampling the depth field twice. The mineral field supplies pebble boundaries, offsets and color variation. A second distorted sample approximates moving caustics.

Beer–Lambert attenuation removes red light faster than green and blue as the path length increases. Try changing the three extinction coefficients and look at the transition from the foreground to the cave. The bed exists only in the shader. Other submerged objects do not appear in the refraction.

The mirror blend uses the average of the two Fresnel polarization terms, capped at 84% to limit artifacts at grazing angles. The same normal drives refraction and reflection. The effect reuses the mirror pass.

## Planar river reflections

Press **P** to compare the river with and without reflections. Look below the waterfall and along the banks. Orbit upward to see how the Fresnel term reduces reflection strength as the view approaches the surface normal.

[reflections.js](jungle/reflections.js) uses the Three.js Reflector camera and clip plane at Y = 0 to render the scene without the river into a 768 × 432 target. The river shader projects this image onto the water and offsets samples with mesh normals and procedural ripples. Reflections fade near the back wall of the modeled cave. This is a planar approximation of the wavy surface.

The reflection is refreshed on camera or scene changes and periodically while the waterfall moves. **F** forces both passes every frame for benchmarking. Hover over the FPS meter for separate main and reflection counts. In the default view the mirror adds 51 draw calls and 223,018 submitted triangles per refresh. The existing sunlight shadow map is shared by both views.

## Flow map distortion

Press **V** to compare flowing water with the static surface. **T** also disables flow by turning off material textures. **P** controls reflections independently. Watch the current turn left toward the cave and spread out beneath the waterfall.

[flowMap.js](jungle/flowMap.js) samples a velocity field once at startup. The red and green channels of a 128 × 128 texture encode X and Z velocity. Edit `velocityAt` to change the bend, bank speed or eddy around the waterfall impact at (6.1, -3.6).

The fragment shader samples the surface upstream at two phases spaced half a cycle apart. Each layer fades out before its coordinates wrap. A spatial phase offset staggers the transitions over the river. The 2.8-second cycle changes wave highlights and reflection distortion together. The river mesh stays fixed. The waterfall has a separate animation.

The river is excluded from the mirror pass. With **W** off and the camera still, river flow reuses the reflection texture and shadow map. Leave **F** off to measure this normal operating mode.

## Waterfall effects

Press **W** to switch between the animated waterfall and its static material. **V** independently controls river flow. **T** hides procedural textures and temporarily disables both animations. **P** toggles the mirror. Orbit slightly upward to see the expanding waves around the impact zone.

[water.js](jungle/water.js) merges the main sheet and five curved jets with different trajectories into one draw. Orbit sideways to see their spacing. [waterfall.js](jungle/waterfall.js) combines three octaves of advected absolute noise into a turbulence texture. It warps the flow coordinates, perturbs shading normals and breaks up the opacity of each stream.

The remaining effects work together as follows.

1. UV scrolling moves streaks from the lip to the pool. The parabolic geometry stretches equal UV steps over increasingly long distances.
2. A 128 × 128 velocity map varies lateral drift and vertical speed. Two overlapping samples avoid visible resets.
3. Three scales of animated noise vary stream density.
4. Vertex displacement ripples the sheet while keeping the upstream edge attached.
5. A procedural alpha mask breaks up the edges and lets the rocks show through thinner water.
6. [spray.js](jungle/spray.js) draws 920 points in one call per view. Droplets follow ballistic arcs under gravity. Larger mist particles drift upward and fade.
7. The river shader stretches the impact footprint along the lip. Two scales of moving noise break the perimeter into streaks and bubbles that follow the ripples.
8. Expanding radial waves change river highlights, roughness and reflection distortion around the impact.

The waterfall receives shadows but stops casting them during animation to keep the static sun map reusable. At a fixed viewpoint the mirror updates at most 20 times per second while the waterfall runs. Camera changes refresh it immediately. **F** forces a mirror refresh every frame when reflections are enabled. These are visual approximations without fluid simulation or particle collisions.

## Ground-truth ambient occlusion (GTAO)

Press **A** to toggle GTAO. Compare overlapping leaves, the underside of the bridge and shoreline contacts. To hold the water still for comparison, turn off both **V** and **W**. Orbit with GTAO enabled to measure the cost of refreshing the effect.

[ambientOcclusion.js](jungle/ambientOcclusion.js) renders a depth pass that respects rock displacement, instancing and alpha-tested foliage. Three.js reconstructs normals from depth, estimates horizon visibility over a 1.15 m radius and filters the result with a Poisson denoiser. The material shader attenuates only indirect diffuse lighting in the main view. Direct sunlight, planar reflections, mist, moving foam and the waterfall are excluded from this shading term.

The AO buffer uses 75% of each drawing-buffer dimension up to 1280 pixels wide. Camera motion, buffer resizing, tree visibility, leaf masks and displacement changes refresh it. The initial view requires 51 depth draws plus two fullscreen passes per refresh. The FPS tooltip lists these separately. Water animation reuses the result while the view stays fixed.

This is a screen-space approximation. Hidden and off-screen surfaces cannot contribute to occlusion. Mark the AO buffer dirty if new opaque objects move.

## Volumetric sunlight

Press **H** to compare the sun shafts with the original lighting. **L** disables the sun and its scattering together. **A** controls GTAO independently. Try orbiting around the bridge to see how the visible shafts change with the viewing angle.

[volumetricLighting.js](jungle/volumetricLighting.js) reconstructs each camera ray from scene depth. It integrates 56 samples up to the nearest opaque surface, capped at 45 meters. Samples use the sun shadow map for visibility and a procedural mask for gaps in the distant canopy. The mist is densest near the waterfall. A depth-aware filter softens noise while preserving silhouettes.

The light buffer runs at approximately half the drawing-buffer width and height, capped at 853 pixels wide. Camera and shadow changes refresh the buffer. With a fixed view the renderer reuses it and draws one fullscreen composite per frame. The depth pass is shared with GTAO and remains active when only volumetric lighting needs it.

The air is static. The transparent waterfall and spray are excluded from the depth pass, so scattering at their silhouettes is approximate. The effect is applied to the main view only.

## Riverbank ferns

Press **B** to toggle the ferns and **M** to compare the leaflet masks with their underlying meshes. Orbit upward for a clear view of both banks.

[ferns.js](jungle/ferns.js) uses seeded Poisson disk sampling by dart throwing. The four lower rock meshes in [blockout.js](jungle/blockout.js) extend along both banks. Downward rays find the topmost bank surface within a strip following the channel. The sampler rejects steep slopes, low points, the waterfall impact zone and candidates closer than 0.78 m to another root.

The sampler reproduces GPU displacement on temporary CPU meshes. Barycentric coordinates locate the same root on the original triangle, so **D** moves the ferns with the rocks. Both positions must satisfy the spacing constraint.

The default seed produces 58 clumps. Each clump has ten curved fronds with varied lengths, angles and green tints. All 580 fronds share one instanced mesh and a procedural leaflet mask. To experiment with density, change `spacing`. The exclusion radius applies to roots, so neighboring leaves can overlap naturally.

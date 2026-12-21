# Jungle rebuild backlog

All unchecked items are open. P1 covers visible defects and timing regressions, P2 covers realism and usability, and P3 covers local details and tooling. Each item includes a verification step. See [the art review](ART-REVIEW.md) for the original comparisons.

## Verification record

Checked entries below retain the original audit descriptions. The current [capture revision](reviews/audit-03/revision.json) supersedes decor-detail. All 16 gallery sections were checked in a production build.

- **J01, J05, J06.** The [depth pass](reviews/fork-profile/depth.png) and [wireframe](reviews/fork-profile/wire.png) showed the tributary crossing the main sheet. Compare the [new branch](reviews/fork-fitted/spray.png) and [moving water](reviews/fork-fitted/motion.png). [Pool](reviews/audit-03/pool.png), [view 01](reviews/audit-03/view-01.png), [view 08](reviews/audit-03/view-08.png) and [cave](reviews/audit-03/cave.png) cover the optical and bridge lighting changes.
- **J02–J04.** The synthetic clock now reaches 720 reflection and 360 lighting updates in 60 seconds at each tested rate. [Native Safari samples](CAMERA-PERFORMANCE.md#native-safari-comparison) did not reproduce a 5 FPS stall. No effect was disabled in the scene.
- **J07–J10.** Four post corners have at least 1.78 mm clearance in the fixed end sections. The bridge check captures the loaded and resting poses. Browser checks cover native Space activation, tap versus drag, reduced motion and manual playback.
- **J11 remains open for device verification.** Lateral safe areas are implemented. The layout test passes with 47 px on the left, right and both edges at 844 × 390. A real device with a cutout has not been tested.
- **J12–J14, J16.** Invalid names and an HTTP 200 response carrying invalid PNG data are rejected. The paused pool returns to the same image after disabling and restoring reflections. The gallery links to the revision metadata and all previous views.
- **J15.** Verified from a clean source copy with Node 24, offline npm ci from the lockfile and `JUNGLE_METAL=1 npm run qa`. The complete suite passed against one local preview.
- **J17–J19.** The planting check found 41 clear lower trunks out of 200 sample stems and 35 single-species anchors. See [Steps](reviews/audit-03/steps.png) and [Cascade](reviews/audit-03/cascade.png). The former butterfly collision at 65.77 s and 14,401 sampled wing poses now pass.

## Original sequence

1. **Secure the visual baseline.** J12 and J13 protect the evidence for every visual change. Follow with J14–J16 before publishing a new comparison set.
2. **Resolve the visible water defect and timing issues.** J01 can proceed alongside J02–J04. Capture a Safari baseline before changing the scheduler and repeat the same orbit afterwards.
3. **Improve interaction and visual realism.** Address J08–J11, then J05–J06 and J17–J18. Verify each group with its own acceptance checks.
4. **Finish local details.** J07 and J19 cover small but reproducible intersections.

## Waterfall review

### P1

- [x] **J01 · P1 · Water continuity.** Inspect the [reverse view](reviews/flow-final/spray.png) and [moving frame](reviews/flow-final/motion.png) with wireframe and depth overlays. Diagnose diagonal bands before changing the tributary geometry or blending in [cascade.js](cascade.js). Verify uninterrupted flow around rocks from above and [in front](reviews/flow-final/front.png), with narrow irregular wet highlights and no crossing strips.
- [x] **J02 · P1 · Animation time.** Separate elapsed scene time from the physics step budget in [frameLoop.js](frameLoop.js). The 100 ms clamp halves animation speed at 5 FPS. Test 200 ms intervals against the camera clock, then verify suspension stability, pause and resume.
- [x] **J03 · P1 · Reflection and lighting cadence.** Preserve fractional time when scheduling updates in [main.js](main.js). Simulate 30, 60 and 120 FPS for 60 seconds with a fixed camera. Check 12 reflection and 6 lighting updates per second on average and immediate refresh after camera changes.
- [x] **J04 · P1 · Safari orbit profiling.** Record frame times during the same orbit and recovery on Apple GPU. Isolate reflections, ambient occlusion and fog individually with P, A and H. Record hardware, viewport, median and 95th percentile frame times in [camera performance notes](CAMERA-PERFORMANCE.md). Identify the dominant cost before tuning. Safari GPU costs remain unmeasured.

### P2

- [x] **J05 · P2 · Pool optics.** Tune depth-dependent attenuation and sky reflections in [pool.js](pool.js). Compare the [pool](reviews/flow-final/pool.png) against restored frames 01 and 08. Check that shallow stones remain visible, deeper water retains color and the right sky reflection breaks into fine ripples.
- [x] **J06 · P2 · Bridge lighting.** Balance sky fill and direct sunlight across the deck. Check both ends in views 01 and 08 alongside the cave close-up. Retain readable ropes and boards in shade, sunlit detail and a dark cave interior.

### P3

- [x] **J07 · P3 · Bridge joinery.** Fit the four end boards around the tapered posts in [span.js](span.js). Inspect [landing](reviews/decor-detail/landing.png) and [ropes](reviews/decor-detail/ropes.png) from both sides at rest and under load. Preserve the existing boards and verify clearance without visible gaps.

### Pre-fix timing evidence for J02 and J03

A synthetic 60-second run drove the actual [frame loop](frameLoop.js) with timestamps of `i * 1000 / fps` for `0 <= i < 60 * fps`. The callback used the fixed-camera refresh conditions from [main.js](main.js) with both last-update times initially set to −1. These are scheduling counts without GPU work, not Safari benchmarks.

| Input FPS | Scene seconds | Reflections per second | Light updates per second |
| ---: | ---: | ---: | ---: |
| 5 | 29.90 | 5.00 | 2.50 |
| 30 | 59.97 | 10.00 | 5.57 |
| 60 | 59.98 | 11.55 | 5.88 |
| 120 | 59.99 | 11.38 | 5.85 |

The first callback starts the clock. Frame intervals and floating-point rounding affect the exact counts.

## Second audit

The three reviewers worked independently. Findings from source and saved images still need the stated device or interaction checks where applicable.

### Viewer controls

- [x] **J08 · P2 · Keyboard activation.** The global Space handler in [main.js](main.js#L205) cancels native button activation. Tab to Play, a camera marker and the options button. Each should activate once with Space. Keep the reference shortcut available outside interactive elements.
- [x] **J09 · P2 · Interrupted camera travel.** [The orbit start listener](main.js#L49) cancels travel on pointer down while the destination is already in the URL. During a flight from 01 to Cave, tap without dragging. Verify the camera settles at the same crop as Reset. A deliberate drag should still take control immediately.
- [x] **J10 · P2 · Reduced motion.** [Startup](main.js#L239) starts playback even when reduced motion disables camera flights. Test a normal entry without a still query, with and without the OS preference. Offer a paused start for reduced motion and manual Play while retaining autoplay by default.
- [ ] **J11 · P2 · Landscape safe areas.** [Marker placement](viewer.js#L40) checks viewport bounds without lateral insets. At 844 × 390 in view 03, marker 01 spans x = 12–56 px. Simulate a 47 px inset on each side in turn in [checkViewer.mjs](checkViewer.mjs) and verify on a device with a cutout. Keep full touch targets inside the safe area in both orientations.

### Capture and build reliability

- [x] **J12 · P1 · Reject mislabeled captures.** [inspect.mjs](inspect.mjs#L13) trusts labels while [the viewer](main.js#L222) falls back to camera 01 for unknown hashes. Reject `STUDY=casacde` and view 9 before writing files. Assert the active shot and crop before each valid capture.
- [x] **J13 · P1 · Require decoded material maps.** [karst.js](karst.js#L8) enables the three maps only after all load. [validate.mjs](validate.mjs#L15) waits for network idle, which cannot prove successful decoding. Serve an invalid moss.png with HTTP 200 in a test. Require a clear filename in the error and no accepted capture. Check the successful path with all three maps ready.
- [x] **J14 · P2 · Synchronize reflection captures.** P schedules a draw in [main.js](main.js#L209). [The reflection comparison](validate.mjs#L36) can read before it completes. This is a race risk. In a frozen scene wait for each completed render and check that on → off → on produces distinct first and second images and identical first and third images.
- [x] **J15 · P2 · Reproducible QA setup.** [Package metadata](../../package.json) omits Playwright and browser scripts default to different servers. Pin the test dependency, document browser setup and use one base URL for production checks. From a clean checkout, verify npm ci and one command for the full suite. Keep development-only inspection hooks separate.
- [x] **J16 · P2 · Gallery provenance.** [studies.js](studies.js) still selects decor-detail for the comparison gallery. Later [wall](reviews/wall-after/wide.png) and [waterfall](reviews/flow-final/front.png) studies use other poses. After J12–J14, recapture the full calibrated set, identify its revision and compare it with the previous set. Verify all eight crops and eight full views in the production gallery. Keep the extra lenses separate.

### Forest and wildlife

- [x] **J17 · P2 · Branch silhouettes.** [Steps](reviews/decor-detail/steps.png) shows repeating crosses over the path. [forest.js](forest.js#L119) and [crowns.js](crowns.js#L58) repeat branch counts and fork patterns. Vary first branch height, count and direction while retaining camera clearances. Compare views 04–05 with [frame 05](../reference/study/crossing/supplied/high-res/frame-05.png) and check that some tall trunks remain clear.
- [x] **J18 · P2 · Plant clusters.** [riparian.js](riparian.js#L24) mixes fern and heart-shaped blades on individual anchors. Choose one species per anchor and probe adjacent patches separately. Assert one leaf type per root and compare the [front](reviews/flow-final/front.png) and side of the cascade with [frame 02](../reference/study/crossing/supplied/high-res/frame-02.png). The visual impact needs a close-up.
- [x] **J19 · P3 · Butterfly collision.** The ecology reviewer detected an intersection of the first two butterflies at 65.77 s near (−3.887, 1.264, −0.599) using wing triangles. Reproduce in [checkWildlife.mjs](checkWildlife.mjs), adjust [flight paths](butterflies.js#L47) and check distinct individuals for wing intersections over 120 seconds at 120 samples per second.

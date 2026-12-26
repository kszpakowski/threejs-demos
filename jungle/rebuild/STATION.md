# Station 04 field trial

## Scope and evidence

Use only [04A](../reference/study/extensions/04-stacja-a.png), [04B](../reference/study/extensions/04-stacja-b.png) and [04C](../reference/study/extensions/04-stacja-c.png) from the [location brief](../reference/study/extensions/IMPLEMENTATION.md). They describe one exterior. A fixes post and window spacing. B clarifies utilities. C informs wear. Locations 01–03 remain untouched.

## Skill notes

1. Selection — check location name, gallery ID and terrain entry together. Resolve contradictory names before assigning builders. Give each builder an explicit source allowlist. Keep shot 04 separate from location 04.
2. Mapping — sample the last actual terrain row, including its lateral offsets. The nominal endpoint in the brief can differ from the last floating point loop iteration. Check background geometry, old instance seeds, shadow and light volume bounds.
3. Coordination — give the shell and prop builders one local coordinate system, including opening boundaries, roof slope, deck elevation and camera clearance. The coordinator owns the transform, ground, navigation and tests.

## Build and repeat

Use the east trail from camera 05. The extension copies all 89 vertices from the positive bank edge, levels the clearing near (32, 11.65, 14.8) and returns under the surrounding forest. The facade uses metres with +Z toward the visitor and +X toward the tower before the common yaw of -1.88 radians. The back wall, rear roof, underground cable path and upper mast are inferred. The original exterior trial predates [room 05](INTERIOR.md), which opens the doorway and adds a window on the mast side. There is no general player collision system.

- Open `/jungle/rebuild/?still#station-a`, `#station-b` or `#station-c`. Select the corresponding letter in the scene. Space compares with the concept, B switches geometry and R resets. Remove `?still` for smooth flights and animation.
- Run `node jungle/rebuild/checkStation.mjs` to verify terrain continuity, the foundation supports, three treads and ground clearance in both directions. The clearance test samples terrain, not plant intersections.
- Run `npm run build` then `npm run preview -- --host 127.0.0.1 --port 5188`. From another terminal run `BASE_URL=http://127.0.0.1:5188 WIDTH=720 MOTION=1 node jungle/rebuild/stationSurvey.mjs station-repeat`. Use a fresh folder name each time. Use `WIDTH=768 HEIGHT=432 PROXY=1` for the wide and proxy pass. Append view IDs such as `1 2 5 7 station-a` to choose a route.

## Review and further skill notes

4. Blockout — keep the same site transform, supports and roof equation for proxy, final mesh and attachments. A neutral proxy showed an overlap between tower and gable. The first detailed render revealed an additional obstruction from old woodland. Test both populated and isolated versions.
5. Dressing — reserve the whole line of sight to the facade and confirm actual grade at low cameras. A sphere around the lens missed trunks halfway to the building. In the second pass straight risers crossed the sloped trail and floated. Sample multiple contact points along the timber and bury its ends.
6. Review — compare the identical subject after each fix with the same reviewer. Keep framing changes explicit. The first pass lost the front of the chest. Moving the veranda eye beyond the porch edge restored both faces and the knob. The mast view now shows the vent and conduit. The later review prompted a steeper roof, repositioned porch support and revised plank grain.
7. Performance — test the old camera looking directly toward the extension, even if the addition should be occluded. Record renderer and readback cost separately from real-time hardware frame times. Do not mix cold startup with transitions.

## Accepted station pass

| Evidence | Result |
| --- | --- |
| [Approach](reviews/station-release/station-a.png) | The roof plane and dish read against the planted slope. The last risers follow the terrain. |
| [Mast](reviews/station-release/station-b.png) | The doorway, gable vent and conduit are visible. The roof appears narrower than in the concept. |
| [Veranda](reviews/station-release/station-c.png) | Both chest faces and the knob are visible. Some deck grain still looks stretched. |
| [Capture settings](reviews/station-release/manifest.json) | The final square pass uses 512 px sides, a paused clock and Chrome SwiftShader. |

The old bridge view still hides the building. The new irradiance volume changes some distant canopy brightness. The shadow camera shifts along the eastern route. The viewer omits the remote house and forest batches below the ridge while keeping terrain resident. Check arbitrary high orbits separately for visibility transitions.

In one local run, paused navigation and PNG readback for views 2, 5 and 7 took 4153, 4263 and 4181 ms before construction. With the new forest always submitted the same views took 4266, 9285 and 5843 ms. With visibility filtering they took 4076, 4096 and 4076 ms. These are single software-renderer observations including browser overhead. They do not predict device FPS. The first shot was already drawn at measurement start and is excluded.

## Follow-up against 04A–C

The 640 px square review used a paused SwiftShader render and the bridge view 05 as a control. The original 512 px release above remains an archive. Reproduce the current views with `PROXY=1 WIDTH=640 node jungle/rebuild/stationSurvey.mjs station-followup station-c station-b station-a 5` on port 5187, using a fresh label on each run.

- A retains the approach eye with a slightly wider field and a higher aim. The hand line now wraps the posts. Seeded fern groups and low plants break up the bare clearing.
- B looks slightly farther toward the mast. The first adjustment put a support in front of the door. The revised support and cable positions separate the coil from the knob. The support still grazes the door edge.
- C looks along the porch from just outside its edge. The first pass clipped the coil behind a near post. The revised pose shows both trunk faces, the knob and the cable. The trunk still occupies less of the frame than in 04C.

The shading under the roof and floor approximates lost skylight. The plinth and trunk share a procedural atlas. Run `node jungle/rebuild/checkStation.mjs` to check square-frame landmarks and shell occlusion as well as terrain and travel. Review the images separately for foliage and partial occlusion. View 05 retained its composition with a mean absolute RGB channel difference of 0.36/255 across the two runs. Other scene edits were concurrent, so this measurement does not isolate the station.

## 04A–C regional review from e566078

Three independent reviewers covered all three 1254 px references in full-height strips. Left owned pixels 0–479, centre 390–869 and right 774–1253, with both overlaps included in the centre review. They also inspected the porch in reverse, the facade from the steps, the roof from above and the conduit bends from beside the plinth. The original reviewers returned for targeted checks.

| Finding | Change and check |
| --- | --- |
| B1 · Conduits crossing below the box | Concentric turns and a saddle on the plinth. The sampled gap between the 44 mm tubes is 23.9 mm at minimum. |
| A1 · Side louvres leaving their frames | Rotate the blade and lip around the axle transformed with each wall. At 0.8 input the old peak displacement was 546 mm. Both full input extremes now stay below 22 mm. Reset restores positions and normals exactly. |
| A2 · Approach and siding | Removed a visually overlapping post, oriented the timber and cord patterns, folded the litter and added leaves along the trail. Roof and louvre weathering use separate coordinates. |
| B2 · Door and chest visibility | Repositioned supports and shifted the trunk 310 mm toward the door. Checked the knob, coil and handle against the actual shell. Secured the dish lead to the corner post. |
| C1 · Veranda | Broke up the straight grain, increased paint wear, tightened the hanging loops and approximated the porch opening in the hardware reflection. The reverse view exposed leaves beside the trunk. Centred the distribution over the lid and checked the curled tips. |

Local capture labels were `station-original-04`, `station-final-04` (first pass) and `station-check-04` (second pass). Reproduce the paused views with `JUNGLE_METAL=1 WIDTH=640 PROXY=1 node jungle/rebuild/stationSurvey.mjs new-label station-c station-b station-a 5` on port 5187. View 05 changed by 0.22/255 mean absolute RGB per channel. All camera poses stayed fixed.

For motion, the 432 × 320 Chrome Metal run used water, AO and mist off, low scale and the navigation buttons from 05 to A, C, A and Pool. Frames at 540, 850, 1130, 1470 and 2000 ms cover each leg. Sampling the camera every 10 ms across the station and bridge transfers gave at least 1.57 m above the elevation function for world X ≥ 23. This measures the eye above terrain and excludes foliage. The shell and equipment have a separate ray test in `checkStation.mjs`.

The left bank remains flatter than the concept. Part of the right window and coil still falls behind porch posts in B. The trunk covers about a quarter of C compared with a third in the reference. The deck has a weaker sheen and the dish is smoother. Changing the calibrated cameras to hide these differences was excluded.

## Walking approach

The four risers beside the hand line now use textured, irregular timber and the same curled leaf litter as the bridge trail. The veranda stairs retain their plank construction. See the [river walk checks](RIVER-WALK.md) for the return route and verification.

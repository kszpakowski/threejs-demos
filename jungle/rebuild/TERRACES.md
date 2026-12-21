# Upstream terraces field trial

## Scope and evidence

Region 01 via the first mainChannel cross section. Use only [01A](../reference/study/extensions/01-tarasy-a.png), [01B](../reference/study/extensions/01-tarasy-b.png) and [01C](../reference/study/extensions/01-tarasy-c.png) from the location brief. Preserve the station, fog, bridge and numbered cameras. Defer the cenote. The original and secondary falls use metres, +Y up, +Z downstream.

## Observations for future skills

1. Survey — a resumed prototype is evidence of previous decisions, not a current baseline. Capture the integrated world again. The archived proxy revealed leaves across C and a low sill hiding two streams. Keep an explicit list of which provisional pieces can be reused. Refit the forest shell to the active gallery.
2. Boundaries — a nominal centre, width and slope cannot describe a displaced animated edge. Reuse the actual cross section, tangent, UV phase, clock and deformation shader. Include bed and banks in the contact test.
3. Cameras — short labels from different galleries collide. Use separate stable route IDs and discoverable visual codes. Keep numeric shortcuts and the previous gallery slugs working.
4. Scatter — reserve the shared volume before creating neighboring vegetation. Test the original scene and the new local population together. A local visibility probe alone missed branches from the earlier scene.
5. Motion — test the support geometry and animated edges separately. An opaque material can conceal an overlap in stills. The pause and reset comparison exposed an old shadow frame in a reflection. Include secondary cameras in the reset test. Label GPU readback separately from frame timing.
6. Review — keep the same reviewer through repeated comparisons. Explicitly protect resolved framing while revising surface depth. For flowing water, ask for a check of the crest, sides, impact and downstream wake. Uniform white rings initially obscured the impact. A second review exposed overly bright stone, parallel upper ribbons and a hard intersection at the foot.
7. Travel — sample transfers between new and existing cameras in both directions. The original TB to east-facing bridge chord crossed a bank. An outlet waypoint now guides that flight. Validate the crossing even when both endpoint images are clear.

## Accepted layout

The lower pool at 6 m rises upstream to a 6.72 m pool fed by a split 8.25 m source. Its downstream row uses the displaced main channel edge at (6.45, 5.63, -9.60), nominal width 1.30 m. Both edges are pinned at the seam. The upper pool, curved lip and spill paths share the same erosion offsets. Each pool uses its own clip plane. On a static camera the mirrors alternate on the reflection schedule. Moving views refresh both. They include local opaque geometry and falling sheets. Reflected foliage outside the watershed is approximated. Water uses animated geometry and shading, without fluid simulation.

| View | Check | Difference from the concept |
| --- | --- | --- |
| [TA](reviews/upstream-04/terraces-a.png) | Two source channels, diagonal log, three lower spills and rocky exit | The low crest is more regular than the concept. |
| [TB](reviews/upstream-04/terraces-b.png) | Nearest impact, eroded edge, ochre boulder and roots | The eye is 1.02 m above water. The suggested 0.25 m hid the far tier. |
| [TC](reviews/upstream-04/terraces-c.png) | Upper bed, outflow and right bank | The near root fan and tree differ in branching. |

## Repeat the checks

Run `node jungle/rebuild/checkTerraces.mjs` to check camera codes, both boundary rows, chute clearances and camera travel over terrain. The route test samples terrain height, without player collision or full leaf clearance. Build with `npm run build -- --base ./` and serve with `npm run preview -- --host 127.0.0.1 --port 5188`.

```sh
BASE_URL=http://127.0.0.1:5188 WIDTH=536 MIRROR=1 MOTION=1 node jungle/rebuild/stationSurvey.mjs upstream-repeat terraces-a terraces-c terraces-b
BASE_URL=http://127.0.0.1:5188 WIDTH=768 HEIGHT=432 PROXY=1 node jungle/rebuild/stationSurvey.mjs upstream-wide-repeat terraces-a terraces-b terraces-c
```

Use a fresh label per run. Review the [manifest](reviews/upstream-04/manifest.json) and compare with the gallery at equal scale. The original eight views were inspected before and after the extension. The upper falls now appear from the river, particularly in 02. On Chrome SwiftShader at 440 px square the paused 02 transition and PNG readback took 4462 ms before and 5838 ms in a development pass with the new watershed. This is a single software-renderer observation with possible concurrent load. Measure camera travel on target hardware before inferring an FPS change.

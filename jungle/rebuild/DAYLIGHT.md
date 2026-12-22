# Jungle daylight review

The audit started at a8e8633. It covered the bridge and river, terraces, wreck, station, cenote and loading artwork. The [solar calculation](solarState.js) provides a common linear tint. The [weather controller](weather.js) updates the sky and direct beam independently. The [forest bake](lighting.js) stores a clear-noon reference so startup time cannot imprint the cache. Local sun shadows still move with the live light. The static bounce volume approximates visibility and does not retrace indirect paths as the sun moves.

## Surface checks

- The material shader applies sky color to procedural fill after the material layers. Water glints, projected direct light, mist shafts and caustics also use direct beam visibility. Live planar mirrors retain their rendered colors.
- Standalone spray, drifting rain, shoreline droplets, dew and the loading artwork use the same sky tint. The powered radio indicator and desk lamp retain their local response.
- The station uses one changing louvre ray for the slats, furniture occlusion and surface incidence. The projection preserves the original artistic calibration at noon.

## Independent review

Three reviewers examined the full matched views, overlapping upper and lower areas, and additional poses. The first revision removed residual cockpit dapple at sunset. All three reported reduced separation at night. The second revision adjusted sky fill in shadow and night exposure. Reviewers confirmed clearer ropes and deck edges, gauge rings and station details. The far bridge landing, the chair at the desk and the wing underside remain difficult to distinguish from some angles. Terrace B retains a jagged lower-right reflected edge in daylight and rain despite filtering. No reviewer identified a remaining constant daylight source in the sampled views.

The reference images show daylight. Exact night exposure and weather color are artistic judgments. A low waterline angle, underside views of the bridge and wing, and a floor-level view in the station would help separate occlusion from illumination.

## Measurements

Rounded mean luma on a 0–255 scale from 960 × 680 JPEG captures. Each night column uses 23:56. The final rain column uses noon. These measurements track exposure changes and complement local visual checks.

| Camera | Original night | First night | Final night | Final sunset | Final noon | Final rain |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| View 1 | 23 | 18 | 25 | 39 | 69 | 80 |
| View 3 | 22 | 15 | 21 | 33 | 60 | 60 |
| View 5 | 18 | 15 | 21 | 32 | 55 | 61 |
| Terraces A | 23 | 19 | 28 | 43 | 73 | 67 |
| Terraces B | 30 | 23 | 32 | 49 | 86 | 75 |
| Wreck A | 31 | 27 | 35 | 54 | 87 | 98 |
| Wreck C | 22 | 18 | 23 | 35 | 79 | 54 |
| Station C | 25 | 21 | 28 | 39 | 71 | 61 |
| Interior A | 23 | 19 | 25 | 39 | 72 | 57 |
| Cenote A | 18 | 17 | 22 | 36 | 67 | 56 |

The production [actions test](checkActions.mjs) samples ten views at noon, sunset, night and rainy noon. It restores clear noon and checks for drift. Run it as part of `npm run qa` from the repository root.

A separate production sweep sampled 04:30–07:30 and 16:30–19:30 every ten minutes in clear and rainy weather for View 1, Terraces A, Wreck A, Interior A and Cenote A. Across the 380 samples, the largest adjacent change in mean brightness was 5.0 on a 0–255 scale. Clear noon returned within one level in all five views. These measurements sample the clock at discrete times and do not test every frame.

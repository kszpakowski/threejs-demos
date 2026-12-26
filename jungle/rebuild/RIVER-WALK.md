# West ridge and river walk

The fictional bridge, pool, terraces and cenote already share a world. This route extends walking through them. The descent and dry footholds beside the cascade are inferred additions. Existing camera destinations, orbit limits and marker flights stay in place.

## Walk

Start at **Facing west** (4), press **P** and walk across the bridge. Stay on the uphill trail through the left bend. Follow the log treads to the downstream edge of the pool. Wading starts automatically. Face the falls and choose either route.

- Keep to the left side of the pool. Pass under the bridge and follow the water through the curving opening into the cenote. Turn around at the beach and follow the tunnel out.
- Approach the foot of the falls and climb the stone shelves immediately left of the current. Wade across the first pool and climb over the low lip between the streams to reach the upper pool. Descend by the same shelves.

Return downstream to the submerged logs. Follow the switchback uphill and across the bridge for the station. The route uses bounded corridors. Water keeps the eye above the surface even while crouching. Use **Esc** to restore the previous camera.

## Construction and visual checks

The baseline was the working tree at f662e74, including the existing cabin controls and rendering changes. The [trail](../reference/study/details/steps.png), [station](../reference/study/extensions/04-stacja-a.png), [pool](../reference/study/details/pool.png), [cascade](../reference/study/details/cascade.png), [terraces](../reference/study/extensions/01-tarasy-a.png) and [cave](../reference/study/details/cave.png) establish the materials and landmarks. The user’s close-up identifies the four risers beside the rope. The [Lena Lake trail report](https://www.wta.org/go-hiking/trip-reports/trip_report-2025-07-10.131238849538) offers a comparison for timbers set in earth. The far side of the ridge, submerged supports and exact burial depths are inferred.

- Reproduce the original right-bank view by dragging from (480, 270) to (534, 286) in a 960 × 540 Pool frame. The cliff now turns under overlapping shelves. The stone field wraps placement, height gradients and shading across both axes. Check the oblique view and the waterline for a cut face or parallel bands.
- The west trail and walking controller sample the same descent. Check the crest from both directions. The moving sun shadow coverage follows the west trail to avoid a straight lighting cutoff. The outside of the bend meets low shelves at the pool instead of an exposed terrain edge.
- The station approach shares the bridge trail’s bark, worn crests and curved timber profiles. The original ground samples, rope line and retaining pegs define the installation. The catalog keeps its default split sleepers.
- Independent left and right reviews overlapped from 44% to 56% of the frame. A separate photographic review flagged the bank cut, timber finish and lighting boundary. The first pass exposed a second straight bank beside the submerged treads. The follow-up extended the grading and added broken rock along the waterline. The existing shape of the cave arch and the appearance of spray at the upper spills remain outside this change.

## Repeatable checks

From the repository root, run `node jungle/rebuild/checkWalk.mjs` for the bridge, station, both walking heights, cross-trail movement and riverbed wrap modes. Run `node jungle/rebuild/checkStation.mjs` for terrain, foundations, peg burial and camera paths.

With Vite running, use its actual port in the commands below. The browser test sends forward and mouse input to the live walk controller, advancing it in deterministic frames with the scene collision checks enabled. It records 19 frames in route order, including both directions at the cave seam and the climb. Frame 5 reaches the cenote, 11 reaches the upper terrace and 18 returns to the bridge approach.

```sh
export BASE_URL=http://localhost:5173 QA_OUTPUT="$(mktemp -d)" JUNGLE_METAL=1
WALK_PLAYING=1 node jungle/rebuild/checkRiverWalkBrowser.mjs
node jungle/rebuild/checkWalkBrowser.mjs
```

## Verification record

Chrome with Metal reproduced the original bank defect and confirmed continuous rock and gravel from the same orbit. Left, right and photographic rechecks confirmed the lighting seam and exposed bank at the stair foot were gone. Some curled litter near the rope still has faint contact shading.

The live walk reached the cave join at approximately (−8.75, 0.85, −14) in both directions. The standing eye reached 7.97 m at the upper pool and returned to the west bridge approach. The station test crossed the risers, visited the radio desk and returned outside. Separate numerical checks cover lateral steering, crouching and standing. Two butterfly flights moved clear of the route after a repeat walk encountered a moving obstruction. `node jungle/rebuild/checkWildlife.mjs` measured a minimum 0.258 m gap between the wing bounds and the padded centerline camera volumes over 120 seconds at 120 Hz.

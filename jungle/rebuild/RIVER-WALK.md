# West ridge and river walk

The fictional bridge, pool, terraces and cenote already share a world. This route extends walking through them. The descent and dry footholds beside the cascade are inferred additions. Existing camera destinations, orbit limits and marker flights stay in place.

## Walk

Start at **Facing west** (4), press **P** and walk across the bridge. Stay on the uphill trail through the left bend. Follow the log treads to the downstream edge of the pool. Wading starts automatically. Swim in any direction with the walking controls. The following directions lead to the two main landmarks.

- Keep to the left side of the pool. Pass under the bridge and follow the water through the curving opening into the cenote. Turn around at the beach and follow the tunnel out.
- Approach the foot of the falls and climb the stone shelves immediately left of the current. Wade across the first pool and climb over the low lip between the streams to reach the upper pool. Descend by the same shelves.

Return downstream to the submerged logs. Follow the switchback uphill and across the bridge for the station. Dry trails, the narrow shelves and the wreck crossing guide your footing. The main pool and cave use the visible rock and bank geometry for collision. Water keeps the eye above the surface even while crouching. Use **Esc** to restore the previous camera.

## Construction and visual checks

The baseline was the working tree at f662e74, including the existing cabin controls and rendering changes. The [trail](../reference/study/details/steps.png), [station](../reference/study/extensions/04-stacja-a.png), [pool](../reference/study/details/pool.png), [cascade](../reference/study/details/cascade.png), [terraces](../reference/study/extensions/01-tarasy-a.png) and [cave](../reference/study/details/cave.png) establish the materials and landmarks. The user’s close-up identifies the four risers beside the rope. The [Lena Lake trail report](https://www.wta.org/go-hiking/trip-reports/trip_report-2025-07-10.131238849538) offers a comparison for timbers set in earth. The far side of the ridge, submerged supports and exact burial depths are inferred.

- Reproduce the original right-bank view by dragging from (480, 270) to (534, 286) in a 960 × 540 Pool frame. The cliff now turns under overlapping shelves. The stone field wraps placement, height gradients and shading across both axes. Check the oblique view and the waterline for a cut face or parallel bands.
- The west trail and walking controller sample the same descent. Check the crest from both directions. The moving sun shadow coverage follows the west trail to avoid a straight lighting cutoff. The outside of the bend meets low shelves at the pool instead of an exposed terrain edge.
- The station approach shares the bridge trail’s bark, worn crests and curved timber profiles. The original ground samples, rope line and retaining pegs define the installation. The catalog keeps its default split sleepers.
- Independent left and right reviews overlapped from 44% to 56% of the frame. A separate photographic review flagged the bank cut, timber finish and lighting boundary. The first pass exposed a second straight bank beside the submerged treads. The follow-up extended the grading and added broken rock along the waterline. The existing shape of the cave arch and the appearance of spray at the upper spills remain outside this change.

## Repeatable checks

From the repository root, run `node jungle/rebuild/checkWalk.mjs` for the bridge, station, both walking heights, cross-trail movement and riverbed wrap modes. Run `node jungle/rebuild/checkStation.mjs` for terrain, foundations, peg burial and camera paths.

With Vite running, use its actual port in the commands below. The browser test sends forward and mouse input to the live walk controller, advancing it in deterministic frames with the scene collision checks enabled. It records 26 frames in route order, including both directions at the cave seam and the climb. Frame 5 reaches the cenote, 11 reaches the upper terrace, 15 reaches the cockpit and 25 returns to the bridge approach.

```sh
export BASE_URL=http://localhost:5173 QA_OUTPUT="$(mktemp -d)" JUNGLE_METAL=1
WALK_PLAYING=1 node jungle/rebuild/checkRiverWalkBrowser.mjs
WALK_PLAYING=1 WALK_LOW=1 node jungle/rebuild/checkRiverWalkBrowser.mjs
node jungle/rebuild/checkWalkBrowser.mjs
```

## Verification record

Chrome with Metal reproduced the original bank defect and confirmed continuous rock and gravel from the same orbit. Left, right and photographic rechecks confirmed the lighting seam and exposed bank at the stair foot were gone. Some curled litter near the rope still has faint contact shading.

The live walk reached the cave join at approximately (−8.75, 0.85, −14) in both directions. The standing eye reached 7.97 m at the upper pool and returned to the west bridge approach. The station test crossed the risers, visited the radio desk and returned outside. Separate numerical checks cover lateral steering, crouching and standing. Two butterfly flights moved clear of the route after a repeat walk encountered a moving obstruction. `node jungle/rebuild/checkWildlife.mjs` measured a minimum 0.258 m gap between the wing bounds and the padded centerline camera volumes over 120 seconds at 120 Hz.

## Free swimming and upper crossing

The baseline for this pass was the working tree at 0f3d45e. The [trail reference](../reference/study/details/steps.png) establishes the texture and vegetation along both verges. The exact hillside profile and the approach from the last spill to the wreck are inferred. One continuous slope overlaps both edges of the log trail. The upper rock contact uses a broader shoulder with small outcrops and ferns.

In the main pool and cenote, directional input moves the player freely at the waterline. The collision sweep includes the body down to 0.12 m above still water and allows sliding along obstacles. Only the submerged ends of the trail and the limestone steps provide a transition onto land. The upper terrace pools retain their existing bounded footing. On the lower west bend and the cascade steps, crouching raises the eye to a squat above uneven rocks. The low swimming eye remains 0.52 m above still water. The water targets in `swimChecks.js` are test inputs only.

Fine branches up to 75 mm in nominal radius and foliage yield to the player. A trailing contact position lets them settle as the player moves away. The visible material and shadow use the same displacement. Trunks and heavy limbs keep their collision. This is a local vertex response, without a rigid-body simulation.

The live Chrome walk crossed the pool to (3, 5) in XZ, passed through the cave seam in both directions and swam west to (−14, −24). The low outcrop stopped forward motion near (−14.87, −28.35). The player backed away, returned to the falls, climbed to the ledge, entered the airframe, reached the cockpit and retraced the route to the bridge. The moving camera used a 0.14 m collision margin. See [wreck access](WRECK.md#walking-access) for the crossing.

Independent reviews from the crest, uphill, downhill and across the bend confirmed continuous soil at both shoulders after a second adjustment beside the upper rock. The treads are more regular and show fewer roots than the reference. Side views of the bank and a real contact sequence for the twigs are missing. Three paired views of a fork showed it moving with its foliage. A separate Chrome check rendered a thin limb before contact, during contact and after one second of recovery. The displaced frame differed and the recovered frame matched the original.

## West Descent 017 · poolside turn

The second marked trail lies 49.63 m along the west descent. At 10:15 the camera faces an uphill stair run and the pool at the foot of the turn. The working tree after 1198fb4 supplies the baseline. The [local study](../../photo-walk/west-017/REVIEW.md) contains the [360° comparison](../../photo-walk/west-017/index.html), the generated reference and repeat instructions. Full-resolution captures stay in the local archive.

The first pass pulled the rocks into the shoulder and separated two log flights with an open earth landing. More varied gravel, leaf litter, roots and ferns frame the tread. The west shallows reflect less saturated foliage. Three independent reviewers rechecked ten projections, 016–018 both ways and live displaced eyes. All confirmed the open landing. The next priorities are the dark bank under the southern leaves, varied log burial and trunk flare, stronger light patches, a more planted north shoulder and shorter reflected glints. The design panorama cannot establish hidden contacts.

Run `node jungle/rebuild/checkWestSteps.mjs` to test 1,221 probes across the central 1.10 m. Five rocks previously exceeded 85 mm above the tread, including an 888 mm intrusion. None now exceed the threshold above water. Twelve submerged contacts stayed under water. The browser route passed all 26 sections standing and crouched, including the return from the pool. The noon bridge 004 control retains the opposite bank and the view across the water.

### West Descent 017 · passes 2 and 3

[Compare the two new passes with the baseline](../../photo-walk/west-017/index.html) or open the [local review record](../../photo-walk/west-017/REVIEW.md). The reference eye is unchanged. The two additional concept details are inferred from the existing southwest, west, southeast and northwest projections.

Pass 2 placed shrubs, shoots and broken shelves on the graded river bank. The approach now has mossy outcrops and planting fitted against the actual cut. Round risers sit deeper, and daylight reaches the bend through smaller canopy gaps. Regional reviewers and the photographic reviewer confirmed improved ground contact. They also caught parallel reflection bands and conspicuous root tips.

Pass 3 replaced the regular wave pattern with irregular moving wavelets, varied the leaves, tapered the roots and packed soil around the step ends. The same three reviewers repeated the ten viewing directions, both poles included, and checked 36 neighboring faces plus independent views. The stripes and blunt ends cleared. Fine roots still cross at sharp angles in places. The lower log boundaries are crisper and the reflections darker than in the concept.

The baseline stem test found 78 raised bases out of 114. The final run found all 141 sampled bases supported. The shallowest bottom vertex sampled along 12 logs was 49.5 mm below the tread. The step test also checks 1,221 points along the path. There were no exposed rock intrusions above the 85 mm threshold. All 97 submerged hits were at least 192 mm below water. The browser traversed all 26 sections standing and crouched, including the swim and return. The [pool clip](../../photo-walk/west-017/pass-3/pool.mp4) records three seconds of animation at the same eye with a narrower lens.

### West Descent 017 · passes 4–6

The [panorama](../../photo-walk/west-017/index.html) compares the working baseline at pass 3 with pass 6 at the same 10:15 eye. See the [iteration record](../../photo-walk/west-017/REVIEW.md) for reproduction steps, the [scattering control](../../photo-walk/west-017/scattering.html) for six matched off/on pairs and the [pool clip](../../photo-walk/west-017/pass-6/pool.mp4) for moving reflections.

Pass 4 added rolled leaf margins, raised midribs, tissue variation, packed earth along the timber edges and warmer daylight in the pool. Independent reviews found bare stems and pinched logs. Pass 5 restored missing leaves, reduced the timber bow, varied the soil relief and widened the ripple highlights. Two prominent stalks still looked cut off despite having two blades attached to each. Pass 6 tapered the west stems, added new growth and darkened damp soil. The 302 sampled tips meet leaves, though two shoots appear to intersect broad leaves from below. Repeated bark ridges, narrow roots, sparse gravel and fine glints under the trees remain visible.

Two regional reviewers and one photographic reviewer checked all ten directions, 36 approach faces and independent perspectives before work and after each pass. The final controller tests completed all 26 sections at both heights. All 140 sampled shrub bases and 636 log bearings were supported. The tree test distinguishes the new seven-ring shrubs from secondary branches. All 3,677 secondary branch starts match primary sockets and 1,268 nearby forks meet trunks. The recorded pool rectangle reached a median display luma of 69.1, matching the reference there. Scattering returned to the original pixels after toggling twice at each of the six eyes.

[Production QA](../../photo-walk/west-017/pass-6/qa.log) passed on the final build in Chrome with Metal, including the terrace stone reset. Pass 5 had failed that exact comparison on 76 pixels with a maximum channel difference of two. The assertion was unchanged. All four portable angle comparisons and the six scattering pairs passed offline at desktop and mobile widths. Safari remains unverified.

### West Descent 017 · passes 7–9

[Panorama and controls](../../photo-walk/west-017/index.html) · [Angles and close-ups](../../photo-walk/west-017/pass-6-to-pass-9-angles.html) · [Moving pool comparison](../../photo-walk/west-017/pass-9/pool-pair.mp4) · [Review and reproduction](../../photo-walk/west-017/REVIEW.md)

The pass 6 baseline matched the local scene patch and blade source. Independent regional and photographic reviewers inspected the baseline and each revision across ten directions, 36 approach faces, their own live perspectives and motion samples. Two inferred close-up studies guide the visible shoot forks, ledges, roots and timbers.

Pass 7 separated the blades from nearby stems at their sockets, extended vines down the bank, varied timber wear and filtered the reflected footprint. Reviewers rejected a raised lip across the tree bases. Pass 8 tucked the top rings into the measured trunk envelope, improved contact at the timber edges, wrapped growth around the outcrop and included fern cards in the stem check. The new water bands and regular pebble rows were rejected. Pass 9 uses two crossing ripple fields and scattered gravel seated inside the sediment triangles. The reviewers preferred the resulting reflections and confirmed that the improved roots and supported shoots held up from the reverse angles.

Of 83 tested low stem axes, 36 intersected broad leaves before the work. None intersects a broad leaf or fern in the final static check. The 302 sampled tips meet leaves, the 140 sampled shrub bases are supported and all 636 timber bearings are buried by at least 55 mm. Neither controller height hit an obstruction along the 26-section route. The near wood grain still stretches, small root tips and bark transitions remain visible, and some eastern reflections retain a common direction. The darker flank facing the water is sparser than the target. The nearest leaves still have less varied curvature than the detail study.

Production QA passed for [pass 7](../../photo-walk/west-017/pass-7/qa.log), [pass 8](../../photo-walk/west-017/pass-8/qa.log) and [pass 9](../../photo-walk/west-017/pass-9/qa.log) in Chrome with Metal. The portable 43-view baseline comparison passed at 1280 and 360 px, and the linked panorama at 1550 and 390 px. Safari was not tested. No public camera or route changes were made.

### West Descent 017 · pass 10

[Panorama](../../photo-walk/west-017/index.html) · [Pass 9 versus 10](../../photo-walk/west-017/pass-9-to-pass-10-angles.html) · [Film response](../../photo-walk/west-017/film.html) · [Evidence and repeat procedure](../../photo-walk/west-017/REVIEW.md)

The lower flight now combines two scales of soil scan, fragments sampled on the path triangles and bark mapped to the proportions of the logs. The center patch in the downward projection measured 64.0 mean display luma, previously 89.6, against the reference's 66.3. Changed blade curves, lower trunk clearance, root taper and growth on the pool-facing strip. West film color applies after mist with a daylight and position fade, and can be switched off under Graphics. The original walking geometry and camera poses remain in place.

Three independent reviewers covered the ten directions, both approaches and displaced cameras before and after. They confirmed better ground and bank coverage and a clear southern bole. Close views still show a root curl, regular vine spacing, some angular leaf folds, flat litter and a crossbar silhouette above the upper flight. The extra fictional detail study cannot establish buried contacts.

All 1,221 geometry samples cleared. Both standing and crouched walks completed 26 sections. The initial crouched test advanced during the stance transition at the bridge. The browser test now waits for the full 1.15 m eye drop before measuring movement. The collision thresholds are unchanged.

[Production QA](../../photo-walk/west-017/pass-10/qa.log) passed with installed Chrome and Metal. The portable 44-view comparison and 10 film pairs passed offline checks at desktop and mobile widths. The linked panorama passed at 1,550 and 390 px. Safari was not tested.

## Station Trail 002 · Forest stairway

[Panorama](../../photo-walk/station-002/index.html) · [Starting scene to pass 2](../../photo-walk/station-002/pass-0-to-pass-2-angles.html) · [Review and repeat procedure](../../photo-walk/station-002/REVIEW.md)

The next marked spot is the existing eastern climb toward the field station. The 10:15 baseline includes the West Descent 017 work. Three reviewers independently checked the original and both iterations from every direction, including the uphill and return approaches.

Pass 1 added wider bark-covered timber, raised banks, soil detail and dispersed light. It cleared the canopy obstruction but opened the crouch passage too far. Pass 2 restored the original wood and preserved the clear view through the leaves. It varied burial, reduced root striping and extended darker leaf mould and litter into the clearing. The uphill view measured 59 mean display luma against the target's 56. The bridge return measured 106 against 106.

Run `node jungle/rebuild/checkStationTrail.mjs` for the timber and sightline probes. The 20 logs had at least 43 mm bearing depth across 1,060 sampled cross sections. The two-way walk in `photo-walk/station-002/walk.mjs` verified the low clearance warning and return to standing. The crouch limb still has visually parallel neighbors, and some log ends, lichen and rosettes need further work. The next review should include a reverse view beneath the arch.

Production QA passed for [pass 1](../../photo-walk/station-002/pass-1/qa.log) and [pass 2](../../photo-walk/station-002/pass-2/qa.log) in Chrome with Metal. Safari remains untested.

### Station Trail 002 · Passes 3–5

[Matched comparison](../../photo-walk/station-002/index.html) · [Review and repeat procedure](../../photo-walk/station-002/REVIEW.md)

Pass 3 replaced the stack of crossing branches with a single fork, eased timber rims and introduced four ages of folded strap leaves. The controller could stand at the bend. Pass 4 restored the low crossing by growing the surviving elbow over the walking line and deepened timber contact. Pass 5 blended the buttress beneath the rosette and preserved the canopy sequence at pruned sockets. The six West 017 control faces returned to 0.993–0.996 luma SSIM against the starting revision.

The final walk passed both ways with the low-clearance prompt at x 16.98. All 1,060 rings on 20 risers were seated by at least 52 mm. The new swept eye test checks a stand request at x 17. Three reviewers rechecked every pass including the reverse walk where available. Prioritize less regular timber undersides, curled verge litter and a more varied basal skirt on the rosettes. The viewer uses pass 2 as its before image. Safari remains untested.

Production QA passed on passes 3 and 4. The pass 5 [run](../../photo-walk/station-002/pass-5/qa.log) stopped at the stone reset assertion. The [same-build rerun](../../photo-walk/station-002/pass-5/recheck.log) passed actions including stone reset, bridge, wind, orbit, graphics and final validation. The transient mismatch remains unexplained. Offline comparison and linked panorama checks passed on desktop and mobile after restoring intermediate face files.

### West Descent 007 · Pool bend

[Interactive comparison](../../photo-walk/west-007/index.html) · [Reference, reviews and repeat steps](../../photo-walk/west-007/REVIEW.md)

This existing fictional switchback is 20.44 m into the west route. Capture the noon eye at (−25.907, 11.342, −5.941) with adjacent survey stops 006 and 008. Keep the 17:15 reverse and the distant 017 control. No camera, controller or route changes were made for this work.

Pass 1 added mottled daylight and granular loam, seated leaf clusters and planted the shoulders. Pass 2 improved riser readability, caught debris and added hanging growth but produced conspicuous swollen root collars. Pass 3 replaced those collars with terrain-following ridges and added upper ledge clusters. The left, right and photographic reviewers checked the baseline and every pass from all directions and independent live positions. All three confirmed the collar regression was resolved. The [pass 3 to 6 comparison](../../photo-walk/west-007/pass-3-to-pass-6-angles.html) covers three more rounds. Pass 4 grew new leaders and planted the exposed upper face. Pass 5 slimmed the forks and added dappled sun along the flight. Pass 6 replaced regular grooves with broken grain and reduced the size and saturation of trapped leaves. Three reviewers rechecked each pass from all directions and additional live positions. NW mean display luma fell from 82 to the reference value of 69.

[Passes 7 and 8](../../photo-walk/west-007/pass-6-to-pass-8-angles.html) reduced scattering over the middle stairs and reshaped the western roots and sapling. Three independent reviewers checked all directions and additional live views after each pass. Pass 7 buried too much of the root. Pass 8 exposed two tapering ridges above the bank while retaining ground contact. Close views still show a change of bark texture and overlapping twig tips. Use the matched noon photographs for light comparisons. The walk frames verify continuity only.

Run `node jungle/rebuild/checkSwitchback.mjs` to repeat 144 eye sweeps and the 901 bearing samples across 17 timbers. Minimum burial was 12.96 mm. Each pass preserved the 23-frame controller route in both directions. The three-panel panorama and the 32-view original and 36-view last-change comparisons passed desktop and mobile checks. Chrome used Metal. Safari remains untested.

Production QA passed for passes 2 through 8. See the [final log](../../photo-walk/west-007/pass-8/qa.log).

### West Descent 007 · Difference reviews and sapling

[Three rounds](../../photo-walk/west-007/pass-8-to-pass-11-angles.html) changed the east entrance from low shelves into separate mossy domes, staggered the northern foliage and seated the downhill root before the timber. Pass 9 reached only one stone. Pass 10 resolved the second and exposed a gray face. Pass 11 covered the face but left a seam at the sapling elbow. [Passes 12 and 13](../../photo-walk/west-007/pass-11-to-pass-13-angles.html) replace the two pieces with a continuous bark sweep. See the [complete comparison](../../photo-walk/west-007/index.html) and [round record](../../photo-walk/west-007/REVIEW.md).

Three reviewers checked all angles and independent live views after each pass. All three saw continuous bark and a taper extending past the neighboring trunk in pass 13. The terminal leaves still blend into the canopy, and the distant risers need more contrast. The references do not show the reverse twig spacing. No visible route regression was reported.

All five passes cleared the 144 eye sweeps and 901 timber samples. The nearest sampled stone vertices stayed at least 35 cm from the centerline in the final model. Full Chrome QA passed on [pass 11](../../photo-walk/west-007/pass-11/qa.log) and [pass 12](../../photo-walk/west-007/pass-12/qa.log). The final tip refit passed the [production build](../../photo-walk/west-007/pass-13/build.log), local geometry tests, matched captures and both walking directions. Full QA was not repeated for that final fit. Chrome used Metal. Safari remains untested.

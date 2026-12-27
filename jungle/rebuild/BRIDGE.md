# Bridge midpoint, survey step 003

[Linked panorama](../../photo-walk/003/index.html) · [Review and evidence](../../photo-walk/003/REVIEW.md) · [Pass plans](../../photo-walk/003/plan.md) · [Reference provenance](../../photo-walk/360/references/paths/bridge/003-forward-0830/REFERENCE.md)

This is the existing fictional Jungle crossing. Step 003 is a survey sample at (0, 6.30, 0), 8.03 m along the crossing. It is independent of the public camera numbers. Keep the western stairs, eastern landing, cave mouth and southwest path. The generated panorama changes the shoreline and masks some of the path. Use the existing geometry for navigation.

## Implemented revisions

1. Introduced canopy-filtered light over the gorge, adjusted sky and reflection response, refined the hemp, damp boards and hardware, and added suspended leaf litter. Increased the upper cascade spread and planted the far bank. Landings and reflected trunks became easier to read. The first rope treatment left dark streaks and a triangular patch of bank remained bare.
2. Adjusted cord shading and litter placement, planted the exposed crest using surface samples and branched the cascade. The deck and bank improved. The ascent hid the split from the midpoint.
3. Routed the second stream over the eastern saddle and reduced illumination in sheltered areas. The split became visible from 003. Noon and late-day views at 004 exposed a discontinuity across the mossy boulder.
4. Moved the branch forward around the boulder, tapered its unsupported section, confined the divided flow to the broad channel and moved spray to the ledge. Rock clearance increased from 89 to 100 of 103 centerline samples as seen from 003. This test measures visibility against rock meshes only.

5. Fixed trail clearing that removed supporting trunks and whole batches of limbs. Tested individual wood triangles and retained parent links. Broke up the exposed terrace face with anchored limestone and planting. Added palm scars, toned down rope lighting and introduced gravity-driven spray. Review found regular trunk scallops, dim rope and stacked bands of spray.
6. Varied scar edges and relief, restored some indirect light to rope and stair timber and dispersed the spray bands. The water still formed a zigzag at the upper outlet.
7. Matched surface normals at the lip, varied the foam and tapered the rejoining flow. Added local darkening where cord wraps posts. Review confirmed continuous flow and seated forks. The lower turn remains angular from the side.

See the [walk review](../../photo-walk/003/WALK-REVIEW.md), [day and night comparison](../../photo-walk/003/pass-4-to-pass-7.html) and [waterfall motion](../../photo-walk/003/pass-7/walk/falls.mp4).

## Refinements after pass 7

[Review, diagnostic poses and remaining gaps](../../photo-walk/003/REFINEMENT.md) · [Pass 7 and 12 with targets](../../photo-walk/003/pass-7-to-pass-12-angles.html) · [Walk](../../photo-walk/003/pass-7-to-pass-12.html) · [Motion](../../photo-walk/003/pass-12/water-comparison.mp4)

8. Rounded the main watercourse and introduced impact foam, helical strand relief, tread lighting and fitted litter. Tree reflections recovered but exceeded the bank brightness. The lower ledge still cut across the water.
9. Lowered the lip beneath the merge, softened the reflected light and differentiated wood ends from faces. Added detail to curled blades. The moving notch disappeared. A low view showed concentric highlights near the cave.
10. Damped waves inside the cove, varied the spray and added hexagonal hardware and stains. The repeated rings disappeared. Review found three washers visibly above the boards and too much mist at the upper split.
11. Oriented flat washers and heads to their supporting triangles, varied corrosion and flared the palm at rock height. Reduced spray and changed the shared rainy sky intensity multiplier from 1.12 to 1.04. A low view identified a blade intersecting a bolt.
12. Moved overlapping blades along the same timber before seating them again. Rolled the outer stream across the high rock and shaded the north bank. Review passed the blade clearance and retained the lower impact, southern trunk reflections and walk continuity. Pale leaf clusters and a hard right-hand stream edge in close-up remain open.

Shared sky, pool and lighting changes can affect other views. The bridge camera, navigation, collisions and interaction code were left in place. The reference is used only for comparison.


## Refinements after pass 12

[Four rounds of review](../../photo-walk/003/BANK-REVIEW.md) · [Pass 12 and 16 with targets](../../photo-walk/003/pass-12-to-pass-16-angles.html) · [Walk](../../photo-walk/003/pass-12-to-pass-16.html) · [Water](../../photo-walk/003/pass-16/water-comparison.mp4)

13. Replaced exposed bank cards with shaped shoots and used swept branches at the approaches. The sheltered inlet lost its bright halo. Review found oversized olive leaves and a palm intersection.
14. Reduced blade size, shaped the leaf shoulders, checked clearance against Palm 181 and added a water contact attribute. Review cleared the palm and found a gap below the streambed. A new regression test found six invalid distances.
15. Excluded zero-area faces, backed the hole, varied fork scars and added two rock shelves with a broader plume below. The eastern strand developed an unsupported S.
16. Straightened the unsupported fall, spread it over the shoulders and broke it into moving filaments. All three reviews accepted the turn. Close foliage gloss, repeated branch tips and the lower parallel streaks remain open.

## Repeat from the repository root

Keep the original photo walk and master fixed. Use the [survey procedure](PHOTO-WALK.md) if creating a different baseline. For the next pass, first record the objective, views and unresolved evidence in the plan. Run the Vite server on 127.0.0.1 port 5187 or export BASE_URL with the server origin. Use a fresh pass number. Follow the repository Chrome permission rules for all browser commands.

```sh
npm run dev -- --host 127.0.0.1 --port 5187
```

In another terminal run the following after implementing the revision.

```sh
export JUNGLE_METAL=1
node jungle/rebuild/checkBridgeStudy.mjs
node jungle/rebuild/checkTreeContacts.mjs
node jungle/rebuild/bridgeStudy.mjs pass-17
dir=photo-walk/003/pass-17
git diff HEAD -- jungle/rebuild/{cascade,cavePlants,cordage,forest,lighting,pool,skylight,span,weather,riverPath,limbs,timberline,terraceBanks,terraceWater,catalogPlants,crowns}.js jungle/{reflections,volumetricLighting}.js packages/three-assets/bridge.js jungle/rebuild/{waterline,suspension,gorge}.js packages/three-assets/forestGeometry.js > "$dir/scene.patch"
node .agents/skills/compare-scene/scripts/build.mjs "$dir/comparison.json" "$dir/inspect.html"
node .agents/skills/compare-scene/scripts/check.mjs "$dir/inspect.html"
node jungle/rebuild/bridgeWalkStudy.mjs pass-17
# Optional motion capture requires ffmpeg.
node jungle/rebuild/bridgeWalkStudy.mjs pass-17 motion
node jungle/rebuild/bridgeWalkStudy.mjs pass-17 shore
node jungle/rebuild/bridgeMotionCompare.mjs pass-17
node jungle/rebuild/bridgeWalkCompare.mjs pass-12 pass-17
node jungle/rebuild/bridgeWalkCompare.mjs pass-16 pass-17
node jungle/rebuild/bridgeReviewPairs.mjs pass-12 pass-17
node jungle/rebuild/bridgeCompare.mjs pass-1 pass-2 pass-3 pass-4 pass-5 pass-6 pass-7 pass-8 pass-9 pass-10 pass-11 pass-12 pass-13 pass-14 pass-15 pass-16 pass-17
npm run qa
```

Update the patch file list if the scope changes. Patches are cumulative against the starting revision. Never stack them. Preserve the baseline working tree separately. Assign one photorealism reviewer and two independent overlapping area reviewers using the repository protocol. Include all ten directions, adjacent stops and live access. Check the original reviewers’ repeat poses, motion, weather, and travel. Record regressions and missing evidence separately from accepted results.

## East landing, survey step 004

[Interactive panorama](../../photo-walk/004/index.html) · [Waterfall detail](../../photo-walk/004/waterfall.jpg) · [Motion comparison](../../photo-walk/004/pass-3/water-comparison.mp4) · [Review and repeat instructions](../../photo-walk/004/REVIEW.md)

This is the next sample on the same fictional crossing. Its noon eye is (2.675, 6.410, 0), 10.71 m along the survey. Public view 5 is an approach. Use the panorama for the exact comparison. The master is a single generated design reference based on the pre-edit panorama. The walkable shore and its stairs take precedence over generated background details.

1. Pass 0 preserved the current working tree, noon and 17:15 spheres, both neighboring stops in both directions, the pool and interior controls, ten walking views and a four-second clip. Three independent reviewers compared the ten projected directions and added live offsets.
2. Pass 1 introduced staggered shelves, whitewater on the steps, fog carried through the gorge and drifting spray. Higher trees and a weather-linked sky improved the opening but left exposed branch tips. Deck highlights and seams decreased. Reviewers confirmed a persistent turquoise strip and two rigid streams.
3. Pass 2 added overlapping upper foliage, staggered the flow over the two crests and split the sheet on low stone ribs. The canopy regression cleared. Foam broke up and the hardware darkened. Elevated views still showed an abrupt upper pool edge.
4. Pass 3 extended the rough water through a partially submerged stone bar, added impact spray at the lower projections and reduced the height of washers and bolt heads. The turquoise line broke up from 004. The reviewers retained this version. Some pale water remains from above, and the spray footprint and two middle channels could vary more. The opposite shore remains narrower than in the generated pool view. Close foliage and fittings still show repetition.

Each round used the same two overlapping area reviewers and a single full-set photorealism reviewer. Their independent views and limitations are recorded in the review. The final eight bridge orbits had a minimum sampled water clearance of 0.94 m. From 003, 107 of 115 upper fork samples remained clear of rock. The full-height river walk and the bridge out-and-back test passed. The two pool control frames show a change in sky structure with a clear sightline to the bridge. The interior control retained its framing.

Production QA passed for passes 2 and 3 in Chrome on Metal. Both 26-section river walks passed in the final revision. See the [acceptance logs](../../photo-walk/004/REVIEW.md#acceptance). Safari remains unverified.

## East landing 004 · Water and opposite bank

[Before, after and target](../../photo-walk/004/index.html) · [Review, measurements and camera positions](../../photo-walk/004/WATER.md)

Pass 3 matched the starting scene. Two overlapping area reviewers and a full-set photorealism reviewer checked every pass across ten directions, neighboring stops in both directions, walking details, motion and displaced views.

* Pass 4 curved the two channels around rock, varied impact spray and foam, recessed the bank and seated the east posts. A brighter edge and repeated stone silhouettes persisted.
* Pass 5 broke up the shelves and ripple spacing and strengthened reflected trunks. The pool and falls passed at walking distance. Low views exposed a concealed feeder and angular edges in the foam.
* Pass 6 opened the feeder and spread foam around the outlet. Retained for the continuous flow from the bridge and lower bank. A pointed crest and flat sheet ends remain visible near water level. A short reflection rim remains from above. The southwest stair stays open.

## East landing 004 · Outlet and canopy

[360° comparison](../../photo-walk/004/index.html) · [Water-level profiles](../../photo-walk/004/pass-6-to-pass-10-profiles.html) · [Review and repeatable checks](../../photo-walk/004/OUTLETS.md)

Pass 6 matched the starting scene. Two independent area reviewers and a single photorealism reviewer repeated the ten angles, both routes through 003–005, walking views, motion and live offsets for each revision.

* Pass 7 eased the main outlet, shaded stone contacts and varied upper forks. Rejected after three redirects from view 7 touched extended leaves. The lowered side feed was partly hidden by the rock.
* Pass 8 opened the feeder groove, recovered all camera clearances and broke up reflected crowns. The side feed passed. The palm developed repeated angular bends.
* Pass 9 retained low leaf clearances and sampled cubic edges on the exposed green leaflets of palm 181. The canopy passed from four eyes. The left shelf gained a localized impact. Two low angles revealed a short square cutoff.
* Pass 10 feathered the water against the measured stone distance and varied bubbles in world space. The square cutoff cleared at the two original poses. A straight inner boundary and some stretched texture remain at extreme proximity. The far pool is darker than the reference. The walkable stair remains visible.

Passes 8–10 passed production QA in Chrome on Metal. Pass 10 passed the walk and return, both river heights and desktop and mobile comparisons. See [acceptance logs](../../photo-walk/004/OUTLETS.md#acceptance). Safari remains unverified.

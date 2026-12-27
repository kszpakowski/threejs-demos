# Bridge 004 · East landing

This stop is on the existing fictional Jungle bridge, 10.71 m from the beginning of the path. Eye (2.675, 6.410, 0), clear noon and reverse survey at 17:15. [Source](reference/source.jpg) is a 4096 × 2048 projection from the final Bridge 003 revision. [Master](reference/master.png) is one generated design guide based on this projection and the saved [prompt](reference/prompt.txt). All ten reference images share this master and [camera directions](reference/poses.json). Do not use the generated southwest shore to infer a change to the path. The south seam and distorted poles make the master unsuitable for geometry measurements.

## Baseline and pass 1 plan

Two independent area reviewers covered 0–55% and 45–100% of each direction. The third assessed photographic credibility across the full set. All checked both directions at 003–005 and added independent views. The left reviewer checked five positions, the right eight, the specialist five including two grazing views. No confirmed break in the passage or support ropes.

1. Waterfall. Compare N/NE, close cascade and the [existing photographic analogues](../../photo-walk/360/references/paths/bridge/003-forward-0830/REFERENCE.md). Prioritize bevelled, staggered shelves and water spreading on impact. Replace the straight turquoise ledge, translucent gray sheet and paired bright lines with interrupted whitewater, contact foam, airborne spray and localized drifting fog. Preserve visible rock and downstream continuity.
2. S/SW and Up. Raise selected trees behind the clear route. Seek irregular silhouettes, cloud structure and a darker pool with legible trunk reflections. Keep the stair access.
3. East and Down. Preserve the supported 60-board assembly. Reduce broad highlights and through gaps, darken metal and make the first risers legible. Check both landings at walking height. Use East/Down and the [prior hardware and cord review](../003/REFINEMENT.md).
4. Verification. Retain all original directions and settings, plus controls at the pool and interior. Inspect the same 120-frame clip each round. Check 003 from midspan, return and low bank views, geometry, controller routes and weather. Reverse, side and underside captures are diagnostic. No independent reference establishes hidden contact or underground depth.

## Pass 1 results and pass 2 plan

All three reviewers repeated the ten angles, ten walking views and six neighboring spheres, plus live offsets and motion checks. See pass-1/review for independent poses. The pool view and sky gained variation. The taller crown line exposed bare Y forks in S/SW. Live I looking upstream confirmed that the straight strip is the next pool. All three saw bright, persistent strands below a more legible middle shelf. Deck seams improved, but hardware still caught too much sun. All seven geometry checks passed, including 107 of 115 exposed upper fork samples and 0.94 m minimum water clearance.

Use NE, N and the waterfall analogue for the outlet rocks, split crests and breaking jets. Compare left 3 and right I with the clip to distinguish static stone boundaries from moving water. Use S/SW and Up for crown coverage, East and Down with the fastener photographs for deck contrast and joint spacing. Keep the existing route and upstream pool. Check all previous poses again.

## Pass 2 results and pass 3 plan

All three reviewers found the exposed crowns resolved and saw more variable foam edges, smaller streams and more exposed stone. The middle channels still run nearly parallel. The former upper line is visible between the two head rocks, especially in elevated view I. The right reviewer compared all 119 frame transitions. The left reviewer checked half-second intervals. The specialist checked eight samples and confirmed residual raised fasteners at grazing angles. The darker boards, narrower seams and more subdued hardware helped. The opposite shore still projects farther into the pool than in the concept. The seven geometry checks passed with 107/115 upper samples exposed after adjusting the second set of rocks. Live right views J/K checked crown tips from both sides.

For pass 3, use N/NE, left 3, right I, the walking cascade and the waterfall analogue to extend the riffles upstream. Disrupt the flat reflection between the pools with rough crests and a submerged stone bar clear of the walking line. Add spray at the two low projections. Use East, Down and the hardware photographs to trim the protruding head profile while retaining the washer seat.

## Repeat the comparison

Use the repository root, an isolated installed Chrome and the Vite preview on port 5187. Capture at a new pass number. The sphere manifest rejects reuse. Keep the scene fixed until all captures and live reviews finish. Use the same ten projected references for this eye only.

```sh
export BRIDGE_STEP=004 JUNGLE_METAL=1 BASE_URL=http://127.0.0.1:5187
p=pass-3
dir=photo-walk/004/$p
mkdir -p "$dir"
git diff HEAD > "$dir/scene.patch"
node jungle/rebuild/bridgeStudy.mjs "$p"
node jungle/rebuild/bridgeWalkStudy.mjs "$p"
node jungle/rebuild/bridgeWalkStudy.mjs "$p" motion
node jungle/rebuild/bridgeMotionCompare.mjs "$p"
node jungle/rebuild/landingReview.mjs "$p"
node jungle/rebuild/bridgeCompare.mjs pass-0 pass-1 pass-2 "$p"
```

For another iteration, change the pass number and include all intervening labels on the final line. The motion comparison places the baseline on the left. The linked panorama uses six square faces. Diagonals and poles in the angle comparison are rectilinear projections. The 17:15 reverse survey, neighboring stops, walking details and independent poses are diagnostics. Only the matching noon views have a generated reference. Test BridgeStudy, TreeContacts, Joinery, Suspension, BridgeCamera, Planting and Waterline with the check scripts under jungle/rebuild. Repeat the two browser walks and npm run qa. Patches contain cumulative tracked edits only. Keep the untracked study scripts and captures with the working tree.

For a new stop, select the next manifest ID and its neighbors in the study scripts. Update the comparison root and the walk eye and axes from the survey. Make a new master from that eye's source.jpg, check the seam and poles, then derive the ten reference projections with photoProjection.mjs. Use two fresh area reviewers with overlapping crops and one full-set photorealism reviewer. Preserve baseline evidence and give the original reviewers the complete set on every recheck.

## Pass 3 results

Retained the third revision. All reviewers checked the ten projections, 003–005 at both times, walking views, motion and independent live offsets. Left and right coverage overlaps from 45% to 55%. Each pass includes selected independent frames in its review folder.

- Waterfall. The continuous turquoise strip has disappeared at the 004 eye. Stones now divide the upper rim. In elevated B and 005, a pale flat area remains behind them. Lower spray spreads around the two stone projections. The right reviewer saw no abrupt changes across 119 transitions. The specialist found the spray envelope similar across eight samples. The left reviewer saw the two middle strands still following comparatively straight paths.
- Deck. Lower bolt heads read as dark weathered steel from walking height. The thin washer edge remains visible at grazing incidence. The narrow board and uneven seams, weak contact shadows beneath curled leaves, and regular rope bands remain visible.
- South. The extra crown layers conceal the blunt ends exposed in pass 1. Some straight joints and angular fern tips remain. Water is still paler and the fern bank larger than in the generated image. Retain the navigable side stairs. Prioritize deeper vertical reflections before altering the bank shape.
- Technical checks. The final geometry suite passed four flow clocks, 9,538 spray paths, 217 leaf contacts and both sets of 120 fasteners. The bridge camera test covered eight orbits with 0.94 m minimum water clearance. The upper fork remains exposed at 107 of 115 samples from 003. Run `node photo-walk/004/check.mjs 3` to validate the four camera manifests and clip formats and refresh the [inventory](inventory.json). It recorded 192 full-resolution faces and all four patch hashes matched.

### Independent poses

Noon, vertical FOV in degrees. Positions and targets are in scene metres. Live diagnostics use independent animation phases. They have no matching generated target.

| Left, 65° | Eye | Target |
| --- | --- | --- |
| 0 | 1.25, 6.35, −0.52 | 5, 5.75, −0.75 |
| 1 | 4, 6.58, 0.48 | 0, 5.55, 0.5 |
| 2 | 3.1, 5.15, −1.7 | 2.5, 4.85, 0 |
| 3 | 2.68, 6.62, 0.45 | 2.68, 4.3, −4 |
| 4 | 5.9, 6.8, −0.4 | 9, 6.3, 0 |

| Right, 78° | Eye | Target |
| --- | --- | --- |
| A | 3.9, 6.6, 0.6 | 7, 5.3, 0 |
| B | 1.3, 6.65, −0.45 | 3, 4.7, −3 |
| C | 4, 5.5, 2.1 | 5, 5, 0 |
| D | 5.7, 7, 0.55 | 1, 5, 0 |
| E | 2.3, 7, −0.3 | 2.5, 5, 4 |
| F | 3, 3.8, 1.9 | 3.3, 4.7, 0 |
| G | 1, 5.6, −0.6 | −0.3, 4, −1.7 |
| H | 2.9, 5.4, −1.55 | 0.1, 3.7, −1.3 |
| I from pass 1 | 4.7, 7, −0.5 | 3.8, 5.6, −5 |
| J from pass 2 | 3.9, 6.6, 0.6 | 2, 11, 9 |
| K from pass 2 | 1.3, 6.6, −0.4 | 2, 12, 9 |
| L from pass 3 | 4.1, 6.6, 0.6 | 1.3, 4, 6.2 |

The specialist used A (1.50, 6.10, −0.54), B (3.92, 7.15, 0.59) and C (2.78, 5.94, 0.17) at 98° facing the cardinal axes and (0.01, ±1, 0). D (2.20, 5.25, 0.42) and E (4.70, 5.64, −0.39) used 54° with direction vectors (1, −0.38, 0.1), (−0.25, −0.68, −1) and (−1, −0.4, −0.17). An upstream reverse view, an underside view and a water-level cross section would resolve contacts hidden from the single concept eye.

## Acceptance

Production QA passed for [pass 2](pass-2/qa.log) and [pass 3](pass-3/qa.log) in installed Chrome on Metal. Vite reported large chunks. The final [bridge walk](pass-3/walk-browser.log) and both 26-section river routes passed at [standing](pass-3/river.log) and [crouching](pass-3/river-low.log) heights. The [route frames](pass-3/routes/) include the upstream and return views at sections 10 and 19. The [offline checks](pass-3/viewer.log) covered the linked viewer and the angle and walk comparisons at desktop and mobile widths. Safari was not tested.

## Water and opposite bank

See [passes 4–6](WATER.md) for updated comparisons, the additional shore capture and acceptance checks.

## Outlet and canopy

See [passes 7–10](OUTLETS.md) for updated comparisons, near-water motion, diagnostic poses and acceptance checks.

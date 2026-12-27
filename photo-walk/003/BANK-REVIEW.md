# Bridge 003 · passes 13–16

[Linked panorama](index.html) · [Angles and diagnostic pairs](pass-12-to-pass-16-angles.html) · [Walking views](pass-12-to-pass-16.html) · [Motion](pass-16/water-comparison.mp4) · [Reference sheet](pass-12-to-pass-16-reference.jpg) · [Close-ups](pass-12-to-pass-16-details.jpg)

In the motion comparison the left column is pass 12, the right pass 16. The top row is the cascade, the bottom the sheltered inlet. Each clip contains 120 frames at 30 fps. The generated reference in the panorama is the original single-eye target. Diagnostic positions have no corresponding generated view. The [plan](plan.md) links the additional botanical and branch photographs. No reference pixels were applied to the scene.

## What changed

| Round | Finding and acceptance criterion | Verification |
| --- | --- | --- |
| [12](pass-12/review/) | Broad smooth fall, pale cards over the north bank, abrupt forks, a moving white band under the west overhang. Resolve these without closing the path, arch or stream. | At F, disabling mirror blending retained the band. Removing specular contributions removed it. A spotlight-like response to the water normal was the main problem. |
| [13](pass-13/review/) | Replace exposed repeated sprays with curved blades on stems, sweep nearby limbs and screen the specular response under the bank. | F and the shore clip lost the bright rim. W gained tapered junctions. All three reviews flagged oversized olive leaves. Opposing views showed a leaf crossing Palm 181. |
| [14](pass-14/review/) | Restore smaller blade proportions, protect the trunk and soften sheet contact using the distance to solid triangles. | Four palm close-ups cleared. Leaf coverage retained the cave passage. The new distance test found six nonfinite values near the side stream. A low view showed a turquoise triangle through the streambed. |
| [15](pass-15/review/) | Skip degenerate stone faces, back the bed seam with embedded stone, thin the repeated prongs and broaden the lower impact. | All distances passed. J/K and L confirmed the backing. The lower plume improved. All reviewers found a new S-shaped stream above it. At rows 60, 62 and 64 the closest rock was 76, 76 and 88 mm away. |
| [16](pass-16/review/) | Straighten the unsupported turn, vary the wetted width and tie breakup to actual rock contacts. Keep exposed stone and the lower plume. | All three reviewers accepted the turn. Gaps at the same rows measured 1, 3 and 32 mm. The three ray checks hit the lower backing. Extra views confirmed both shoulders connect to rock. No flash or abrupt cut in either clip. |

## Independent review

Three read-only reviewers returned for each revision. Two covered overlapping regions from 0–55% and 45–100% of each view, one reviewed photographic credibility across the full set. All checked N, NE, E, SE, S, SW, W, NW, up and down, neighboring 002/004 in each direction, 15 day/night walk stills, and both motion clips. The original renders and the new [camera manifests](pass-16/match.log) agree on the cameras, rendering settings and time. Each revision holds 48 original 2880 × 2880 cube faces at JPEG quality 0.98 including 003 in reverse and the pool and interior controls.

### Evidence

- [Left region](pass-16/review/left/) includes four palm close-ups and waterfall obliques. Compare [pass 13](pass-13/review/left/leaf1.jpg) to [16](pass-16/review/left/leaf1.jpg). The final upper-lip views [diag4](pass-16/review/left/diag4.jpg) and [diag5](pass-16/review/left/diag5.jpg) use 38° vertical FOV at 08:30 from (4.4,4.4,−1.6) and (3.55,5.75,−1.9).
- [Right region](pass-16/review/right/) includes the low seam test [J before](pass-14/review/right/j.jpg) and [J after](pass-16/review/right/j.jpg) from (4,3.8,−1.7) toward (2,1.8,−3.3). N/O/P target (6.5,4.3,−6.8) from (7.9,4.7,−5.7), (5.3,4.75,−5.65) and (6.5,4.8,−5.2). All use 65° at 08:30.
- [Full review](pass-16/review/full/) includes 110 live views at 67° and 08:30. Compare [15 If](pass-15/review/full/If.jpg) to [16 If](pass-16/review/full/If.jpg) from (3.8,4.2,−4.8) toward (6,2,−9). [Hl](pass-16/review/full/Hl.jpg) shows the shrub, [Gb](pass-16/review/full/Gb.jpg) the west forks, [Csh](pass-16/review/full/Csh.jpg) the overhang and [Jf](pass-16/review/full/Jf.jpg) the rock from an extreme side angle.

## Remaining gaps, in priority order

1. At close range the lower streaks still run parallel and the upper sheet looks smooth. The near shoulder obscures upstream steps from midspan. A lateral real cascade clip would help judge breakup. The right-bank moss stretches across facets at Jf.
2. Some close blades are angular with weak wet glints. Compare from both sides under raking light before adjusting ribbing. Lower bank coverage still falls short of N/NW.
3. Upright branch tips still recur. Shade and foliage hide parts of the branch collars. A reverse, side-lit view is needed to judge individual junctions. No clear detached geometry was found.
4. The open pool reflects a wider area of sky than the reference. The south shelf and descending route occupy real space absent from the generated target. This pass retains the route. The inlet glare issue is resolved.
5. The repeated hemp tails and dark plank edges remain visible at close range. The master cannot establish hidden underside connections or the depth of the arch.

## Verification and limits

[Geometry](pass-16/geometry.log) and [seam test](pass-16/seam.log) cover all 115 upper flow samples, 9,576 ballistic paths, four advancing water clocks, 3,579 secondary branch sockets, 1,268 nearby instanced primary roots, both clearance decisions for curved forks, 217 grounded litter blades and eight bridge camera routes. The nearest tested north-bank blade vertex is 340 mm from the palm axis. This is a sampled axis distance, not the distance from the bark. The minimum route clearance above water was 0.94 m. [River walk](pass-16/river.log) and [walk controls](pass-16/walk-browser.log) completed in both directions. [Route images](pass-16/routes/) include the station. The earlier live runs lost their test hooks during source reloads. The final run completed with stable sources.

The production run started during pass 15 and built after the pass 16 cascade changes. The compiled main bundle contains the final eastern feed shader. The earlier [production log](pass-15/qa.log) stops at the terrace stone reset comparison. The decoded images differed by up to two channel levels across 36 pixels. The same assertion passed unchanged on the [browser rerun](pass-16/production.log). The expanded location checks were run separately on the final sources. Validation used Chrome with Metal on an Apple M1 Pro. Safari, mobile GPU performance and live frame rates were not verified.

At the [fixed F crop](pass-16/inlet.txt), the 99th percentile of encoded luma fell from 129.6 to 65.7 on a 0–255 scale. Median luma also fell from 44.7 to 34.3. The patch includes rock and water. This measures the local brightness change only.

The [angle comparison](pass-16/angles.log) passed 30 views and the [walk comparison](pass-16/walk-viewer.log) passed 15 views offline at desktop and mobile widths. The [panorama check](pass-16/360-viewer.log) tested linked headings and controls. The default comparison uses passes 12 and 16. The palm clearance, seam and turn diagnostics start at passes 13, 14 and 15 respectively, as indicated in the viewer.

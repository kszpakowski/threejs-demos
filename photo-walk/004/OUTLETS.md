# Bridge 004 · Outlet and canopy

[360° comparison](index.html) · [Low and elevated angles](pass-6-to-pass-10-profiles.html) · [Ten directions](pass-6-to-pass-10-angles.html) · [Walk](pass-6-to-pass-10.html) · [Previous iteration](pass-9-to-pass-10.html)

Watch the [eight low perspectives](pass-10/profiles/outlet.mp4) for 1.5 seconds each. They switch between the side bank, west, branch base, split, lateral, shoulder, upstream and cross-bank views. These are diagnostic cuts. The [falls](pass-10/water-comparison.mp4) and [bank](pass-10/pool-comparison.mp4) clips compare pass 6 on the left with pass 10 on the right, each at 30 fps for four seconds.

## Scope and evidence

The starting tracked changes matched the pass 6 manifest. This is the existing fictional east landing. The ten noon targets are projections of [one AI guide](reference/master.png). N and NE show stepped water against wet stone. Up guides the palm silhouette. S and SW guide vertical reflections. The [source study](../360/references/paths/bridge/003-forward-0830/REFERENCE.md) supplies natural analogues. No independent reference establishes the lip profile, reverse bank or submerged return. Off-axis shapes are inferred. Camera controls, travel, the stair and the shared catalog remain unchanged.

Two fresh reviewers covered 0–55% and 45–100% of each direction, with the left reviewer responsible for the overlap. A single specialist reviewed photographic credibility throughout. Each repeated the review on every integrated pass. Coverage included both poles, 003–005 in both directions, 36 approach faces, walk frames, sampled clips and independently chosen live offsets. The profiles separate full flow, bare bed with spray, and the main sheet alone. Pass 6 and 7 diagnostic frames have unfrozen animation phases. The noon panorama and walk comparisons use the matched study settings.

## Review and decisions

* [Baseline](pass-6/review-outlets/). Hiding the sheets removed the angular bands. Isolating the main flow removed the pointed crest. The specialist found rigid leaflets and upside-down foliage that stayed too sharp during motion.
* [Pass 7](pass-7/PLAN.md) · [Evidence](pass-7/review-outlets/). Ordered the downstream rows, broke up the impact, reduced reflection offset near rocks and varied the distant forks. **Rejected for navigation.** Three redirects out of view 7 touched extended leaves. Both regional reviewers reproduced the collisions. All three saw white tips emerging through the side boulder. The specialist saw finer ripples and some improvement in leaflets.
* [Pass 8](pass-8/PLAN.md) · [Evidence](pass-8/review-outlets/). Cut a trough for the side feed through the overlapping bed and kept low blades within their clearance envelope. Both regional reviewers verified the restored routes. All three confirmed a connected stream. Moving highlights improved. The specialist rejected the sharp elbows introduced by bending the coarse palm mesh.
* [Pass 9](pass-9/PLAN.md) · [Evidence](pass-9/review-outlets/). Resampled the exposed green leaflets along cubic edges. The specialist passed the smoother silhouette from all four eyes. The left stream follows the shelf through a localized splash. A [close upstream angle](pass-9/review-outlets/northlow.jpg) exposed a short square corner where the film crosses the boulder.
* [Pass 10](pass-10/PLAN.md) · [Evidence](pass-10/review-outlets/). Attenuated the film over the measured rock contact and varied bubble coverage in world space. Added [upstream](pass-10/profiles/upstream-full.jpg) and [cross-bank](pass-10/profiles/crossbank-full.jpg) cameras to the motion study. Retained the geometry from pass 9.

## Repeat the checks

Use the [original survey procedure](REVIEW.md) with a fresh pass number and include the [additional pool clip](WATER.md). Run the following before building the comparisons. Supply every pass label to bridgeCompare. Labels from 7 onward compare to pass 6. Preserve the still images, clips, scene patch and study scripts together. The patches cover tracked edits only.

```sh
export BRIDGE_STEP=004 BASE_URL=http://127.0.0.1:5187 JUNGLE_METAL=1
node jungle/rebuild/bridgeOutletStudy.mjs "$p"
node photo-walk/004/checkCrown.mjs
node photo-walk/004/checkOutlets.mjs
node photo-walk/004/check.mjs "${p#pass-}"
node photo-walk/004/motionCheck.mjs "${p#pass-}"
```

The [outlet script](../../jungle/rebuild/bridgeOutletStudy.mjs) records positions, targets and fields of view. The specialist used four noon eyes at 93° vertical FOV. Eye 0 is (2.675, 6.41, 0), 1 is (0.65, 6.95, −0.43), 2 is (5.08, 6.16, 0.52) and 3 is (3.2, 5.98, −0.6). Add the direction to the eye for the target. Directions are e (1, −0.15, 0), n (0.32, −0.47, −1), s (−0.22, −0.45, 1), w (−1, −0.1, 0), u (0.02, 1, 0) and d (0.02, −1, 0). File names combine eye and direction.

## Measurements

* [Channel check](pass-10/outlet-geometry.log). The central lanes advance at every sampled row across 28 rows of the main outlet and 39 of the feeder. The feeder surface is at least 82 mm above the bed at those center samples. This measures the top of the water above the stone at rest. It cannot certify every animated pixel.
* [Palm check](pass-10/crown.log). Only the high green leaflets of palm 181 use the new edges. They add 13,284 triangles. All 2,746 vertices at zero longitudinal UV on the green and dry fronds retain their positions. The check rejects non-finite attributes and degenerate faces.
* [Geometry](pass-10/geometry.log). The eight bridge orbits and redirects retain at least 0.94 m of water clearance. Both eastern posts remain seated. The study also tests four flow clocks, stone contact, spray, hardware and leaf attachment.
* [Motion](motion-check.json). In the fixed south crop, the share above the brightness threshold grew from 1.31% to 1.49% across passes 6 and 10. Mean brightness changed from 65.3 to 65.6. In the middle drop the bright share fell from 16.91% to 11.72%, leaving more dark stone between impacts. These are image diagnostics, not quality scores.
* [Inventory](inventory.json). Eleven passes contain 528 faces at 2880 × 2880, JPEG quality 0.98. All patch hashes and matched settings verified. A shader name collision interrupted initial capture attempts in passes 7 and 8. The incomplete sessions were excluded and both surveys were recaptured after compilation succeeded.

## Final assessment

The [left reviewer](pass-10/review-outlets/L.jpg) found the square corner resolved at both matched poses. Compare [pass 9](pass-9/review-outlets/northlow.jpg) with [pass 10](pass-10/review-outlets/northlow.jpg). The [right reviewer](pass-10/review-outlets/R.jpg) still saw stretched parallel streaks and a diagonal overlap very close to the left branch. Both independently verified the camera clearances. Their 27 and 17 live positions include diagnostic views below walking height. Each excluded one occluded pose. Neither found an interruption from the route.

The specialist passed the [overhead palm](pass-10/review-outlets/0u.jpg) and the [secondary feed](pass-10/profiles/base-full.jpg). The conspicuous triangular ends at the pool are gone. The right branch retains a straight inner edge at very close range. The [south pool](pass-10/review-outlets/1s.jpg) has more broken reflections and a darker contact with the bank, with fewer bright glints than the guide. The opening above the landing is wider. The [east landing](pass-10/review-outlets/2e.jpg) still has a dotted dark line and green hairline at the final board. A small leaf tip pierces the north ledge. Neither issue was part of this water and canopy pass.

For another iteration, start with the lateral, upstream and cross-bank positions. Inspect the inner edges over a full cycle and obtain a side-on view of the shelf, a reverse shore view and a grazing landing view before changing hidden contacts.

## Acceptance

[Pass 7](pass-7/qa.log) failed clearance. [Pass 8](pass-8/qa.log), [pass 9](pass-9/qa.log) and [pass 10](pass-10/qa.log) passed production QA in installed Chrome on Metal. Vite reported large chunks. The final [bridge crossing and return](pass-10/walk-browser.log), [standing river route](pass-10/river.log), [crouched route](pass-10/river-low.log) and [offline comparisons](pass-10/viewer.log) passed. Safari was not tested.

![Main outlet and side feed before and after](outlet-comparison.jpg)

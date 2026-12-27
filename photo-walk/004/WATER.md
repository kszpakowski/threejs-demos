# Bridge 004 water and opposite bank

[Interactive panorama](index.html) · [Ten directions](pass-3-to-pass-6-angles.html) · [Walking views](pass-3-to-pass-6.html) · [Cascade motion](pass-6/water-comparison.mp4) · [Pool motion](pass-6/pool-comparison.mp4)

The left side of each clip is pass 3, the working scene at the start of this round. Its tracked patch matched the capture manifest. Pass 6 is on the right. The [master](reference/master.png) is an AI design guide for one fictional viewpoint. NE and N guide the stone ledges and foam. S, SE and SW guide the bank and reflected canopy. The walking stair remains part of the world. The master cannot establish hidden contacts or the upper channel. Those are inferred from the existing gorge and the [cascade analogue](../360/references/paths/bridge/003-forward-0830/REFERENCE.md).

![Falls before, after and target](pass-6/waterfall.jpg)

![Bank before, after and target](pass-6/bank.jpg)

## Review coverage

Two independent area reviewers received overlapping portions of all ten directions, left 0–55% and right 45–100%, including the full frames. One photorealism reviewer assessed the full scene. The same three reviewed the baseline and each revision. Rechecks included the poles, both traversals of 003–005, ten walk views, motion samples and individually chosen live poses. Only the noon 004 images match the design eye. The [inventory](inventory.json) covers 48 square faces at 2880 pixels per side per pass, including the control views.

## Decisions

* [Pass 4 plan](pass-4/PLAN.md) and [evidence](pass-4/review-water/). The two streams now bend around separate stone projections before merging. Staggered spray bursts, drifting mist and foam vary with the impact. Recessing the central shore and moving planting with it opened up the pool. Both area reviewers confirmed the exposed post ends now enter the ledges. The specialist found less outlining against the darker pool. Regular highlights from above and repeated ledges remained.
* [Pass 5 plan](pass-5/PLAN.md) and [evidence](pass-5/review-water/). Varied the shelf profiles, reduced the conspicuous reflected leaf near the stair and broke up the short waves. Reviewers confirmed clearer reflected trunks and more irregular stone. Both areas found an uncertain side feed at low angles. The west view exposed triangular edges in the foam. The specialist passed the falls and pool at walking distance.
* [Pass 6 plan](pass-6/PLAN.md) and [evidence](pass-6/review-water/). Lowered the sill, extended the feeder across it and softened the transition into the pool. Retained this version for the continuous [side flow](pass-6/review-water/L/d29.jpg) and broader [foam around the outlet rock](pass-6/review-water/specialist/Fdown.jpg). Neither area found a break from the bridge. The specialist confirmed that the dark bank contact and reflections held from all three displaced eyes.

## Remaining gaps

1. At water level, the [west view](pass-6/review-water/R/west.jpg) and [opposite view](pass-6/review-water/R/sidebank.jpg) still show triangular strips and a flat end. The [crest](pass-6/review-water/R/base.jpg) is more pointed than in pass 5. Recheck for a descending profile and a broken edge that disappears into foam from both sides. A side-on moving shot and reverse upstream view would clarify the concealed overlap. The supplied clips sample bridge distance.
2. [Elevated south](pass-6/review-water/specialist/Fsouth.jpg) retains a short bright rim on the right. A few regular ripple bands remain visible from above. The bank still exposes the walkable stair and the upper pool looks pale from high angles.
3. [Above the landing](pass-6/review-water/specialist/Fup.jpg), the specialist identified straight leaflet tips and repeating branch forks as the largest remaining difference. Compare overlapping curved silhouettes on the next canopy pass.

## Measurements and repeatability

[Geometry](pass-6/geometry.log) measured the maximum sideways distance from the middle drop's start-to-end chord. Main and side deflections grew from 0.250 and 0.083 m to 0.524 and 0.310 m. From 003, 109 of 115 upper fork samples cleared rock. Both posts seat by at least 53 mm. Eight orbits retained at least 0.94 m of water clearance.

[Motion measurements](motion-check.json) use 120 frames at 30 fps in identical 1280 × 720 views. The standard deviation of the fraction brighter than or equal to 200 in grayscale increased from 0.66 to 1.33 percentage points at the lower hit and 0.88 to 2.80 at the middle drop. Mean south crop brightness fell from 74.8 to 65.3. These measure movement and tone only.

Repeat the [capture instructions](REVIEW.md) with a fresh pass number. After the motion capture run both commands below, then build the comparisons with each label through the new pass. Keep the inputs fixed during browser tests. Run the two checks below from the repository root, replacing 6 with the final number.

```sh
node jungle/rebuild/bridgeWalkStudy.mjs "$p" shore
node jungle/rebuild/bridgeMotionCompare.mjs "$p" shore
node photo-walk/004/check.mjs 6
node photo-walk/004/motionCheck.mjs 6
```

For the low checks, use 65° vertical FOV from (0.1, 1.05, 0.5) toward (2, 0, −0.7), (2.7, 0.85, 1.8) toward (2, 0.2, −0.8), and (3.7, 2, −1) toward (4, 1, −4). The specialist used 76° at D (1, 6.9, −0.35), E (4.6, 6.45, 0.42) and F (3.41, 8.1, 1.6). Aim each at (9, 5.4, 0), (7, 0.7, −10), (−5, 4.7, 0), (0, 0, 9), (4, 15, 0) and (3.05, 4.85, 0).

## Verification

The [offline viewers](pass-6/viewer.log) passed desktop and mobile checks. A preview reload interrupted the pass 5 walk. The final [bridge crossing and return](pass-6/walk-browser.log), [standing](pass-6/river.log) and [crouched](pass-6/river-low.log) river checks passed in isolated Chrome. Both river runs cover 26 sections. See [route frames](pass-6/routes/). Safari remains unverified.

Production QA passed in Chrome on Metal for [pass 4](pass-4/qa.log), [pass 5](pass-5/qa.log) and [pass 6](pass-6/qa.log). Vite warned about large chunks.

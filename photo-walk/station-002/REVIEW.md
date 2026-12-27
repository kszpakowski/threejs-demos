# Station Trail 002 · Forest stairway

## Station Trail 002 · Passes 3–5

[Linked panorama](index.html) · [Pass 2 to 5](pass-2-to-pass-5-angles.html) · [Original to 5](pass-0-to-pass-5-angles.html) · [Last change](pass-4-to-pass-5-angles.html) · [Comparison sheet](pass-2-to-pass-5-reference.jpg) · [Walk](pass-5/walk/)

The working tree at pass 2 is the comparison baseline. Camera position, clock, walking route, terrain grade along the centerline and the original panorama target are unchanged. The new [understory study](reference/understory.png) interprets the reverse arch, low timber profile and rosette at the displaced eyes recorded in [details](pass-2/details/poses.json). This AI study guides appearance only. Use measured geometry for clearance and contact.

### Findings and acceptance criteria

Three independent reviewers covered the full sphere, overlapping left and right regions and photographic credibility before changes and after each pass. The principal gaps were stacked limb silhouettes, point-like buried risers and uniformly flat strap blades. Require a single legible fork from both directions, supported blunt timber, visible age and curvature in the leaves and no loss of the crouch interaction. Each pass includes ten projections, 36 approach faces, 40 diagnostics and another 40 close and reverse views. The reviewers also captured their own off-axis positions.

### Changes and checks

- Pass 3 redirected two competing leaders, removed a spur, eased the saw cuts and introduced four stages of curved, pleated rosette blades. The silhouette improved but the [walk](pass-3/walk.log) stopped at x 16.98 when standing became possible. Only walk frames 0–2 are available. This pass is diagnostic.
- Pass 4 extended the surviving fork over the centerline, deepened riser contact, varied ferns and reduced an intersecting tuft. The [walk](pass-4/walk.log) passed. A separate pale patch remained on the upper buttress, and the west control exposed changed spray variants beyond the station.
- Pass 5 pulled the upper web into the trunk axis, adjusted leaf highlights and preserved the random sequence at pruned sockets. The six [West 017 control faces](pass-5/control.log) measure 0.993–0.996 luma SSIM against pass 0, up from 0.715–0.994 in pass 4. Mean east luma is 59 against target 56. Down is 75 against 71.
- The [geometry test](pass-5/contact.log) measured 52.7 mm minimum burial over 1,060 rings on 20 logs. All 183 sightline probes passed. At x 17 a crouching eye can rise 0.40 m before contact. The [controller run](pass-5/walk.log) verified the low clearance warning and all 11 positions in both directions. [Tree checks](pass-5/tree.log) found no unseated roots.

### Final review

The left reviewer repeated 15 independent views. The [station](pass-5/review/back-east.jpg) still appears early and the nearest ends are cleaner than the reference. The right reviewer saw a [connected fork](pass-5/review/fork.jpg) with a small projection [underneath](pass-5/review/under.jpg) and comparatively smooth [verge roots](pass-5/review/edge.jpg) across nine views. The photographic reviewer repeated ten directions from each of three eyes. The pale triangle [before](pass-5/review/before-bark.jpg) is absent [after](pass-5/review/after-bark.jpg) at (14.5, 9.12, 0.4), NE, 90°, 10:15. Outer blades still have similar curvature and sheen. The largest remaining difference is clean timber undersides and flat litter. No floating riser was confirmed. For the next pass prioritize a ground-level downhill oblique, a reverse root profile and a view behind the rosette. Use a side view for the exact fork height.


## Earlier passes 0–2

[Linked panorama](index.html) · [Original to pass 2](pass-0-to-pass-2-angles.html) · [Last change](pass-1-to-pass-2-angles.html) · [Preview](original-trail.jpg) · [Route frames](pass-2/walk/)

The eastern stair flight corresponds to the third marked view. It is an existing fictional location. The sightline runs uphill toward the station and downhill toward the bridge. No camera, station or route was moved. Use Pass 0 in the Before selector to see the starting revision. The viewer opens at the latest change.

## Matched evidence

The baseline is 6328d22 plus the existing working tree. Each 360/manifest.json records the diff hash, renderer, face axes and eyes. Compare the three passes at (13.19883, 8.45283, 1.22671), 10:15, clear weather, frozen animation and full settings. Six 2,880 px square faces per stop at JPEG quality 0.98 cover the sphere. The 4,096 × 2,048 source panorama is [here](pass-0/source.jpg). Each revision includes all six faces at stations 001 through 003 in both directions plus the same West Descent 017 control. Compare time across revisions at the same stop, since the return uses different light.

The [AI panorama](reference/master.png) was generated from that source with the [saved prompt](reference/prompt.txt). Its bridge, winding stairway, sky opening and slope align sufficiently to compare materials and overall light. The ten perspective targets share that one master. The AI changes plant silhouettes and the hidden station. It cannot determine dimensions. The [contacts](reference/contacts.png) study used the low toe-east and side-ne views with the panorama. [Bend](reference/bend.png) used 003 east forward and west reverse. [Crest](reference/crest.png) interprets the first revision's uphill opening with the older station 004 view and bend study. Use these as appearance guides only. The real walk interaction takes precedence over inferred branches.

## Findings and changes

Three independent read-only reviewers inspected the starting state and both revisions. Two covered overlapping 55% regions. The third assessed photographic credibility across the full set from at least three eyes, adding a fourth for the final check. They examined the ten directions, 36 approach faces, detail studies and displaced views in live Chrome. Diagnostic eyes and axes are recorded in diagnostics/poses.json in each pass.

1. The baseline spray crossed the uphill view and hid the steps. A ray near 003 met leaves just 0.10 m above the standing eye. Require a clear near field and a legible route both ways. [Pass 1](pass-1/PLAN.md) cleared both leaves and low branches. This exposed the station early and removed the intended crouch challenge. [Pass 2](pass-2/PLAN.md) preserved solid wood while filtering intruding foliage. Both directions remain readable. Several thick parallel limbs and a squared stub still screen more of the station than in the study.
2. Thin logs with exposed cut ends sat against smooth dirt. Require embedded edges, worn grain and granular shoulders from both low directions. Pass 1 raised the shoulders, introduced bark at timber scale and scattered debris on sampled triangles. Pass 2 varied seating depth, softened end deformation and carried debris past the top log. Reviewers found stronger contacts. Some dark edges and tapered profiles still read as perched in side-ne.
3. Triangular root flares had streaked bark and bare surrounds. Require comparable grain across the flares and trunks. World-space bark, lichen and ferns improved continuity. Returning to geometric normals on the flares in pass 2 resolved the conspicuous diagonal stripes. Pale stretched lichen, a tiny green sliver and flat rosette surfaces remain visible at close range.
4. The shaded view lacked depth. Pass 1 added filtered light but over-brightened the soil. Pass 2 reduced direct flecks and darkened the ground locally. The bridge opening remains intact. No film filter was added on this side.

## Verification

[Mean display luma](pass-2/measure.log) uses downsampled 256 px frames on a 0–255 scale. Use it as a lighting check only.

| Direction | Original | Pass 1 | Pass 2 | Target |
| --- | ---: | ---: | ---: | ---: |
| East | 41 | 66 | 59 | 56 |
| Down | 63 | 89 | 76 | 71 |
| Northeast | 39 | 60 | 58 | 57 |
| West | 101 | 105 | 106 | 106 |

[Contact checks](pass-2/contact.log) measured the lowest vertex on 53 rings of each of 20 timbers against the rendered ground sampler. The least burial was 43.5 mm. The 183 walking probes, using a crouched eye at the bend, recorded at least 0.69 m upward and 1.05 m along the slope against sampled instances. These rays supplement the [controller check](pass-2/walk.log), which climbed and descended the flight with keyboard and mouse events, confirmed the low clearance response at x = 16.98 and returned standing. [West control](pass-2/control.log) face luma SSIM ranged from 0.994 to 0.996. Both 33-view offline comparisons and the linked viewer passed at desktop and mobile widths. All live checks used Chrome with Metal. Safari remains unverified.

For further refinement use a reverse low study beneath the limbs and one looking downhill across riser ends. Keep the low branch interaction, clear the center of the climbing view and avoid changing the bridge framing.

Production QA passed for [pass 1](pass-1/qa.log) and [pass 2](pass-2/qa.log) with Vite chunk size warnings.

## Repeat from the repository root

Use an unused pass directory and the same dev server. Request macOS approval for installed Chrome as described in AGENTS.md. Keep generated captures local. Review all views before edits and after each pass. Save the plan, source patch and verification alongside the new capture.

~~~sh
set -e
export BASE_URL=http://127.0.0.1:5187 JUNGLE_METAL=1 BRIDGE_STEP=station-002
root=photo-walk/station-002
pass=pass-6
d=$root/$pass
id=paths/station-trail/002-forward-1015
mkdir "$d"
cp "$root/pass-0/manifest.json" "$d/"
node jungle/rebuild/photoSphere.mjs "$d" "$d/360"
ref=$d/360/references/$id
mkdir -p "$ref"
cp "$root/reference/master.png" "$ref/"
node jungle/rebuild/photoProjection.mjs "$d/360" "$id"
cp "$ref"/render-*.jpg "$ref/source.jpg" "$d/"
node "$root/inspect.mjs" "$pass"
node "$root/details.mjs" "$pass"
node jungle/rebuild/checkStationTrail.mjs
node "$root/walk.mjs" "$pass"
sh "$root/control.sh" "$pass"
python3 "$root/measure.py"
node "$root/compare.mjs" pass-0 "$pass"
node "$root/compare.mjs" pass-5 "$pass"
node jungle/rebuild/bridgeCompare.mjs pass-0 pass-1 pass-2 pass-3 pass-4 pass-5 "$pass"
node "$root/preview.mjs"
npm run qa
~~~

## Verification for pass 5

The 38-view comparisons and linked panorama passed desktop and mobile checks. Intermediate revisions now fill missing direction files from the matched projections. [Production QA](pass-5/qa.log) stopped at the stone reset image assertion. [Retry](pass-5/recheck.log) on the same production build passed that check and all remaining tests. The cause of the first mismatch is unknown. Chrome with Metal was used throughout. Safari remains untested.

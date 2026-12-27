# West Descent 017 · poolside steps

## Current comparison · passes 9 to 10

[Panorama](index.html) · [All angles](pass-9-to-pass-10-angles.html) · [From the original](pass-0-to-pass-10-angles.html) · [Film off and on](film.html) · [Pool motion](pass-10/pool-pair.mp4) · [Plan](pass-10/PLAN.md)

The saved pass 9 patch and westLeaves.js matched the starting scene. Three independent reviewers checked the ten projections, overlapping regions, poles, 36 approach faces, diagnostics and motion before and after. Their extra live cameras covered the trail from above and ground level, both sides of the south bank and the view back from the pool. The [additional study](reference/flank-soil.png) guides materials and contacts. It is an inferred perspective.

### Findings and acceptance criteria

* The dry landing and smooth stretched timber should approach the color of down.jpg and show irregular bark from both low directions. Roots should taper into litter.
* The southern trunk should remain visible without cut-off blades. Shoots should have curved profiles and clearly separated bases. Growth should follow the northern rock without closing the view to the bridge.
* Separate material changes from color grading at the same eye and time. Maintain seam continuity and check both directions of travel under different light.

### Results

* The center 250 × 200 patch of the 1,024 px down view moved from 89.6 to 64.0 mean display luma against 66.3 in the reference. RGB moved from 110/86/61 to 75/62/47 against 79/64/49. See [measurements](pass-10/soil.log). The trail uses crossed scans and embedded fragments. The lower logs use bark color, normals and roughness with 4.6 repeats along the axis. Endpoints on the large roots taper more gradually.
* The two regional reviewers repeated 11 and 7 poses and added 2 and 3 close-ups respectively. They confirmed better embedded logs and hanging vegetation. A short curled root, clean soil crease, regular vines, tiny buds and a few exposed leaf tips persist. No log gap or route obstruction was confirmed.
* The photorealism reviewer repeated three displaced eyes and added a fourth in all ten directions. Southern trunk clipping cleared. The low views still show flat litter, bright soil streaks, repeated flares, a crossbar-like branch and sharp highlights on some leaves. A reverse view under the shrub and a view along the upper trunks would clarify concealed junctions. Water motion was sampled. No new seam or pole break was reported.
* West film color is a local daylight print curve with softer highlights, warmer sun and cooler shadows. It fades with camera position and sunlight. Quality and Balanced enable it by default. Performance disables it. The comparison uses the same scene in both columns with only this setting changed. No film grain or vignette is applied.
* [Clearance](pass-10/clearance.log) passed for 1,221 samples, 636 log bearings, all 302 stem ends and 83 tested shoot paths. [Bridge control](pass-10/control.log) luminance similarity ranges from 0.977 to 0.999 across the six noon faces. [Water](pass-10/water.log) mean brightness remained close to the prior pass. The local patches include prior uncommitted scene work. Preserve westFilm.js and westLeaves.js beside the patch.

[Standing](pass-10/river.log) and [crouched](pass-10/river-low.log) walks completed all 26 sections each. The first crouched run started during the height change. The [test change](pass-10/route-test.patch) waits for the camera to lower before measuring the first step. [Film measurements](pass-10/film.log) isolate the effect at the diagnostic resolution. Reproduce each numeric comparison using the matching Python script in pass-10 from the repository root with FFmpeg on PATH.

[Production QA](pass-10/qa.log) passed with Chrome and Metal, including graphics presets and eight cameras. The 44-view comparison and all ten film pairs passed desktop and mobile checks. Safari remains untested.

## Previous comparison · passes 6 to 9

[Panorama](index.html) · [Matched angles and details](pass-6-to-pass-9-angles.html) · [Original to latest](pass-0-to-pass-9-angles.html) · [Last change](pass-8-to-pass-9-angles.html) · [Pool motion, before left and after right](pass-9/pool-pair.mp4) · [Reference provenance](reference/DETAILS.md)

### Baseline and acceptance

Pass 6 is the previous working scene. Both the scene patch against 1198fb4 and westLeaves.js matched the saved files before editing. The same 10:15 eye and original reference were used throughout. Full 2880 × 2880 faces are in each pass under 360/paths. Each capture covers 016–018 both ways plus bridge 004 at noon. Diagnostics hold the near and displaced cameras. All passes also record six pairs with scattering off and on and require a byte-identical restored frame. Motion is a separate three-second, 24 fps narrow-angle sample.

Three read-only reviewers inspected the initial revision and each integrated pass. The regional reviewers covered x = 0–55% and 45–100%, with the left reviewer responsible for the shared edge. Each inspected all ten projections including both poles, 36 approach faces, detail studies and live displaced viewpoints. The photographic reviewer independently repeated seven eyes, including the registered eye, uphill, low, pool-side and ground-level views. The retained F, G, H and I images are aligned to these extra positions. The new studies represent inferred details of a fictional scene.

### Pass 7 · [Plan](pass-7/PLAN.md) and [measurements](pass-7/clearance.log)

The regional baseline reviews found a stem passing through a broad blade, near-bare rock and weakly seated risers. The photographic review also identified abrupt roots, repetitive grain and noisy water. A [centerline probe](pass-7/baseline-crossings.log) found 36 crossings among 83 near-bank stems. The placement step now rotates or shortens offending blades at their original sockets. Added planted pockets and trailing vines along rock probes, reshaped roots, darkened timber contact and filtered the mirror footprint before lighting.

Both regional reviewers confirmed that the broad leaf cleared the shoot and growth connected the ledges. The right reviewer still saw a neighboring fern crossing. The specialist confirmed improved reflection continuity. The left reviewer and specialist rejected the projecting root collars in Gsw and Hsw. The low view also showed a near-black line at the lower tread edges.

### Pass 8 · [Plan](pass-8/PLAN.md) and [measurements](pass-8/clearance.log)

Recessed the upper root rings into the measured trunk envelope, broadened the lower flare, extended the placement test to fern cards, added side growth and reduced the long wood ridges. Both regional reviews confirmed improved planting, supported shoots and closed timber contacts. The opposite-side close-up cleared the fern crossing. The specialist confirmed that the collars disappeared. All three reviews found that the new broad highlights produced parallel stripes across east, 018 and the moving pool. The specialist and left reviewer also found rows of gravel. Those treatments were rejected.

### Pass 9 · [Plan](pass-9/PLAN.md), [contact checks](pass-9/clearance.log) and [water measurements](pass-9/reflections.log)

Two drifting wave fields now cross at the bend. Variable spacing and depth interrupt long highlights. Small stones use seeded points within sediment triangles instead of regular offsets along the logs. The thinnest roots sink further under the litter. All 302 measured endpoints meet blades. None of the 83 tested low centerlines crosses an adjacent broad leaf or fern in the static geometry. This does not certify every moving leaf edge. All 140 sampled shrub bases are supported and all 636 bottom measurements on 12 timbers are buried by at least 55 mm. No rock exceeded the obstruction threshold on the 1,221 trail samples.

At (450, 645) on the 1024 px NE projection the 375 × 215 pool patch changed as follows. The last two columns measure mean absolute second differences of display luma, sensitive to one-pixel detail, including real ripples. Use the images and motion for acceptance. The lower numbers in pass 8 did not reveal the long stripes.

| View | Mean | Median | Horizontal | Vertical |
| --- | ---: | ---: | ---: | ---: |
| Reference | 76.4 | 69.1 | 3.29 | 6.26 |
| Pass 6 | 74.4 | 69.1 | 25.68 | 35.18 |
| Pass 7 | 73.5 | 69.1 | 18.08 | 28.78 |
| Pass 8 | 76.4 | 70.9 | 11.84 | 24.45 |
| Pass 9 | 74.1 | 69.4 | 13.37 | 25.35 |

### Final independent review

**Regional verification.** The left reviewer checked 17 live views and the right reviewer 14. They confirmed continuous shoots from below and the reverse angle, tree bases entering the ground, seated timbers, better coverage across the shelf and shorter reflected highlights. Neither saw a break at the shore or approach. Both still saw directional ripples at low angles. The left reviewer noted extra exposed timber compared with the reference. The right reviewer noted some bare upper rock.

**Photographic assessment.** The specialist selected pass 9 as the strongest of 6–9, particularly the NE water. The root collars and regular pebble rows have cleared. Fine root tips, local contact shadows, stretched grain at the nearest log, smooth streaks across the closest leaves, the exposed side of the bank and aligned distant trunks remain less convincing. A side-on view along the lowest logs and a water-level reverse of the rock face would help distinguish visible gaps from hidden support. The exact ripple speed has no motion reference.

**Controls.** [Standing](pass-9/river.log) and [crouched](pass-9/river-low.log) walks completed all 26 sections each. See the [route frames](pass-9/routes/), [tree test](pass-9/trees.log), [bridge checks](pass-9/bridge.log) and [noon control](pass-9/control.log). The bridge looks toward the same inlet. The visible ripple change also reaches its south, west and down faces. The north waterfall, east approach and sky remain visually stable. Detailed blade instances increased from 1,100 to 1,729 across the bend, adding 327,080 instanced triangles before visibility culling. This is a geometry count, not a frame-rate measurement.

**Production checks.** [Pass 7](pass-7/qa.log), [pass 8](pass-8/qa.log) and [pass 9](pass-9/qa.log) passed with installed Chrome and Metal. The linked panorama was checked at 1550 and 390 px. The 43-view comparison, the original and intermediate comparisons and six scattering pairs passed offline at 1280 and 360 px. Safari remains untested.

## Earlier comparison · passes 3 to 6

[Linked panorama](index.html) · [All angles](pass-3-to-pass-6-angles.html) · [Light scattering off and on](scattering.html) · [Moving pool](pass-6/pool.mp4) · [Reference details](reference/DETAILS.md)

### Baseline and criteria

The current working scene at pass 3 supplied the 10:15 baseline. Keep the 017 eye, heading and lighting fixed. Compare SE and south against the [leaf study](reference/leaf-log.png), the low uphill view against its lower panel, NE against the pool projection and SW against the root detail. Look for continuous curved blade margins, readable petioles, weathered timber entering earth, warm reflected foliage, irregular ripples and a clear walking surface.

Three independent reviewers covered the baseline and every pass. Two inspected opposite halves with ten percent overlap. The photographic reviewer examined the whole set. Each checked eight horizontal projections plus both poles, 36 cube faces from 016–018 in both directions and additional live views. The bridge 004 noon frame is a separate control. The diagnostic cameras B–D in the downloads differ from the specialist's independently chosen eyes.

### Pass 4 · leaves, earth and reflected light

[Plan](pass-4/PLAN.md) · [Compare 4 and 6](pass-4-to-pass-6-angles.html) · [Contact test](pass-4/clearance.log) · [Production checks](pass-4/qa.log)

Three curved shapes with raised ribs, turned edges, varying wax and tissue replaced angular near-bank foliage. Deposits follow the downhill edge of each lower timber. Daylight now lifts reflected canopy color. Reviewers confirmed a stronger silhouette and pool, but saw sticks against the southern leaves, a pinched log, clean ridges, patterned sunlight and fine vertical sparkle. Tests identified 16 uncovered ends out of 302 and a 61.5 mm soil crest above the 60 mm limit.

### Pass 5 · contacts and ripples

[Plan](pass-5/PLAN.md) · [Compare 5 and 6](pass-5-to-pass-6-angles.html) · [Measurements](pass-5/clearance.log)

Replaced missing crowns after trail clearance, reduced the lower log bow, lowered the deposits, softened soil relief and added gravel on the wash line. Broader reflected light breaks preserved the warm midtones. Both regional reviews confirmed a continuous trail and smoother crests. The specialist found a weaker sunlight grid and better ripple direction. Reviewers still saw blunt stem caps. Projecting the two stems onto the 800 px bank view at (602, 516) and (645, 523) showed that each had two blades attached. The test established matching origins but could not establish a convincing visible junction.

### Pass 6 · terminal shoots and wet sediment

[Plan](pass-6/PLAN.md) · [Clearance](pass-6/clearance.log) · [Reflections](pass-6/reflections.log) · [Standing](pass-6/river.log) · [Crouched](pass-6/river-low.log)

Curved stems taper into smaller buds and the wash line is darker and less rough. All 302 measured ends meet leaves. All 140 sampled stem bases are supported. The lower flight has 636 buried measurements on 12 logs with at least 66 mm of cover over their lowest vertices. Soil deposits peak at 54 mm. No obstructions exceeded the rock threshold across 1,221 probes.

For the NE pool rectangle at (450, 645), 375 × 215 pixels, median display luma rose from 43.7 to 69.1 on a 0–255 scale. The reference median was 69.1. Mean luma rose from 51.8 to 74.4 against 76.4. This describes one region at one time. Fine vertical speckling remains under the distant trees.

The two regional reviewers checked six and twelve additional live views. Both confirmed the new shoots and continuous bank. One saw a shoot crossing a blade and the other saw two possible crossings. The photographic reviewer checked ten directions from each of four eyes and confirmed the visible ambiguity below the new buds. The source lacks a reverse underside and a lateral shoreline view. Other remaining gaps include uniform bark ridges, sparse wet gravel, a faint grid in some sun patches, repeated north-bank fronds and narrow root junctions.

### Verification

[Final production QA](pass-6/qa.log), [tree contacts](pass-6/trees.log), [bridge checks](pass-6/bridge.log) and both 26-section walks passed. The [pass 5 run](pass-5/qa.log) stopped at the terrace stone reset with 76 of 425,600 pixels differing by at most two channel levels. The final build passed the same strict assertion. The tree test previously classified seven-ring shrubs as secondary branches by segment count. It now distinguishes the named west shrub batch, whose bases and sockets are measured separately. Four portable comparisons and all six scattering pairs passed offline at desktop and mobile sizes. Chrome with Metal was used for scene capture. Safari remains untested.

### Scattering check

Press **K** or use **Graphics → Light scattering**. The six pairs use the same 10:15 lighting and paused clock. The capture script verified the settings flag and shader uniform and restored the original JPEG bytes at every eye. Thin leaf transmission uses a tissue map, including the veins, shadowed sunlight and a sky contribution. This is a real-time approximation. Use the north bank and canopy to see how backlighting changes across leaves.

## Earlier comparison · passes 1 to 3

[Linked panorama](index.html) · [Pass 1 to 3](pass-1-to-pass-3-angles.html) · [Pass 2 to 3](pass-2-to-pass-3-angles.html) · [Original to 3](pass-0-to-pass-3-angles.html) · [Latest panorama](pass-3/source.jpg) · [Moving pool](pass-3/pool.mp4) · [Detail references and provenance](reference/DETAILS.md)

The local working scene from pass 1 was the baseline for two additional rounds. Each pass preserves the same clear 10:15 eye and the original design master. All three independent reviewers examined ten directions including the poles, plus 36 cube faces along 016–018 both ways. Area reviews overlapped at 45–55%. Rechecks repeated the earlier off-axis poses in installed Chrome with Metal. The bridge 004 noon survey remained a separate control. Still comparisons isolate scene changes. The 72-frame clip is a separate 24 fps motion check.

### Baseline and acceptance

[Pass 1 field views](pass-1/photo-review.jpg) show the dark cut below the southern shrubs, exposed upper bank and round logs. Ground probes found 78 raised stem bases among 114 visible instances, with a maximum gap of 1.376 m. The grade had changed under pre-existing vegetation. The shallowest log contact was just 4.3 mm deep. See the [baseline failure](pass-1/contacts.log). Require seated stem bases, burial over the whole riser, no new obstacle, natural variation across the north face, warm sun gaps and interrupted reflections without repeating bands.

### Pass 2 · grade and daylight

[Plan](pass-2/PLAN.md) · [Field views](pass-2/photo-review.jpg) · [Measurements](pass-2/clearance.log) · [Production checks](pass-2/qa.log)

Reprojected the planting and shelves onto the graded triangles. Added overlapping rock and fern pockets on the upper approach, varied the log seat, scattered finer litter and shared canopy light across soil, wood and leaves. Both regional reviewers confirmed that the dark strip and bare face were resolved, with the path intact. The photographic reviewer confirmed improved daylight but identified parallel root ribs, overly similar fern fans and regular wave lines. The right reviewer independently saw the water regression in both 018 down faces. The periodic wave treatment was rejected. An initial capture failed shader compilation due to a reserved name and was discarded. All retained captures use the corrected shader.

### Pass 3 · root taper and water

[Plan](pass-3/PLAN.md) · [Field views](pass-3/photo-review.jpg) · [Waterline through three passes](pass-3/shore-review.jpg) · [Final contacts](pass-3/clearance.log) · [Standing](pass-3/river.log) · [Crouched](pass-3/river-low.log)

Used flared wood sections and branching tapers at sampled trunks, raised soil near the ends of the logs, mixed cupped leaves with ferns, and changed the water to short irregular wavelets. The nearly overhead view now suppresses distortion in the shallows. All 141 sampled low shrub bases were supported and all 636 bottom measurements on 12 log meshes were buried by at least 49 mm. Counts change when planting moves relative to the sampling volume. The stem test measures each base against the uppermost sampled terrain or rock. It cannot verify every leaf attachment. No rock exceeded 85 mm over the dry tread across 1,221 probes. The 97 underwater hits were at least 192 mm below the surface. Both controller heights completed 26 sections including swim and return. [Tree contacts](pass-3/trees.log) and [bridge and spray](pass-3/bridge.log) passed.

**Regional verification.** The left reviewer checked six live poses, confirming continuous bank coverage and thinner roots from low cross-trail and downhill angles. The right reviewer checked seven, confirming the stripe removal and embedded steps. Both saw simpler angular crossings among some fine roots. The upper shore partly screens the falls from 016 and leaves them visible from 017.

**Photographic verification.** The specialist used 90° cardinal views at 10:15 from (−10.65, 3.55, 11.02), (−8.5, 2.1, 11.67) and (−9.48, 3.3, 10.43), in addition to the installed eye. A west confirmed the stacked ribs disappeared. B west still shows some crisp soil borders. C north shows improved variety with bright angular leaves. B east and 018 down confirm that the striped reflections are gone. The pool remains darker and more finely textured than the master. Some lower cascade patches still look separated. Further work should use a reverse low side view of the root junctions and a closer opposite-bank view of the lower cascade. The two generated details guide form and do not establish hidden contacts.

## Original iteration

[Ten directions and six displaced comparisons](pass-0-to-pass-1-angles.html) · [Before](pass-0/source.jpg) · [After](pass-1/source.jpg) · [Generated master](reference/master.png)

The second marked location is the lower turn of the trail into the pool. At 49.632 m along the descent the eye is (−9.465891, 2.759411, 11.307440). The return, the water entry and the bridge share one continuous fictional world. The choice moves the eye away from the previous bridge refinements. The working tree after 1198fb4 supplies the baseline, including local changes. Each 360/manifest.json records its diff hash. The scene delta is in [scene.patch](pass-1/scene.patch).

## Reference and scope

The installed camera at 10:15 in clear weather supplies six 2880 × 2880 faces at quality 0.98 for each pass. The 4096 × 2048 panorama comes from those faces. The [prompt](reference/prompt.txt) used the fresh before panorama as its only image input. The [previous photographic studies](../360/references/paths/bridge/003-forward-0830/REFERENCE.md) supply visual analogues for canopy density, moss and timber steps. The generated 1774 × 887 master is one design proposal. Its ten 1024 px projections share one center and interpolate detail. The [pose record](reference/poses.json) supplies the axes. No projection establishes concealed roots, rock backs, timber burial or water motion.

## Initial findings and criteria

Both overlapping area reviewers identified the landing pinch. From below, the bank cut across three risers. The photographic reviewer independently ranked route continuity first, followed by stretched bank texture, soil and tree contacts, southern vegetation and reflections. [Pass plan](pass-1/PLAN.md) records the view assignments and acceptance criteria. Uphill and downhill should read as one route with a walkable central tread. Earth should cover log ends, the bank should have visible planting pockets and the pool should leave the waterfall readable.

## First iteration

Moved two large outcrops and offset smaller shoulder rocks. Opened an earthen bend, increased log size and exposure on the two flights, seated mixed litter and gravel on the tread triangles, added tapering roots and fern groups, warmed the trail and changed projection on steep faces. Reduced the green mirror and increased ripple distortion in the west shallows. Camera positions and the walking controller are unchanged.

Each reviewer compared both passes with all ten rotations, including up and down, checked the 36 faces of 016–018 both ways, and explored independent eyes in Chrome with Metal. The two area assignments overlapped from 45% to 55%. Neighboring stations have different survey times and serve as continuity checks. Bridge 004 at noon is a separate control.

- Left region confirmed the open landing from both approaches and overhead. The low uphill eye (−9.45, 1.42, 11.35) shows a dark log underside. A continuous air gap is unconfirmed.
- Right region confirmed improved step separation, soil and calmer reflections. The pool eye (−6.3, 0.6, 9.7) exposes apparent stem ends and shelf edges over a dark face. Actual detachment remains uncertain.
- Photographic review passed route continuity. Steep streaks are gone. The north bank remains broad and dark. Similar wavy logs, isolated dark litter, abrupt tree bases and subdued sun patches still separate the trail from the reference. Southern foliage needs better support from below. The pool has less electric green but retains long vertical mirrored forms.

The saved diagnostic sets use 90° fields, the reference direction vectors and the following eyes in both passes. A is the installed camera. B (−10.65, 3.98, 10.98) shows the shoulder. C (−8.32, 1.93, 11.60) exposes the low return and shrub bases. D (−9.15, 3.95, 12.13) shows the tread from above. These renders test inferred surfaces. For the next pass prioritize an independent water-level target looking south beneath the shrubs, a low uphill target for riser burial and a transverse north-bank target. Keep the route open throughout.

## Verification and repeat procedure

The [before test](pass-0/clearance-expanded.log) found five rocks protruding above the 85 mm threshold, reaching 888 mm. The [after test](pass-1/clearance.log) found zero in 1,221 probes across a 1.10 m strip. Twelve samples encountered submerged rock in each pass, all at least 84 mm below water. The ray test covers rock geometry only. [Standing](pass-1/river.log) and [crouched](pass-1/river-low.log) controller runs each traversed all 26 sections including the swim and return. The [route images](pass-1/routes/) include both heights. The linked panorama was checked at 1550 and 390 px and the portable 26-view comparison passed offline. Chrome with Metal was used throughout. Safari remains unverified.

From the repository root with the server on port 5187, select a new unused pass directory. Run installed Chrome commands with the repository's macOS approval settings. Preserve the existing reference through rechecks. Save the findings, criteria and plan before changing the scene.

```sh
export BASE_URL=http://127.0.0.1:5187 JUNGLE_METAL=1
root=photo-walk/west-017
pass=pass-11
d=$root/$pass
id=paths/west-descent/017-forward-1015
mkdir "$d" || exit 1
cp "$root/pass-0/manifest.json" "$d/"
node jungle/rebuild/checkWestSteps.mjs
node jungle/rebuild/photoSphere.mjs "$d" "$d/360"
node jungle/rebuild/photoProjection.mjs "$d/360" "$id"
ref=$d/360/references/$id
cp "$root/reference/master.png" "$ref/"
node jungle/rebuild/photoProjection.mjs "$d/360" "$id"
cp "$ref"/render-*.jpg "$ref/source.jpg" "$d/"
mkdir -p "$d/routes"
export QA_OUTPUT="$PWD/$d/routes"
node jungle/rebuild/checkRiverWalkBrowser.mjs
WALK_LOW=1 node jungle/rebuild/checkRiverWalkBrowser.mjs
mkdir -p "$d/diagnostics"
cp "$root/pass-10/diagnostics/inspect.mjs" "$d/diagnostics/"
node "$d/diagnostics/inspect.mjs"
cp "$root/pass-10/pool-motion.mjs" "$d/"
node "$d/pool-motion.mjs"
node jungle/rebuild/westStudy.mjs "$pass"
sh "$root/pass-10/pool-pair.sh" pass-10 "$pass"
sh "$root/pass-10/control.sh" pass-10 "$pass"
WEST_BEFORE=pass-10 node jungle/rebuild/westStudy.mjs "$pass" pass-10
BRIDGE_STEP=west-017 WEST_BEFORE=pass-10 node jungle/rebuild/bridgeCompare.mjs pass-0 pass-1 pass-2 pass-3 pass-4 pass-5 pass-6 pass-7 pass-8 pass-9 pass-10 "$pass"
npm run qa
```

Repeat the review on all directions, both approaches and displaced eyes. Before building the comparison save matched reviewer images under diagnostics/ with the same eye and direction labels. For a different location make a fresh manifest, camera ID, folder and master. Recheck the seam, poles and placement of the route before using generated detail.

The full production suite passed with Chrome and Metal, including daylight, rain, all eight cameras, reference switching and the detail viewer. See the [QA log](pass-1/qa.log). Vite issued a chunk size warning.

Both additional production suites passed in Chrome with Metal. The [pass 3 log](pass-3/qa.log) covers camera controls, interaction, weather, the eight saved views and graphics settings. The three portable comparisons passed at desktop and mobile widths with 32 views each. The linked panorama was verified at 1550 and 390 px. Safari was not tested.

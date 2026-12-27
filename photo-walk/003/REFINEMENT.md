# Bridge 003 · Passes 8–12

[Linked panorama](index.html) · [Angles and details](pass-7-to-pass-12-angles.html) · [Day and night walk](pass-7-to-pass-12.html) · [Water comparison](pass-12/water-comparison.mp4) · [Plan and photographic analogues](plan.md) · [Repeat](../../jungle/rebuild/BRIDGE.md)

![Pass 7, pass 12 and the generated target. Northeast, south and down.](pass-7-to-pass-12-reference.jpg)

## What changed

**The largest gains are at the water's edge and within reach of the deck.** The waterfall crosses the formerly exposed lip continuously, reflections retain the southern trunks, and the deck hardware now has real profiles and bearing surfaces. The water comparison shows the falls above and the cave inlet below. Earlier versions are on the left, pass 12 on the right. The falls start at pass 7. The inlet starts at pass 9, when the low camera was introduced. Both clips run for 120 simulation frames at 30 fps. Playback rate does not measure renderer performance.

| Version | Left and right regional findings | Photorealism review |
| --- | --- | --- |
| [7](pass-7/inspect.html) | The waterfall narrows abruptly, six or more leaves float, and the rails and risers merge into shade. | Fixed silver folds, regular dark hardware, faint reflected trunks and repetitive foliage. |
| [8](pass-8/inspect.html) | Shadows and foam read better. The fitted leaves meet the wood. A dark horizontal edge still crosses the fall. | Rope relief improved. Reflections became too bright and revealed diagonal bands on the trunks. |
| [9](pass-9/inspect.html) | The notch remains closed in motion. Reflections are legible, with a darker bank. Veins and curled litter read in close-up. | End grain and hemp passed. The upper right ribbon still terminates sharply and smooth bright loops appear at the inlet. |
| [10](pass-10/inspect.html) | The concentric lines are gone. Hardware reads better. Three washers have 2.58–3.24 mm gaps. | The crest spray partly hides the split. Corrosion looks painted. The shore retains a pale highlight at grazing height. |
| [11](pass-11/inspect.html) | Washers are seated, the upper split is visible, and the continuous lower impact survives rechecks. | The flared palm base is more convincing. A blade intersects a bolt at G9. |
| [12](pass-12/inspect.html) | The leaf and bolt now clear. Both regional reviewers found continuous support and travel. | Bridge details passed. Waterline substantially improved. Repeated leaf planes and the transverse right ribbon remain visible. |

## Matched evidence

The baseline is the existing working tree at 268dc4b plus the pass 7 scene changes. Every new pass stores a cumulative scene.patch, 48 full-quality 2880 × 2880 cube faces, ten projected directions, 15 walk frames at 2000 × 1200, a four-second falls clip and independent review images. The 08:30 midpoint is at (0, 6.30, 0). Adjacent clocks differ. Compare the same stop, direction and time across versions. The existing [generated panorama](../360/references/paths/bridge/003-forward-0830/REFERENCE.md) supplies the targets. The shoreline, lighting at night and hidden surfaces have no exact photographic match.

Three fresh reviewers assessed pass 7. The same three independently rechecked every integrated revision, including motion samples, at 002 and 004 in both directions and across all ten directions at 003. The left reviewer covered 0–55% and owned the seam. The right reviewer covered 45–100%. One specialist checked the entire scene. Initial moving browser loads timed out during the baseline review. Independent paused Chrome Metal captures succeeded. Reviewers used the supplied movies to check motion. Safari was not tested.

The specialist's square 93° images under each review folder use 08:30 and a suffix from 0 to 9 for E, NE, N, NW, W, SW, S, SE, Up and Down. Diagnostic eyes outside the rail are inspection positions. They are not selectable destinations.

| Eye | Coordinates in metres | Decisive evidence |
| --- | --- | --- |
| A | −2.1, 5.86, 0.42 | [South reflection](pass-12/review/stillA6.jpg) |
| B | 2.3, 6.76, −0.38 | [Palm and bank](pass-12/review/stillB2.jpg) |
| C | 0.47, 5.34, −1.45 | [Board ends and pool](pass-12/review/stillC9.jpg) |
| E | −1.6, 2.4, −1.6 | [Shore before](pass-9/review/stillE4.jpg) and [after](pass-12/review/stillE4.jpg) |
| F | −2.2, 1.15, −0.65 | [Residual halo](pass-12/review/stillF4.jpg) |
| G | −2.23, 5.19, 0.33 | [Leaf conflict](pass-11/review/stillG9.jpg) and [clearance](pass-12/review/stillG9.jpg) |
| H | −2.22, 5.04, 0.74 | [Low deck recheck](pass-12/review/stillH9.jpg) |

The independent regional views include [the lower fall](pass-12/review/M6.jpg) from (3.6, 3.8, −1) toward (5, 4.1, −5), [hardware](pass-12/review/M19.jpg) from (.35, 4.82, .38) toward (.1, 4.62, .625), and [the upper split](pass-12/review/M20.jpg) from (3.5, 6.1, −3) toward (6, 6, −6), all 65°. The [grazing washer view](pass-12/review/freshdayw15side.jpg) shows why the outside edge can clear the bevel even when the centre is seated.

## Visible limits

1. The repeated pale foliage north of the span and straight branch unions remain conspicuous. A reverse canopy view and leaf underside reference would support an asset-level revision.
2. The secondary waterfall still has a straight edge in a close side view. Preserve the split and lower impact. A downstream view along the ledge would clarify the hidden collision surface.
3. At a low diagnostic angle the water keeps a broad pale halo near a single rock. The repeated concentric bands do not persist in motion. Corrosion, end grain and hemp wear still look more regular than the material analogues.

Mean image brightness in the [projection measurements](metrics.json) moved from 94 to 106 in S against a target of 108. NE remains at 71 against 88 and E rose from 72 to 75 against 87. These are averages on a 0–255 scale, not realism scores. The eastern canopy still differs visibly from the reference.

## Verification

[Geometry checks](pass-12/geometry.log) cover all 217 blades, 120 washers, 103 clear upper branch samples, four flow clocks, 6,924 ballistic paths, 4,040 child branches and 1,566 fork contacts. At rest the largest blade contact gap is 0.251 mm or less. The nearest sampled blade vertex is 37.85 mm from a fitting axis. A separate regional check found no overlapping projected bounds in 52,080 blade and fitting pairs. Washer 15 has a localized 1.55 mm edge overhang at the bevel. Bearing contact is intact.

The pass 9 production run failed its rain exposure check. The pass 10 standalone preview runner blocked its own server, so its browser run was stopped. The normal QA runner serves Vite asynchronously. Pass 11 reduced the shared extra rain sky fill from 12% to 4% without changing the test threshold or clear sky setting. The rain adjustment affects other locations as well.

The [final walk](pass-12/walk-browser.log) and [river walk](pass-12/river.log) passed. Their [route frames](pass-12/routes/) include both directions. The original suspension, cameras, route identifiers and collision layout are preserved. The rope profile is optional in the shared builder and enabled for the Jungle scene. The standalone catalog keeps its existing default geometry. The modeled hex fastener is an interpretation based on weathered wood fittings. It does not establish a real installation.

All 240 new cube faces matched the pass 7 camera and renderer manifests, with complete JPEG markers. The [27-view slider](pass-12/angles.log) and [15-view walk](pass-12/walk-viewer.log) passed offline desktop and mobile checks. The [linked viewer](index.html) lets you select both versions and rotate them with the same generated reference. In the slider, the waterline and leaf close-ups use the first matching off-axis captures, labeled 9 → 12 and 11 → 12.

Full production QA passed on [pass 11](pass-11/qa.log) and [pass 12](pass-12/qa.log). Pass 12 view 1 averaged 83.97 at noon, 83.73 in rain and 83.97 after reset. The final run included navigation, clearance, weather and daylight, bridge load and reset, wind and spray, graphics settings, gallery and detail checks. Vite reported the existing large-chunk warning.

[Continue with passes 13–16, including matched photos, independent reviews and motion](BANK-REVIEW.md).

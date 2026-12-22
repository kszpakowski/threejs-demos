# Aircraft component ratings · 0.19.0

All five aircraft parts awaiting review were selected together from 66 pending models. This first round covers seed 42 defaults only. No geometry, budgets or prior votes changed in this review.

## Evidence

Compare the [outlines and clay](../catalog/review/aircraft-0.19/shape-0.jpg) with the [reloaded GLBs](../catalog/review/aircraft-0.19/sheet-0.jpg). A second export produced identical JPEGs for all 15 views and both sheets. The two visual reviewers covered every full frame plus the upper 55% and lower 55% respectively, with the upper reviewer owning the overlap. A separate reviewer assessed photographic credibility. The catalog weights that vote twice, then adds both visual votes and the technical score and rounds the sum divided by five.

The [Douglas front quarter](https://commons.wikimedia.org/wiki/File:Douglas_C-42_(SN_38-503)_Big_Chief_front_view.jpg), [profile](https://commons.wikimedia.org/wiki/File:Dc3.takeoff.thales.arp.jpg) and [cockpit](https://commons.wikimedia.org/wiki/File:Douglas_DC-3_Cockpit_-_ZS-GPL.jpg) give comparisons for a fictional aircraft. The [import ledger](../catalog/review/imports-0.16/README.md) defines the boundaries between parts.

Chrome showed the shell and engine in wreck-a, the open cabin in wreck-b and the instrument panel in wreck-c. Additional IMPACT_DETAILS=1 IMPACT_FLIGHT=1 views exposed the nose glazing, wing and cockpit brow. The radio indicator changed from yellow at 125 ms to red at 700 ms. View-1 provided a control. The installed framing and foliage obscure some glass edges. The cabin cannot establish the back of a mounted instrument.

## First ratings

| Default | Photo | Upper | Lower | Chrome technical | Overall | Visible triangles |
|---|---:|---:|---:|---:|---:|---:|
| Torn fuselage | 69 | 78 | 88 | 80 | 77 | 75,158 |
| Shattered windscreen | 40 | 54 | 69 | 97 | 60 | 766 |
| Damaged propeller | 52 | 66 | 77 | 98 | 69 | 1,872 |
| Flight instrument | 61 | 81 | 85 | 90 | 76 | 1,780 |
| Cockpit beacon | 48 | 69 | 78 | 94 | 67 | 622 |

## Photographic review

The specialist checked each normalized export at a 32° field of view, looking at its center. P0 uses yaw 1.24, pitch 0.63 and distance 2.25. P1 uses −1.85, −0.54 and 2.30. P2 uses 0.08, 0.04 and 2.10. Angles are in radians. The specialist used saved installed frames because the live scene was still loading. Commons photo pages were accessible but the reviewers could not reliably inspect the photographs. Shape judgments rely on the GLBs and [fictional wreck studies](../jungle/reference/study/extensions/). Exact historical matches remain unverified.

- **Fuselage** passes for the open ribs and nose profile. P2 exposes the nose through the empty cabin. A stripped cabin photo looking forward would clarify the partition. P0 shows straight paint bands and parallel tears that need folded edges.
- **Windscreen** fails at P2 for repetitive teeth. P0 and P1 lose most of the thin perimeter. Look for varied fractures with visible thickness in grazing light.
- **Propeller** has a plausible bent spread at P2 but fails in profile at P1. The blade strips and stepped hub need a continuous twist into the collars. A side shot of the sockets would establish the transition.
- **Flight instrument** passes for bezel depth and pointer separation. P0 shows peg-like fasteners. P2 shows a crowded label near the scale ends. Check for seated screws, clear type and lens reflections.
- **Cockpit beacon** passes for knob and display placement. P0 shows block keys, P1 a plain back and P2 a blank strip. Look for recessed keys, legends and localized wear. Rear service photos would clarify both instruments’ mounting and case details.

## Visual review

The lower reviewer checked all five at (−1.06, −0.41, 1.98) and (2.71, 0.62, 1.96) using the same camera convention. The lower views confirmed the rounded chin, nearly continuous glass opening, narrow blade roots, raised pointer and flat equipment backs.

The upper reviewer used centered catalog views at 132°/−20° and −65°/38° yaw/elevation for all five. Both reviewers accepted the fuselage profile and gauge proportions. The upper view exposed regular roof tears and square dial fasteners. Both judged the propeller and beacon partially successful because of abrupt blade shoulders and identical block keys. The largest disagreement concerned the windscreen. The lower reviewer credited the paired sloping outline while the upper reviewer found that the fragments disappeared edge-on. The side silhouette confirms that limitation. Retain the failed shape verdict and both votes. The upper live Jungle capture was still loading, so both regional reviews used saved installed frames.

## Verification

The five live Chrome gallery badges matched the table. Node omits the browser-drawn instrument textures, giving flightGauge 97 technical and 77 overall, and beacon 99 technical and 68 overall. Use the Chrome values for comparison with library cards. The five individual model checks, export checks and production build passed.

## Compatibility with 0.18

The review used the 0.19 working tree. Re-exporting the same five defaults from 0.18 at commit 70393c7 produced byte-identical shape and shaded sheets. The ratings also apply to those 0.18 defaults.

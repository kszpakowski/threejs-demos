# Bridge 003 · 08:30 · Passes 1–4

See the [subsequent walk review](WALK-REVIEW.md) for passes 5–7 and the [refinement record](REFINEMENT.md) for passes 8–12.

[Rotate the comparison](index.html) · [Slide between renders](pass-4/inspect.html) · [Original reference record](../360/references/paths/bridge/003-forward-0830/REFERENCE.md) · [Plan](plan.md) · [Repeat the study](../../jungle/rebuild/BRIDGE.md)

![Pass 7, latest render and target](overview-1550.jpg)

## Evidence

All four passes use the original eye (0, 6.30, 0), clear 08:30 light, frozen animation and full graphics. Each pass contains 48 JPEG faces at 2880 × 2880 and quality 0.98. They cover 002, 003 and 004 in both directions plus the original pool and interior control views. Use the other stops to check structure and different light. Their clocks differ. The comparison uses 1024 px projections, including ten matched views in the divider. All ten targets come from one generated panorama. The original island of rock, southwest steps and approach geometry take priority where the target invents a different bank.

The initial review and every recheck used one photorealism reviewer and two independent area reviewers, covering 0–55% and 45–100% of each view. All checked eight compass directions, up and down. They revisited adjacent stations and chose additional live viewpoints. The final review included 30 full-set diagnostics, 13 left-area diagnostics and eight right-area diagnostics. See [final angles](pass-4/angles/) and [detail views](pass-4/diagnostics/). For the A/B/C series the eye positions were (−3, 7, −2), (3, 3, 2) and (0, 5.75, −0.53). Some A views are masked by foliage.

## Outcomes

| Round | What reviewers saw | Decision |
|---|---|---|
| [Baseline](baseline/angles/) | Subdued east light, hard-to-read stairs, weak reflected canopy, narrow uniform waterfall and clean deck | Keep access and the cave profile. Improve light, water and materials in the scene. |
| [First](pass-1/inspect.html) | Both landings, reflected trunks and southwest steps became clearer. Rope grooves read as dark slashes. The exposed triangular bank and round spray remained visible. | Refine the rope and bank, reshape the fall. |
| [Second](pass-2/inspect.html) | Rope streaks cleared, bank filled in and litter varied. A second flow appeared from below but remained obscured from 003. Light leaked into sheltered areas. | Change the water course instead of moving the ascent. Reduce spill. |
| [Third](pass-3/inspect.html) | Visible upper split, quieter under-deck light and clearer knots. A close 004 view showed a break over the mossy boulder. | Compare [noon](pass-3/diagnostics/forward-1200.jpg) and [dusk](pass-3/diagnostics/reverse-1715.jpg) against the next pass. |
| [Fourth](pass-4/inspect.html) | The upper stream stayed continuous in the [noon](pass-4/diagnostics/forward-1200.jpg) and [dusk](pass-4/diagnostics/reverse-1715.jpg) crops. The detached spray patch cleared. All three reviews found the other directions stable. | Retain this revision. The separate lower crest still warrants inspection. |

## Matched directions

Values are mean display luma on a 0–255 scale, rounded from 256 px samples. Click a value for its image. Use these to check light balance. They cannot establish a geometry match. [All passes and contrast data](metrics.json)

| View | Original | Fourth pass | AI target |
|---|---:|---:|---:|
| NORTH | [51](../360/references/paths/bridge/003-forward-0830/render-north.jpg) | [71](pass-4/north.jpg) | [77](../360/references/paths/bridge/003-forward-0830/north.jpg) |
| NE | [52](../360/references/paths/bridge/003-forward-0830/render-ne.jpg) | [73](pass-4/ne.jpg) | [88](../360/references/paths/bridge/003-forward-0830/ne.jpg) |
| EAST | [52](../360/references/paths/bridge/003-forward-0830/render-east.jpg) | [75](pass-4/east.jpg) | [87](../360/references/paths/bridge/003-forward-0830/east.jpg) |
| SE | [78](../360/references/paths/bridge/003-forward-0830/render-se.jpg) | [92](pass-4/se.jpg) | [103](../360/references/paths/bridge/003-forward-0830/se.jpg) |
| SOUTH | [89](../360/references/paths/bridge/003-forward-0830/render-south.jpg) | [95](pass-4/south.jpg) | [108](../360/references/paths/bridge/003-forward-0830/south.jpg) |
| SW | [69](../360/references/paths/bridge/003-forward-0830/render-sw.jpg) | [81](pass-4/sw.jpg) | [84](../360/references/paths/bridge/003-forward-0830/sw.jpg) |
| WEST | [47](../360/references/paths/bridge/003-forward-0830/render-west.jpg) | [67](pass-4/west.jpg) | [61](../360/references/paths/bridge/003-forward-0830/west.jpg) |
| NW | [47](../360/references/paths/bridge/003-forward-0830/render-nw.jpg) | [68](pass-4/nw.jpg) | [62](../360/references/paths/bridge/003-forward-0830/nw.jpg) |
| UP | [148](../360/references/paths/bridge/003-forward-0830/render-up.jpg) | [167](pass-4/up.jpg) | [173](../360/references/paths/bridge/003-forward-0830/up.jpg) |
| DOWN | [67](../360/references/paths/bridge/003-forward-0830/render-down.jpg) | [76](pass-4/down.jpg) | [80](../360/references/paths/bridge/003-forward-0830/down.jpg) |

## Remaining gaps, in order

1. **Lower waterfall.** The side reviewer still saw an abrupt white crest from [above](pass-4/diagnostics/high.jpg) and [across the channel](pass-4/diagnostics/cross.jpg). The rock hides its feed. The lower strands run nearly parallel in the close crop. Trace the flow behind the rock before altering either outlet. The upper split is subtler at 003 than at 004.
2. **Canopy and light.** Morning light still falls short of the target on the east approach and above the pool. The western stairs are slightly brighter. Hold the shaded west and measure local canopy transmission before adding light. The overhead fern has dark, angular tips.
3. **Deck detail.** Leaf litter can look flat at grazing angles. A few noon knots lose fiber detail. Inspect plank ends and fasteners from rail height before changing attachment geometry.
4. **Cave edge.** A bright contour remains near the shaded waterline. Verify from a low shore view and in motion before changing the reflection response.

The generated panorama cannot confirm hidden boulder contacts, cave depth, full bank profiles or the underside of planks. Additional rendered poses check the implementation only. A matching independent reference would be needed to establish those details visually.

## Verification

The offline comparison passed desktop and mobile layout and angle checks. All four revisions loaded. Drag, zoom and reset stayed synchronized. The divider passed 20 views at desktop and mobile sizes in each pass. [Rock and litter tests](pass-4/geometry.log) cover visibility against rock meshes and animated anchors. The final [bridge round trip](pass-4/WalkBrowser.log) and [river traversal](pass-4/RiverWalkBrowser.log) passed in Chrome. The bridge camera tests found at least 0.94 m of water clearance.

The [final production QA run](pass-4/qa.log) passed, including camera travel, interactions, time of day, weather, suspension, spray, wind, controls and reference views. Vite warned about large chunks. A pass 3 development test failed the stone reset comparison and its retry was interrupted by a live reload. The final production run passed the reset test without relaxing its assertions. The [earlier production log](qa.log) belongs to pass 2.

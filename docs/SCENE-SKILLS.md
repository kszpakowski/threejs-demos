# Reusable skills for building and expanding 3D worlds

The project includes 23 skills. See the [location quality workflow](SCENE-QUALITY.md) for audits, iteration and interactive comparisons. For every first scene or new location, [inspect additional web photographs](../.agents/skills/prepare-references/SKILL.md#references-before-generation) even with supplied photos or video. Before any blockout, verify the [source log and three distinct viewpoints](../.agents/skills/prepare-references/SKILL.md#before-handing-off-to-blockout). A contact sheet cannot replace the originals.

## First working viewer

Implement [clickable camera markers](../.agents/skills/blockout-scene/references/navigation.md) during blockout, even in one zone. Verify A → B → C → A and the reverse through visible buttons before detailing and after integration.

## Connected locations

Apply [expand-scene](../.agents/skills/expand-scene/SKILL.md#connected-locations) to every accessible extension. Map the opening and reverse route with `map-scene`. Test the shared scene and camera clearance in `blockout-scene` before detail work. Use `capture-scene` for intermediate frames in each direction and `iterate-scene` for independent rechecks with `review-scene`. Repeat the [navigation checks](../jungle/rebuild/NAVIGATION.md#odbiór) after integration or changes near the boundary.

## Example requests

- [Pick the next Jungle spot](../.agents/skills/next-jungle-spot/SKILL.md) with `$next-jungle-spot` to capture a fresh panorama and run three rounds of comparison, scene changes and independent verification.

- `Use $compare-scene to build an interactive comparison from the canopy manifest. Verify the matched night views and the single spray frames.`
- `Use $expand-scene to extend the corridor into a courtyard. Keep the existing entrance and check the return view.`
- `Use $prepare-references to identify missing angles, draft a ChatGPT camera GIF prompt and extract the supplied GIF. Select useful views and restore each selected frame separately.`
- `Use $capture-scene to capture the approach, a close-up of the threshold and a control view at the same time and seed.`
- `Use $review-scene with fresh independent subagents. Divide the reference into overlapping regions and give each reviewer the live viewer, full reference and a distinct crop. After fixes, request targeted verification from the original reporters or start a fresh review.`

The [camera sequence guide](../.agents/skills/prepare-references/references/camera-sequence.md) includes prompts for missing views, motion and restoration. The [frame extractor](../.agents/skills/prepare-references/scripts/extract_frames.py) uses Python 3, FFmpeg and ffprobe. It preserves source timing and produces PNGs and a manifest. Generation and upscaling use separate tools. Keep the original frames for camera matching.

The [review protocol](../.agents/skills/review-scene/references/protocol.md) includes assignment templates, independent comparison, integration and repeat review.

Every visual review and recheck includes exactly one [photorealism reviewer](../.agents/skills/review-scene/references/protocol.md#photorealism-reviewer) across all frames. Other reviewers keep their open-ended regional briefs and full coverage.

Start with a small workflow that can extend one area, preserve what already works and produce evidence for review. Choose the smallest applicable skill for a local change. Use `expand-scene` when a request crosses several stages or changes how areas connect.

## Lessons from the first project

| Observation | Reusable decision |
| --- | --- |
| Restored and generated views sometimes disagreed about the location of connected objects. | Track evidence confidence. Fit a shared layout to the strongest views and preserve known connections. |
| A square comparison hid openings that appeared in widescreen and during camera movement. | Test an approach, a reverse angle, a boundary crossing and an unchanged control. |
| Attached details drifted as their support moved. Patterns changed with deformation. | Record the support and coordinate space for every attachment, texture and animation. |
| A visually convincing image could come from a stale frame, a missing texture or the wrong camera. | Verify readiness, camera identity and render completion before accepting a capture. |
| Software rendering and target hardware gave different results. | Record the renderer and frame times. Separate visual correctness from performance measurements. |

## Wave 1 — Build the first extension

For every new location, [select real photographs or generate fictional concepts](../.agents/skills/prepare-references/SKILL.md#concepts-before-blockout) before blockout. The catalogue numbers identify skills. The workflow below shows how to combine them.

| Skill | When to use it | Deliverable and completion check |
| --- | --- | --- |
| 1. [`map-scene`](../.agents/skills/map-scene/SKILL.md) | Start work in an unfamiliar world or identify what an extension could affect. | Map units, axes, origins, bounds, landmarks, routes, support surfaces, camera access and shared resources. Identify protected areas and unresolved assumptions. Verify at least one known distance and connection when available. |
| 2. [`capture-scene`](../.agents/skills/capture-scene/SKILL.md) | Establish a baseline or repeat a visual check. | Produce labeled full views, crops and a capture manifest. Confirm required assets decoded, pose and crop match, time and seed are controlled and a frame completed. Reject bad labels and failed assets. |
| 3. [`blockout-scene`](../.agents/skills/blockout-scene/SKILL.md) | Establish the shape and connections of a new space before detailed modeling. | Create named proxies, shared dimensions, entrances, exits and clearance volumes. Verify scale, silhouettes, sightlines and route continuity from both directions. Use traversal tests when movement exists. |
| 4. [`review-scene`](../.agents/skills/review-scene/SKILL.md) | Evaluate a proposed change, before or after integration. | Return ranked issues with evidence, confidence, a proposed correction and a falsifiable acceptance check. Separate observations from suspected causes. Recheck one adjacent view and an unchanged control. |
| 5. [`expand-scene`](../.agents/skills/expand-scene/SKILL.md) | Extend a world beyond its current boundary, connect two areas or add a new playable region. | Define the boundary, destination, protected landmarks and budget. Select applicable skills, integrate one connected area and verify the transition in both directions. Record changes and deferred issues. |

### How expand-scene should work

Every new accessible location requires working navigation. For Jungle follow the [zone, marker and interaction guide](../jungle/rebuild/NAVIGATION.md). Map the entry, local views, actions and return in `map-scene`. Wire the controls during `blockout-scene`. Verify the complete route in `review-scene` and record it with the location.

1. Read the scene map or create the missing portion. Identify the existing edge and what the user should be able to see or reach beyond it.
2. Capture the old side, the future connection and one unrelated control. Preserve the existing cameras. Add inspection poses for surfaces they cannot see.
3. List the shared constraints at the join. Include position, direction, width, elevation, collision, visible material scale and lighting where relevant. Identify who owns each shared surface.
4. [Classify the location](../.agents/skills/prepare-references/SKILL.md#decide-what-is-real). Use actual photographs for real sites. Search for missing details before synthesizing a labeled close-up. For invented locations generate A, then B and C separately using A.
5. Block out the destination and a plausible continuation. Cross the join in both directions. Check oblique views, occlusion and the skyline before increasing detail.
6. Replace the most visible proxies first. Reuse existing assets and material families when suitable. Keep local random placement stable outside the edited area.
7. Enter through the live controls, select a local view, test object actions and return. Verify the integrated result under the original conditions and in motion. Compare cost against the baseline. Record the next open boundary and any remaining uncertainty.

A requested extension should have a useful endpoint. A distant landmark may only need a silhouette. An accessible building needs a route, an entrance and sufficient interior depth for the intended camera.

## Wave 2 — Produce and refine assets

| Skill | When to use it | Deliverable and completion check |
| --- | --- | --- |
| 6. [`prepare-references`](../.agents/skills/prepare-references/SKILL.md) | Work from a concept, photograph, sequence or incomplete set of views. | Preserve source files, select key views, index crops and label inferred surfaces. Select documented real views or generate fictional concepts. Seek additional evidence for named unknowns. Reject views that contradict established landmarks. |
| 7. [`match-cameras`](../.agents/skills/match-cameras/SKILL.md) | Reconstruct a view or diagnose a framing discrepancy. | Fit position, orientation, field of view and framing to shared landmarks. Save uncertainty and check parallax in neighboring views. Lock the accepted cameras during asset work. |
| 8. [`build-asset`](../.agents/skills/build-asset/SKILL.md) | Replace a proxy with a procedural, imported or hand-modeled asset. | Specify scale, pivot, silhouette, support points, detail distance and collision needs. Validate a neutral model from front, side and the closest allowed view. |
| 9. [`fit-asset-contacts`](../.agents/skills/fit-asset-contacts/SKILL.md) | Repair gaps, penetrations, floating details or moving joints. | Identify the supporting geometry. Fit anchors, cutouts, clearances or constraints in its local frame. Verify contact at rest, at extremes of motion and from a hidden side. |
| 10. [`author-material`](../.agents/skills/author-material/SKILL.md) | Improve surface response or introduce a material family. | Choose only useful maps and procedural layers. Record color space, UV or projection scale, roughness and deformation space. Inspect under neutral and scene lighting, including a grazing view. |
| 11. [`dress-scene`](../.agents/skills/dress-scene/SKILL.md) | Add objects, wear or variation at scale. | Define placement rules, density, exclusions, clusters and stable seeds. Check support, repetition and navigable space. Verify that adding a region leaves existing placements stable. |
| 12. [`light-scene`](../.agents/skills/light-scene/SKILL.md) | Establish readability, atmosphere or continuity across a transition. | Balance exposure, key, fill, bounce, shadows and fog. Compare a bright area, a dark area and a transition while holding materials fixed. |

Always run 6 before blockout for a new location. Use 7 for camera fitting when needed. Skip camera fitting when the design is unconstrained.

## Wave 3 — Motion and world scale

| Skill | When to use it | Deliverable and completion check |
| --- | --- | --- |
| 13. [`animate-scene`](../.agents/skills/animate-scene/SKILL.md) | Add mechanical motion, ambient movement, agents or physical constraints. | Define clock ownership, update order, dependencies and reset behavior. Test several frame rates, pause, recovery and intersections across a representative interval. |
| 14. [`build-spatial-effects`](../.agents/skills/build-spatial-effects/SKILL.md) | Add particles, transparent layers, trails or other effects tied to geometry. | Bind sources to actual surfaces and motion. Check depth, blending, scale, falloff, pass participation and visibility in motion. Use wireframe and depth views to diagnose overlapping layers. |
| 15. [`profile-scene`](../.agents/skills/profile-scene/SKILL.md) | Investigate a slowdown or budget a larger visible area. | Replay the same route on the target device. Record viewport, renderer, median and p95 frame times during motion and recovery. Isolate passes, then verify the improvement with matched images. |
| 16. [`stream-world`](../.agents/skills/stream-world/SKILL.md) | Measured memory, load time or visibility limits justify partitioning. | Define region ownership, dependencies, level of detail, preload boundaries and resource disposal. Traverse both ways repeatedly. Check for seams, popping, missing collision, duplicate objects and retained memory. |

Collect a performance baseline before choosing a streaming strategy. The streaming procedure still needs a practical trial.

## Refinement after the first working version

| Skill | When to use it | Deliverable and completion check |
| --- | --- | --- |
| 17. [`iterate-scene`](../.agents/skills/iterate-scene/SKILL.md) | Coordinate each subsequent visual iteration, including work on existing scenes. | Main agent assigns independent reviewers before changes and collects rechecks after every pass. |
| 18. [`inspect-closeup`](../.agents/skills/inspect-closeup/SKILL.md) | Explore the live scene against a reference region. | Reviewers choose their own views and diagnostics, report textual findings and leave the project unchanged. |
| 19. [`improve-model-quality`](../.agents/skills/improve-model-quality/SKILL.md) | Improve project quality or continue the weakest asset batch. | Photo references, iterative changes, scene checks and recorded scores. |
| 20. [`audit-model-quality`](../.agents/skills/audit-model-quality/SKILL.md) | Assess export quality and downstream scene impact. | Independent visual ratings, GLB evidence and regression checks. |
| 21. [`audit-jungle-inventory`](../.agents/skills/audit-jungle-inventory/SKILL.md) | Compare active scene assets and library IDs. | Usage evidence and pending imports. |
| 22. [`compare-scene`](../.agents/skills/compare-scene/SKILL.md) | Present matched visual revisions offline. | Build a standalone HTML viewer, verify every image and slider, and label individual references or motion samples. |

## Shared handoff

Keep one small record per change. Reuse existing project formats. Fields may be omitted when irrelevant.

| Record | Minimum useful information |
| --- | --- |
| Scene map | Coordinate conventions, scale, region IDs, landmarks, links, boundaries, protected areas and assumptions |
| Change brief | Intent, affected region, reference IDs, expected visible result, allowed changes and control views |
| Capture manifest | Revision, asset readiness, pose, crop, viewport, time, seed, renderer and output paths |
| Review finding | Location, evidence, observed problem, confidence, likely cause, priority, acceptance check and status |

Keep project paths, map names, coordinates, budgets, engine commands and named assets in the project records. Put renderer-specific recipes in optional supporting files. A skill should be usable without any previous screenshots or conversation history.

When parallel work is requested, assign separate regions or files, give one owner responsibility for the shared boundary and review the integrated build. For an independent review provide the brief, references and captures without suggesting a diagnosis.

## Suggested cross-scene trials

| Trial | Skills to exercise | Pass condition |
| --- | --- | --- |
| Extend a street around a corner into a courtyard | Map, capture, concepts, blockout, review, expand | Street width and grade survive the join. The courtyard is visible on approach and the return view retains the original landmarks. |
| Add a service room behind a corridor door | Map, capture, concepts, blockout, asset, contacts, lighting, review | The door clears the frame throughout its motion. The opening is valid from both rooms and the corridor control view stays consistent. |
| Reconstruct a workshop from two inconsistent photographs | References, camera fitting, blockout, review | Conflicting evidence is documented. Both views use one physical layout, with inferred details labeled separately. |

Promote a procedure to a standalone skill when its trigger, output and verification step are distinct and it works in a second setting. Keep one-off shader formulas, species presets, keyboard shortcuts and platform-specific commands as supporting recipes.

## Project evidence

- [Pool audit](../jungle/rebuild/POOL-BASELINE-AUDIT.md), [canopy rechecks](../jungle/rebuild/WRECK.md#wing-flight-deck-and-vegetation) and [reproducible viewer example](SCENE-QUALITY.md#build-an-interactive-comparison)
- [Extension brief](../jungle/reference/study/extensions/IMPLEMENTATION.md), [generation prompts](../jungle/reference/study/extensions/prompts.json) and [gallery](../jungle/reference/study/extensions/index.html)
- [Capture script](../jungle/rebuild/inspect.mjs)

- [Reference preparation](../jungle/reference/WORKFLOW.md)
- [Reconstruction and review process](../jungle/rebuild/PROCESS.md)
- [Technique selection and asset acceptance](../jungle/rebuild/TECHNIQUES.md)
- [Independent reviews](../jungle/rebuild/ART-REVIEW.md)
- [Backlog and verification record](../jungle/rebuild/BACKLOG.md)
- [Camera profiling](../jungle/rebuild/CAMERA-PERFORMANCE.md)

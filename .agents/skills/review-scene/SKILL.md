---
name: review-scene
description: Inspect rendered images, close-ups or motion against a visual target. Use for independent art reviews, focused audits, prioritized findings and verification of fixes.
---

# Review a 3D Scene

For accessible extensions the coordinator verifies the approach, seam, reveal and reverse route against the shared layout. Reviewers can explore the route in the live viewer. Mark any limitations. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

On macOS under Codex workspace-write, request sandbox_permissions="require_escalated" with a justification on the first command that launches installed Chrome, including headless Playwright and temporary scripts. Never probe Chrome inside the workspace sandbox or disable browser security. If access is denied or unavailable, report it and use existing captures, marking live inspection unverified.

## Set the scope

Respect user scope and exclusions. For independent visual reviews start from the assigned region and the full reference. Decide what deserves attention yourself. A targeted recheck may revisit your own earlier observations.

Read the [review protocol and assignment templates](references/protocol.md) when coordinating independent agents, running a second pass or handling several subjects. If acting as a reviewer, return your own assessment directly. Do not recruit another layer of reviewers.

## Read-only review assignments

For every round, including rechecks, assign exactly one [photorealism reviewer](references/protocol.md#photorealism-reviewer) for the complete set of views. Give that reviewer the specialist brief in place of the regional brief. Keep all other independent assignments open-ended and cover every region. All reviewers follow the same read-only rules. Copy the complete specialist brief into the photorealism assignment on every pass, including follow-ups. Check the per-subject camera record before accepting the report.

Include the [reviewer instructions](references/protocol.md#read-only-reviewers) in every assignment. Use the [independent brief](references/protocol.md#independent-review) for fresh regional reviewers. Read-only applies to the project. Reviewers may collect their own evidence and report findings in text. Only the main agent implements fixes or generates scene assets.

## Reference coverage in every review

Report missing angles and insufficient detail in writing, including on rechecks. Identify the source image, unresolved feature and perspective needed to reveal it. Distinguish missing evidence from a confirmed model defect. Only the main agent [selects replacement references before modeling](../prepare-references/SKILL.md#references-before-detail-modeling). On recheck compare each new reference with its anchor and corresponding render, then report whether the original gap is resolved.

## Compare actual images

1. Open the live scene and source. Inspect your region in context. Account for framing and exposure differences. If live access fails, disclose the limitation and request access.
2. Actively search for spatial inconsistencies from additional viewpoints you choose beyond the preset cameras. A crop or zoom alone preserves the viewpoint. Follow up ambiguous observations with tools of your choice before concluding. Explain what the additional views revealed or why access was limited. Separate observations from suspected causes. Flag uncertainty when evidence is insufficient.
3. The coordinator runs [marker navigation checks](../blockout-scene/references/navigation.md#browser-acceptance) separately from independent visual review, including for the first single-zone viewer. Require evidence of real clicks, camera changes and return before accepting the build.
4. For each issue identify the location, visible effect and confidence. Include supporting evidence, a possible cause if known and a visible pass condition. Report what works as well.
5. On a targeted recheck inspect the updated scene and classify your earlier findings. On a fresh review report observations independently. The coordinator tracks unresolved issues.

## Cross-location audit

Derive the location and view list from the active camera registry. Check it against the location records, which can lag implementation. For a requested baseline, inventory what creates each visible cue, which parts are shared, and which depend on local geometry or inputs. Compare lighting, spatial effects and dressing separately in every location. Rank findings by what the viewer loses at the intended distance. Include the decisive pose, confidence, a pass condition and the control that must stay unchanged.

Distinguish a hidden connection from absent geometry. Move below a support or sideways from an occluder, then trace the feature through motion. Withdraw unsupported diagnoses while retaining a valid readability issue. Separate findings from previous reviews, current live observations and code-only gaps. See the [pool audit](../../../jungle/rebuild/POOL-BASELINE-AUDIT.md).

## Time-of-day rechecks

For lighting changes, lock the camera and rendering settings. Set the scene clock explicitly after assets load. In Jungle, dispatch the hour slider input and capture noon (720 minutes), sunset (1080), night (1436) and noon again. Repeat a representative view in rain. Record the actual time, weather and pose with each capture. Check the restored frame for drift. Inspect local contrast across the boundary even when average frame brightness passes.

Follow the visible route when testing markers. Enter a remote zone through its first marker before selecting local views, for example station A before station C. See the [production actions test](../../../jungle/rebuild/checkActions.mjs). Keep diagnostic camera overrides separate from route acceptance.

If an obstruction hides the subject, record the missing evidence and move sideways or below it to establish contact. Compare matched rest, moving, paused and held frames. Reuse unchanged reference files and show only new comparisons or unresolved areas in progress updates.

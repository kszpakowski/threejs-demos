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

Include the [reviewer instructions](references/protocol.md#read-only-reviewers) in every assignment. Use the [independent brief](references/protocol.md#independent-review) for fresh reviewers. Read-only applies to the project. Reviewers may collect their own evidence and report findings in text. Only the main agent implements fixes or generates scene assets.

## Compare actual images

1. Open the live scene and source. Inspect your region in context. Account for framing and exposure differences. If live access fails, disclose the limitation and request access.
2. Actively search for spatial inconsistencies from additional viewpoints you choose beyond the preset cameras. A crop or zoom alone preserves the viewpoint. Follow up ambiguous observations with tools of your choice before concluding. Explain what the additional views revealed or why access was limited. Separate observations from suspected causes. Flag uncertainty when evidence is insufficient.
3. The coordinator handles formal navigation acceptance and technical tests separately from the independent visual review.
4. For each issue identify the location, visible effect and confidence. Include supporting evidence, a possible cause if known and a visible pass condition. Report what works as well.
5. On a targeted recheck inspect the updated scene and classify your earlier findings. On a fresh review report observations independently. The coordinator tracks unresolved issues.

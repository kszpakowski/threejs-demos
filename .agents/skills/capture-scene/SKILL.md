---
name: capture-scene
description: Produce comparable renders, inspection crops or a versioned gallery from a live 3D scene. Use for visual baselines, regression captures and false or stale screenshot diagnosis.
---

# Capture a 3D Scene

For each public camera, verify [camera clearance](../blockout-scene/references/navigation.md#camera-clearance). Capture the extremes of drag and zoom, travel from those positions, the closest approach and a mid-flight reversal. Check the rendered scene actually moves with the controls.

For the first blockout and integrated viewer, run [marker navigation checks](../blockout-scene/references/navigation.md#browser-acceptance) in the normal UI. Capture the initial buttons, changed views and return separately from clean reference comparisons.

For extensions capture a time-ordered sequence through the live controls with motion enabled in both directions. Include the approach, either side of the seam, narrowest point, reveal, return and a prior control. Record timestamps and mode. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

On macOS under Codex workspace-write, request sandbox_permissions="require_escalated" with a justification on the first command that launches installed Chrome, including headless Playwright and temporary scripts. Never probe Chrome inside the workspace sandbox or disable browser security. If access is denied or unavailable, report it and use existing captures, marking live inspection unverified.

## Freeze the experiment

Resolve the active build, target renderer, viewport, drawing buffer scale, aspect, seed, camera pose, controlled time, exposure and effect flags. Give each run a fresh revision. Keep calibrated shots separate from temporary inspection lenses. Retain the original and the previous accepted build.

1. Validate requested shot and crop IDs before writing. Assert the live selection, framing and stage after navigation. A fallback to a default view invalidates the comparison.
2. Await successful asset loading and decoding, material readiness, a completed render after the last change and an error-free shader log. Network idle alone cannot establish readiness. Distinguish pending assets from failed ones. Reject incomplete evidence and report exact errors.
3. Save matched full frames, proxy and detailed stages as applicable. Derive crops in original normalized image coordinates and preserve field of view with an off-axis projection. For an inspection orbit give the new pose its own ID.
4. For a feature toggle, freeze time, capture A, disable it, wait for the next completed draw, capture B, restore it and capture A again. Confirm the expected difference and recovery within renderer-specific tolerance. For animation check play, pause stability and repeatable reset.
5. Write a manifest with the settings above, frame and source IDs, crop rectangles, file paths and exceptions. Verify every image decodes in the built gallery and links to the intended revision. A passing capture test still requires visual inspection.

When adding camera IDs, check direct URLs, controls, overlay sources, proxy mode, automated capture and built asset paths together. Derive expected projection counts from the camera and crop registries while separately asserting the original IDs still exist. Save the pose and reference ID with each revision. Mark superseded frames when reframing a shot.

Reviewers actively explore beyond the preset cameras from additional positions of their choice and investigate ambiguous observations. Identify these exploratory views separately from matched captures and describe what they revealed. Reviewers may capture frames, make crops and inspect available channels in isolated temporary workspaces. Keep the shared baseline unchanged. The coordinator handles asset creation and corrections under the [review protocol](../review-scene/references/protocol.md).

## Matched evidence

Store separate files for the baseline, each candidate and the restored control. Include the revision, camera, clock, weather and animation time in the record. A clean noon capture after rain must not overwrite the initial noon frame used to test drift. A commit ID alone is insufficient for a dirty working tree.

For Jungle use the [asset readiness helper](../../../jungle/rebuild/waitForAssets.mjs), verify the selected shot and wait for a completed draw after each input. A visible loader timeout occurs after launch. Record the stage and, if appropriate, try the [Metal renderer](../../../jungle/rebuild/browser.mjs) with the same renderer on both sides. Inspect labeled crops against the full image, especially left and right boundaries.

Use [compare-scene](../compare-scene/SKILL.md) to package matched revisions. Label unmatched controls, diagnostic angles and sampled motion frames separately.

## Independent check

Verify capture integrity separately from independent art review. Check IDs, reference pairing, revisions and a toggle round trip. Give visual reviewers the live URL, reference and assigned region. Provide verified captures as supplementary evidence. Label archived evidence if rendering is unavailable.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

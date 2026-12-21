---
name: capture-scene
description: Produce comparable renders, inspection crops or a versioned gallery from a live 3D scene. Use for visual baselines, regression captures and false or stale screenshot diagnosis.
---

# Capture a 3D Scene

For extensions capture a time-ordered sequence through the live controls with motion enabled in both directions. Include the approach, either side of the seam, narrowest point, reveal, return and a prior control. Record timestamps and mode. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

## Freeze the experiment

Resolve the active build, target renderer, viewport, drawing buffer scale, aspect, seed, camera pose, controlled time, exposure and effect flags. Give each run a fresh revision. Keep calibrated shots separate from temporary inspection lenses. Retain the original and the previous accepted build.

1. Validate requested shot and crop IDs before writing. Assert the live selection, framing and stage after navigation. A fallback to a default view invalidates the comparison.
2. Await successful asset loading and decoding, material readiness, a completed render after the last change and an error-free shader log. Network idle alone cannot establish readiness. Distinguish pending assets from failed ones. Reject incomplete evidence and report exact errors.
3. Save matched full frames, proxy and detailed stages as applicable. Derive crops in original normalized image coordinates and preserve field of view with an off-axis projection. For an inspection orbit give the new pose its own ID.
4. For a feature toggle, freeze time, capture A, disable it, wait for the next completed draw, capture B, restore it and capture A again. Confirm the expected difference and recovery within renderer-specific tolerance. For animation check play, pause stability and repeatable reset.
5. Write a manifest with the settings above, frame and source IDs, crop rectangles, file paths and exceptions. Verify every image decodes in the built gallery and links to the intended revision. A passing capture test still requires visual inspection.

When adding camera IDs, check direct URLs, controls, overlay sources, proxy mode, automated capture and built asset paths together. Derive expected projection counts from the camera and crop registries while separately asserting the original IDs still exist. Save the pose and reference ID with each revision. Mark superseded frames when reframing a shot.

When a review needs missing channel previews, send the evidence request to the coordinator. Keep the capture baseline unchanged. The coordinator can use [author-material](../author-material/SKILL.md) to evaluate reuse, procedural baking or generated texture sources. Reviewers only recommend changes under the [read-only review protocol](../review-scene/references/protocol.md).

## Independent check

Assign capture integrity separately from art review. Ask the verifier to check IDs, reference pairing, revisions and a toggle round trip. Give the visual reviewer only verified pairs and one control. If rendering is unavailable, identify archived evidence explicitly.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

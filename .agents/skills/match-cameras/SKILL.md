---
name: match-cameras
description: Fit camera poses, fields of view and detail framing to photographs or sequence frames in a single 3D scene. Use to separate composition errors from asset errors.
---

# Match 3D Cameras

Pair every interactive pose with [movement limits and verified routes](../blockout-scene/references/navigation.md#camera-clearance). Preserve calibrated framing while enforcing clearance during manual control, transitions and interruptions.

Reference edits describe the source footage. For connected gameplay cameras map a clear route around barriers or open the intended passage during blockout. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Use the original uncropped frames for pose fitting. Inspect metadata, lens distortion, rotation, aspect and letterboxing. Keep restored crops linked to their source rectangle.

1. Label stable near, middle and far landmarks in normalized image coordinates from the top left. Track shared identities, visible contact lines and occlusion order. Exclude moving features.
2. Establish scale from a known dimension if available. Otherwise declare a provisional scale. Fit the horizon and roll, then camera position and field of view using the relative spacing of near and far features. Refine orientation and lens together. Record field of view convention, units and uncertainty.
3. Reproject landmarks in neighboring shots. Compare residuals as fractions of image size. Investigate lens, pose or crop when errors are coherent across the frame. Investigate model shape for local errors. Use a held-out landmark or additional view to detect overfitting.
4. Save accepted full poses. Derive a detail view by projection offset, preserving perspective. Split the shot list at cuts. Never interpolate a flight through an unobserved barrier. Preserve one physically consistent layout when synthetic frames disagree.

## Independent check

Give a reviewer the projected landmarks and matched pairs. Ask which errors repeat across views and whether parallax supports the proposed translation. Recheck a held-out view after changing a pose.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

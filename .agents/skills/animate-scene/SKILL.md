---
name: animate-scene
description: Implement or debug ambient motion, articulated assets, simulated structures or agent behavior. Use for animation drift, collision, irregular playback and repeatable resets.
---

# Animate a 3D Scene

Move the production camera along a continuous route in both directions. Preserve pose when redirecting during a turn. Check the near plane and test reset, reduced motion and direct loads separately. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Identify drivers, responders, attachment frames, collision surfaces, time units and a stable rest pose. Choose keyframes for authored motion, procedural motion for variation and simulation for coupled responses.

1. Separate scene elapsed time from fixed physics steps. Bound catch-up work and document any skipped simulation time. Reset clocks after suspension. Preserve fractional refresh time for slower dependent passes.
2. Apply constraints in dependency order. Anchor motion at supports, vary phase by stable object identity and sample shared forces coherently across adjacent parts. Use rest coordinates for attached textures and shared deformation for shadows, depth and mirrors.
3. Capture rest, mid-cycle, extremes and return. Test play, pause, resume, deterministic seek, reset and slow frames. Check time-based movement across frame rates and variable intervals. Test reduced motion behavior where relevant.
4. For reported intersections identify participants and timestamp. Use broad bounds before triangle or swept tests. Retain the failing instant and sample neighboring cycles. State tested time span and sampling limits. Do not infer continuous collision freedom from isolated frames.

If glints slide over a moving surface, check rest coordinates first. If breakup is still missing, identify the required surface masks. The coordinator can use [author-material](../author-material/SKILL.md) to evaluate reuse, procedural baking or generated texture sources. Reviewers only recommend changes under the [read-only review protocol](../review-scene/references/protocol.md).

## Independent check

Give the motion reviewer a timed sequence and the intended behavior. Ask them to identify a visible failure time and affected support. Assign an independent timing check when slow frames are implicated. Compare the corrected sequence at matching phases.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

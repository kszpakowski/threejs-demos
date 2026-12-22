---
name: light-scene
description: Calibrate illumination, exposure, shadows, fog and indirect light across a 3D location or transition. Use when lighting or depth readability differs from the intended mood.
---

# Light a 3D Scene

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Identify the target time, weather, key direction, shadow softness, ambient tint and depth cues. Choose a bright control, a shaded subject and a transition. Lock camera, time, material settings and exposure for each comparison.

1. Verify output color space, tone mapping and texture decoding. Use neutral surfaces to separate material errors from missing illumination.
2. Establish key direction and large-scale contrast. Balance direct light against sky visibility and bounce. Check contact shadows for bias, leaks and missing casters before increasing occlusion.
3. Inspect local exposure in sheltered and open areas. Preserve intentional darkness. Check translucent silhouettes, reflected light and the horizon before adding fog or shafts. Verify the scene with each expensive effect isolated.
4. Compare the final approach and reverse view with identical camera settings. Check for clipped highlights, lost silhouettes, abrupt lighting boundaries and temporal instability. Report the changed lighting controls and measured cost when available.

At a region boundary verify shadow coverage and texel density, indirect light sampling and the extent of existing atmospheric effects. Check the old view after moving or resizing those systems. For localized haze compare near details, midground silhouettes and distant contrast at equal exposure. Inspect the return direction and watch for doubled fog where passes overlap.

If a highlight fails on one surface under otherwise correct light, isolate roughness and normal response before adjusting global exposure. The coordinator can use [author-material](../author-material/SKILL.md) to evaluate reuse, procedural baking or generated texture sources. Reviewers only recommend changes under the [read-only review protocol](../review-scene/references/protocol.md).

## Independent check

Give a reviewer the reference and matched full render, plus crops of a bright and dark material. Ask them to rank contrast and color errors independently. Return a fixed-exposure comparison after the correction, including the protected dark region.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

## Daylight across connected spaces

Trace each contribution from source to final frame. Inventory scene lights separately from shader terms such as `totalEmissiveRadiance`, additive `outgoingLight`, unlit materials, reflection textures and baked highlights. A final color grade can darken an image while leaving a daylight stripe or glint visible at midnight. Separate intentional lamps, instruments and loading previews from simulated daylight.

In Jungle, use the [weather controls](../../../jungle/rebuild/weather.js) as the common source. Use `climate.daylight` for diffuse fill and `climate.beam` for direct sun visibility. Check directional alignment separately. For local lights, use `onDaylight` to initialize late-loaded groups and recompute from immutable colors and intensities. Avoid cumulative multiplication. Retain the renderer's lighting and shadows on exterior foliage even when it shares a material with interior objects. Avoid tinting live reflections twice.

Inspect through openings in both directions. Compare the nearest foliage, sill, interior wall and an outdoor control. At a cave, include the opening, shaded rock, wet edge and pool. Keep artificial sources recognizable and check that motion continues after a lighting change. Record unverified shader contributions separately from visible defects.

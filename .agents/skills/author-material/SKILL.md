---
name: author-material
description: Design or repair PBR and procedural materials, generate aligned texture maps, projection, wear and shading on existing 3D geometry.
---

# Author a 3D Material

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Before authoring details in each iteration, check [detail reference coverage](../prepare-references/SKILL.md#references-before-detail-modeling). Wait for the main agent to generate and verify any missing views before changing the affected detail.

Use a neutral render to isolate geometry problems first. Gather a material crop, physical scale, expected finish and lighting reference. Inspect existing material families and target renderer conventions before adding maps.

## Select the source

Before prompting an image generator, [collect and inspect references](../prepare-references/SKILL.md#references-before-generation). Record the crop, physical grain size, wear pattern and which lighting effects to exclude from base color.

The coordinator checks the nearest reference crop against existing maps. For missing detail, choose a reproducible procedural bake for correlated height, tangent normals and roughness, or use the imagegen skill when available for an original seamless, evenly lit color source. Derive related channels in registration. Keep physical scale and orientation fixed. Record which files were generated, reused or derived, the generator or prompt, and the consuming shader inputs. Distinguish runtime shading from newly produced maps.

Review subagents work read-only. They can recommend these options with a crop, missing property and visible acceptance test. Only the coordinator initiates generation or baking. Follow the [review protocol](../review-scene/references/protocol.md).

## Validate the material

- Choose base color without baked directional lighting, roughness for highlight spread and metalness by surface composition. Check color transforms for color images and linear sampling for data. Record packed channels, tangent handedness, normal orientation, tiling and scale.
- Use normals for small relief, displacement for geometry changes with sufficient tessellation and opacity masks for cutouts. Validate matching displacement and coverage in shadow, depth and reflection passes. Avoid multiplying the same occlusion twice.
- If generating a map set, use one registered source for related maps. Check alignment on distinctive features, lighting leakage, borders and mip levels. Label inferred properties. Use a constant value where variation has no supporting evidence.
- Anchor wear to plausible causes such as exposure, curvature, use or moisture. Use stable local or rest coordinates on moving assets. Reserve world-space masks for effects fixed in the world.
- Compare a neutral light sweep and final lighting at fixed exposure. Inspect grazing angles, repetition, channel toggles, shimmer and memory. Save settings, map provenance and a lower-cost option when needed.

## Independent check

Ask one reviewer to compare the reference crop and matched final material. Give a technical reviewer isolated channel previews when the cause is ambiguous. Change one channel family per trial and keep the silhouette and exposure fixed.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

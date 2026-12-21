---
name: inspect-closeup
description: Inspect details in a running 3D scene against reference regions and report visible discrepancies.
---

# Inspect a close-up

As a reviewer, open the live scene yourself. Select useful views and make your own captures or crops in a private temporary directory. Measurements, diagnostic views and observation probes are optional. Never edit the project, try fixes, create replacement assets or delegate. Return findings in text. Follow the [review protocol](../review-scene/references/protocol.md#read-only-reviewers).

- Start with the full reference and your region. Locate it in the viewer. Actively look for spatial inconsistencies. Move the camera to additional positions of your own choosing beyond the presets to see how relative positions and occlusions change. Investigate ambiguous details before reporting. Describe the added views, what you learned and any limitations. Note mismatches in scale, perspective, exposure or motion. The following techniques are available as needed.
- If the reference leaves a feature hidden or too small to resolve, report the missing angle or close-up in every round. A new render only documents the model. The main agent must [generate and verify the missing view](../prepare-references/SKILL.md#references-before-detail-modeling) before modeling that detail.
- For geometry, trace the silhouette, scale, support, intersections, seams and depth order. Check whether a suspected gap persists in the second view. Use supplied neutral or wireframe studies when available.
- For material, compare highlight width and breakup, roughness, wet boundaries, grain direction and repetition. Use supplied channel previews and light sweeps to separate shape, shading and lighting. Recommend [author-material](../author-material/SKILL.md) for missing aligned maps or imagegen for an original color source when justified. Only the coordinator generates them.
- Return findings with revision, view, location, observed difference and confidence. State which areas remain unverified. Only a returning reviewer doing a targeted recheck classifies prior issues.

---
name: inspect-closeup
description: Independently assess supplied detail crops against references for contact, geometry and material realism. Read-only review for each 3D iteration.
---

# Inspect a close-up

As a reviewer, inspect only supplied evidence. Return text only. Never edit files, generate code, images, maps or assets, make crops, run captures or recruit agents. Request missing evidence from the main agent. Follow the [review protocol](../review-scene/references/protocol.md#read-only-reviewers).

- Start with the full frame and its reference. Identify the same landmark in both crops and an adjacent or reverse view. Note mismatched scale, perspective, exposure or motion. State which judgments are unreliable.
- For geometry, trace the silhouette, scale, support, intersections, seams and depth order. Check whether a suspected gap persists in the second view. Use supplied neutral or wireframe studies when available.
- For material, compare highlight width and breakup, roughness, wet boundaries, grain direction and repetition. Use supplied channel previews and light sweeps to separate shape, shading and lighting. Recommend [author-material](../author-material/SKILL.md) for missing aligned maps or imagegen for an original color source when justified. Only the coordinator generates them.
- Return ranked findings by issue ID. Give the revision, image and location, observed difference, confidence, a test distinguishing possible causes and a visible pass condition. Protect one successful detail. On recheck classify each prior issue and inspect the unchanged control for regressions. Use unverified when evidence is missing.

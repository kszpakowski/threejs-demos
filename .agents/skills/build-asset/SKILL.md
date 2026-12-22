---
name: build-asset
description: Create, import or procedurally model an individual 3D asset against a proxy, reference or existing environment. Use for silhouette, proportions, topology and integration.
---

# Build a 3D Asset

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Write a short asset brief with reference and crop IDs, intended scale, closest camera distance, pivot, bounding volume, interfaces, motion and cost. Identify inferred surfaces. Before modeling or revising any detail in each iteration, verify that the brief includes [the required views](../prepare-references/SKILL.md#references-before-detail-modeling). If the shape, connection or finish is unclear, stop that detail until the main agent sources and verifies the missing reference. Use the verified image for construction and comparison.

1. Choose native primitives for dimensions, procedural construction for controlled variation or a sourced mesh for shape complexity. Check provenance and available permissions before using external services.
2. Keep the proxy switchable. Match the silhouette, important voids and cross sections with a neutral surface. Vary width, taper, bevel and joint profiles from evidence. Spend vertices where curvature affects the nearest allowed view.
3. Validate orientation, units, transforms, UV conventions, normals, seams, support points and collision if applicable. Fit attachments before surface polish. Reuse shared pivots and boundaries.
4. Integrate the model, materials and required passes. Instance repeated parts where appropriate. Preserve independently animated parts. Check shadow, reflection and depth silhouettes and any lower-detail transition. Return the asset path, dimensions, attachment points, before and after frames and measured cost if available.

When the silhouette matches but a close-up reads as plastic or faceted, separate missing relief from shading before adding subdivisions. The coordinator can use [author-material](../author-material/SKILL.md) to evaluate reuse, procedural baking or generated texture sources. Reviewers only recommend changes under the [read-only review protocol](../review-scene/references/protocol.md).

## Independent check

For recurring problems with contours, glazing, fabric, branching roots or reusable attachments, consult [model refinement techniques](references/model-refinement.md). Choose the technique from the visible failure and the available reference angles.

For a group of assets assign one builder per independent model. Assign a separate reviewer the source crop, proxy and neutral render. Ask them to identify a shape error that would still be visible without textures. Recheck the finished model in its surrounding scene.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

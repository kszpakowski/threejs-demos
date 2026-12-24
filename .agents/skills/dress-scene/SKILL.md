---
name: dress-scene
description: Populate a scene with props, vegetation, surface debris, wear or procedural scatter. Use to address empty areas, repetition and implausible placement.
---

# Dress a 3D Scene

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Before authoring details in each iteration, check [detail reference coverage](../prepare-references/SKILL.md#references-before-detail-modeling). Wait for the main agent to source and verify any missing views before changing the affected detail.

Read use patterns before filling space. Identify the focal silhouette, negative space, traffic, access, maintenance, environmental exposure and what should remain undisturbed. Distinguish required details from optional storytelling and recorded exclusions.

1. Map density and exclusion zones from actual geometry, slope, reachable surfaces, visible approaches and clearance. Reserve space for moving objects and cameras.
2. Place defining clusters first. Use minimum-distance sampling for separation, local groups for related objects and sparse outliers. Vary orientation, scale and age within plausible ranges. Choose one coherent object family per anchor. Keep neighboring objects separately supported.
3. Seed each region and family independently. Preserve stable IDs and unchanged placements when a neighboring area expands. Use instancing and spatial batches where compatible.
4. Probe contact on the final support. Check local shadows, accidental alignment, obvious repeats, occlusion and pop-in from a moving view. Compare the same shot with dressing disabled. Remove details that obscure the intended read.

For critical views, test a bundle of sightlines from each lens to the edges and center of required features. A clear camera position can still face an intervening trunk or prop. Account for the full transformed size, wind range and existing scatter. Retain intentional framing. Prefer local placement changes that survive a reverse view over hiding individual objects for one pose.

When repeated assets share implausibly uniform wear, foliage cutouts or deposits, check the source maps at the nearest view. The coordinator can use [author-material](../author-material/SKILL.md) to evaluate reuse, procedural baking or generated texture sources. Reviewers only recommend changes under the [read-only review protocol](../review-scene/references/protocol.md).

## Growth on irregular supports

Sample the actual deformed surface or the same parameterization used to build it. On a tube, select a longitudinal station and find the vertex facing the desired growth direction in the same coordinate space. Hang trailing stems from below and place upright clusters on exposed faces. For tapered panels sample the local chord, height and thickness. Confirm the contact from below and across the support.

Preserve prior seeded placement by appending local clusters after existing draws or giving them an independent stream. Reuse existing instance batches. Vary density by surface exposure and maintain a readable gap near focal features. Check wind extremes, reverse views and travel bounds. See the [canopy planting](../../../jungle/rebuild/wreckForest.js) and [clearance test](../../../jungle/rebuild/checkWreck.mjs).

## Independent check

Assign one reviewer the task of finding repeated patterns and another the task of tracing the usable path when both matter. Ask for locations and evidence before accepting extra props. Verify the corrected local cluster and the full composition.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

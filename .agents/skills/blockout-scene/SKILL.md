---
name: blockout-scene
description: Construct or revise an editable 3D proxy layout before detailed asset work. Use for testing composition, spatial continuity and camera clearances.
---

# Block Out a 3D Scene

For a new location, first open the three original concept images and verify their provenance under [concepts before blockout](../prepare-references/SKILL.md#concepts-before-blockout). If absent or derived from the new scene, [collect visual references](../prepare-references/SKILL.md#references-before-generation) before prompting for independent concepts. Do not create a temporary proxy to guide generation. Derive the massing, openings and viewpoints from the checked images. Keep subsequent proxy captures separate.

Open the existing boundary and attach the proxy to the same scene. Test through the real controls both ways. Inspect the seam from the side and measure eye and near-plane clearance before detailing. Resolve blocked passages in geometry or routing. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Set units, reference landmarks, known dimensions and a provisional camera set. When image-derived, use [match-cameras](../match-cameras/SKILL.md) for uncertain poses.

1. Establish ground levels, voids, major masses, horizon and near occluders. Use named, replaceable groups and neutral materials. Share curves, datums and support transforms between proxy and detailed versions.
2. Place the same objects in all shots. Measure projected landmark spacing, negative space and depth order. If a mismatch appears in every stage, check layout and lens before editing final assets.
3. Walk or sample the intended route and reverse it. Verify turning clearance, headroom, grade and contact at joins. Distinguish geometric continuity from actual collision or navigation tests.
4. Reserve the intended camera envelope. Test the widest viewport and a low oblique inspection near boundaries. Save accepted anchors and residual errors. Keep the proxy available for later comparison.
5. When building a new location, implement the entry, local destinations and return through the existing navigation controls at proxy stage. Use the project navigation guide. Check visible destinations from both sides and reserve anchors for object actions. Keep inspection cameras separate.

Review the same proxy twice when extending an existing world. Isolate the masses to judge projected spacing, then restore surrounding terrain and dressing to expose blocked views. Share an origin, axes, support coordinates and attachment equations between the proxy and final builders. After a dimension changes, recheck every dependent fixture and the proxy.

Sample both directions of camera travel between regions. If a straight segment intersects scenery, use waypoints on the accessible route. Test the near plane at turns and check geometry between samples with segment intersections.

## Independent check

Give one reviewer the original and proxy frames with no detail pass. Ask for the largest silhouette error and the least credible connection. Give a route reviewer start and destination only. Recheck both after structural corrections before splitting work by asset.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

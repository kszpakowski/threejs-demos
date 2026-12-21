---
name: map-scene
description: Survey an existing scene before changing its extent or integrating assets. Use to locate boundaries, units, dependencies, supports and camera or traversal constraints.
---

# Map a 3D Scene

For a first scene or new location, keep the initial map textual and [classify the location](../prepare-references/SKILL.md#decide-what-is-real). Continue with [web photo research](../prepare-references/SKILL.md#references-before-generation) even when supplied media cover the site. Verify [three documented viewpoints](../prepare-references/SKILL.md#before-handing-off-to-blockout) before creating geometry or camera rigs.

For a new location, survey only the existing scene and describe the proposed route and dimensions in words. Hand these constraints to [prepare-references](../prepare-references/SKILL.md#concepts-before-blockout) for reference selection before creating any new proxy, mesh or camera rig.

Map the live scene root, old caps, actual boundary vertices, water height and free cross-section along both directions. Record a feasible path and the first shared sightline before choosing destination cameras. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Trace the actual entry point to the running scene, including scene variants, generation seeds and parent transforms. Identify authoritative sources for geometry, placement, collision, lighting and camera definitions. Use existing tools or read-only probes before proposing edits.

- Record axis conventions, world origin, unit assumptions and at least one verifiable dimension. Transform local anchors into the same space before measuring.
- Trace a route in both directions. Distinguish an open edge, a hidden continuation, a background silhouette and a collision boundary. Inspect oblique views and the space behind occluders.
- For the first scene and each extension, plan [public camera markers](../blockout-scene/references/navigation.md) in words. Identify A, B and C, destination labels, world landmarks for anchors and the return from each view. Include zone entries, object actions and existing links. Finalize poses only after checking concepts.
- For each candidate join record owner, point, heading, usable width, height, slope, neighboring surfaces, route purpose, visibility and protected views. Include shared dependencies such as baked lighting, visibility cells, random sequences and streaming regions.
- Return a compact map or table identifying measured, inferred and unknown values. Give a control view and the next diagnostic for any critical unknown. Leave construction to a separate change.

## Inspect the space behind the boundary

Measure the final generated cross section including shoulder vertices, transforms and winding. A sampled loop can end short of a nominal design distance. Keep the actual edge available to the next mesh. Inspect background shells, displaced surfaces, procedural populations and opaque caps in the future volume. Note which can be lowered, relocated or replaced without changing unrelated seeds.

Check shadow coverage, indirect light grids, effect bounds and capture tools at both ends of the route. Record world-to-grid transforms and consumers together so a resized lighting volume cannot leave sampling on its old scale.

## Independent check

Give a reviewer the route endpoints and the original views. Ask them to trace connections in reverse and identify any claimed passage supported only by a screen-space overlap. Resolve disagreement with a section cut or world-coordinate probe.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

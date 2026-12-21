---
name: expand-scene
description: Extend an existing 3D world, propose adjacent locations, plan consistent views of a chosen region or coordinate construction and integration across a boundary.
---

# Expand a 3D World

## Design every new location first

After surveying the existing boundary, follow [concepts before blockout](../prepare-references/SKILL.md#concepts-before-blockout). Verify the [source log and three views appropriate to the location](../prepare-references/SKILL.md#before-handing-off-to-blockout) before any new geometry or camera blockout. Keep the references independent of destination renders and use them throughout review. If the set is incomplete, finish it before starting construction.

## Connected locations

Build every accessible extension in the existing world, as with the station and terraces. Use one coordinate system, one live scene and shared depth for the main camera. Separate meshes, local lights, reflection passes and streamed groups are fine. Match adjoining edges and water levels, open the old boundary and keep both sides visible wherever sightlines cross it. Reserve detached scenes, fades, cuts and teleports for explicit user requests. A hidden bend still needs traversable geometry.

At planning time name the approach, seam, first reveal and reverse path. At blockout and after integration drive the production camera both ways with motion enabled. Sample the eye and near plane through tight sections. If blocked, reshape the opening or route before detailing. Save intermediate frames, a side inspection of the join, an unchanged control and a regression test. Check redirection, return and marker behavior separately. A working URL or endpoint comparison alone cannot establish continuity. Direct loads, reset, still capture and reduced motion may place the camera immediately.

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

Resume at the current decision. Preserve proposal numbers, approved options, postponed ideas, explicit exclusions and inspirations. Keep location IDs separate from camera IDs. If asked only for ideas, references or planning, stop at that deliverable.

## Confirm the destination

Look for a location index or implementation brief before opening a gallery. Match the user's latest destination to its ID, physical entry and specific source files. A view number can also be the ID of an unrelated region. If the destination and named reference set conflict, check the project records. When the intended destination is still unclear, ask one focused question before editing or distributing work. Inspect shared infrastructure while waiting.

Write a short scope line such as “Region [ID] via [entry], sources [files], preserve [other regions].” Include it in each assignment. If the user changes regions, stop obsolete work, separate your provisional changes from concurrent edits and verify the restored boundary before reusing shared infrastructure.

## Discover and choose

- Follow [map-scene](../map-scene/SKILL.md) to identify the active build, scale, landmarks, real mesh boundaries and concealed terrain. Compare fresh views with the strongest sources. Mark archival images. Describe left and right from a named camera.
- For an open design question, propose distinct numbered directions. For each give the existing view, transition, first visible feature, reveal, endpoint, effect on the original composition and assumptions. Recommend a connected route. When the user reserves selection, wait at that stage. Reuse an existing choice without reopening it.
- Before drafting any image prompt, [collect and inspect references](../prepare-references/SKILL.md#references-before-generation). Record the evidence for the composition, scale, materials and light even when the user requests generation directly.
- Follow [prepare-references](../prepare-references/SKILL.md) for missing views or a camera GIF. Sketch entrances, exits, elevation changes, stable landmarks and light. For real places search for photos first and restrict synthesis to unresolved details. For invented views use the approved wide image. Check approach, side and return parallax. Preserve prompts, parent files, camera notes and the gallery. Treat inferred details as provisional.

At a new boundary compare the inherited surfaces with close references and flag material families missing from the existing library. The coordinator can use [author-material](../author-material/SKILL.md) to evaluate reuse, procedural baking or generated texture sources. Reviewers only recommend changes under the [read-only review protocol](../review-scene/references/protocol.md).

## Build the selected extension

1. Freeze old views and capture an unchanged control. Define shared dimensions, position, tangent, elevation, materials, access, visibility and performance constraints at the join. Assign one owner for shared boundaries, seeds, cameras and registration.
2. Follow [blockout-scene](../blockout-scene/SKILL.md). Add inspection cameras without shifting the baseline. Verify an unbroken route. A distant continuation suffices only for inaccessible scenery. Review the proxy before authoring detail. Before the first detail pass and every revision, the main agent must [source and verify missing detail views](../prepare-references/SKILL.md#references-before-detail-modeling) before assigning or starting the affected work.
3. Implement navigation for every new accessible location during blockout. Read the project navigation guide and register one main entry, local views and a return route in the live viewer. For zone navigation expose only the entry of each inactive zone and all other local views in the selected zone. Attach any actions to their objects with distinct, labeled controls. Preserve existing links and shortcuts.
4. Split independent subjects by asset or region. Use the [assignment and review protocol](../review-scene/references/protocol.md). Give each builder a crop, scale, support points, file ownership, allowed changes and acceptance test. Keep shared systems with the integrator. Only invoke the relevant modeling, contact, material, dressing, lighting or animation procedures.
5. Merge changes in dependency order. Check shared seams after each integration and the combined build after concurrent work. Capture both directions, the approach in motion, the nearest legal close-up and old views at their original settings. Measure cost when visibility or simulation load changes.
6. Verify the integrated location through the public controls. Enter from an existing area, visit a local view, trigger any actions and return. Check zone visibility after each selection and on direct load. Add regression coverage and record the tested route. Treat an unreachable location or missing return as incomplete.
7. Complete the recheck in [iterate-scene](../iterate-scene/SKILL.md) with returning reporters or fresh independent reviewers. Verify an unrelated control. Record open issues, accepted deviations, files, tests and the next boundary. Avoid expanding into deferred regions.

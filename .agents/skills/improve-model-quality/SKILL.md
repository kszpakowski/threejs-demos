---
name: improve-model-quality
description: Improve project quality in the Three.js catalog and Jungle. Use for requests to refine models, work through the lowest scores, improve close-up realism or continue a batch of assets with iterative visual review.
---

# Improve model quality

Start in the repository root. Read [model workflow](../../../docs/3D-MODELS.md) and [iterate-scene](../iterate-scene/SKILL.md). Preserve unrelated edits and record the starting revision. Use the user's model list or rank current defaults with `node catalog/checkExport.mjs`. Its printed table covers flagged entries only. To rank the entire inventory, run:

```sh
node --input-type=module <<'JS'
import {models,createModel,disposeModel} from '@jungle/three-assets'
import {assess} from './catalog/quality.js'
console.table(Object.keys(models).map(id=>{
  const model=createModel(id)
  const {score,photo,visual,technical}=assess(model)
  disposeModel(model)
  return {id,score,photo,visual,technical}
}).sort((a,b)=>(a.score??-1)-(b.score??-1)))
JS
```

A missing score calls for a review. For ties keep registry order. Freeze the chosen batch across iterations. Check the latest report for open findings and downstream assemblies. Trace each ID through the package and Jungle consumers. Some props are nested in larger exports. Some catalog entries have only a scene-specific counterpart. Distinguish those explicitly.

1. Establish the baseline with [audit-model-quality](../audit-model-quality/SKILL.md). Obtain real photos for each subject, inspect them, and record source links, usable angles and inferred details. Map each issue to a visible acceptance condition.
2. Follow [build-asset](../build-asset/SKILL.md). Improve silhouettes, contacts and articulation first. Preserve stable IDs, units, seeds, scene anchors and animation pivots. Use portable PBR maps for surface detail. Keep repeated scene geometry within budget and measure any increased cost. Track source vertices and rendered triangles separately. Recheck parent assemblies, scene-specific anchors and moving parts. Refresh the affected gallery previews and compare the displayed default scores with the browser exports. Record any difference from Node measurements, especially for canvas textures.
3. After each pass audit changed exports and scene consumers again. Record actual votes, score and unresolved issues before the next change. Keep the rubric fixed. Resolve defects visible at scene scale even when the overall target passes. Repeat where a concrete improvement is supported by evidence.
4. Version changed generators consistently with package metadata and the lockfile. Preserve earlier catalog preset keys and import paths. Carry over unchanged reviews only with documented scope. Run the tests from the audit skill and update English documentation. Report remaining defects and distinguish overall scores from photorealism. Merge and push only when authorized.

## Prove the shape before polishing

Use the [geometry and material techniques](../build-asset/references/model-refinement.md) that address the observed mismatch. For each pass record the photo landmarks, the failing angle, the proposed correction and a visible pass condition. Collect the [specialist camera record](../review-scene/references/protocol.md#photorealism-reviewer) before publishing scores. If one reviewer still sees a proportion error, reproduce the disputed angle and compare it with a matched reference before accepting the outline.

For each asset choose real photographs showing comparable poses and at least two useful directions. Mark primary landmarks and record two proportion or attachment checks. Use the [shape review](../../../docs/3D-MODELS.md#shape-review) on the current GLB before committing to its existing topology. Rebuild the outline if its major masses, cross sections or negative spaces disagree. An older mesh, even one rated above target, is a hypothesis.

Capture the revised form in neutral lighting and as a silhouette alongside the finished export. Carry a failed or uncertain shape finding into the next pass regardless of score. Ask for explicit independent shape verdicts and store the evidence. Revisit the source from a matching angle before deciding whether a disagreement comes from perspective. Disclose any unresolved shape failure separately from the numerical result.

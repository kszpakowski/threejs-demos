# Focused assignments and visual review

Use subagents when requested or authorized for the current task and available. Respect the user's preferred number, scope and review depth. For a small correction a single focused reviewer may suffice. When working solo, separate implementation and inspection, apply the same evidence checks and identify the review as your own.

## Read-only reviewers

Copy this instruction into every review and recheck brief so isolated reviewers receive it too.

> Inspect only supplied images, maps, code and measurements. Return text findings only. Do not generate content, run generators or captures, make crops, edit files or delegate. Request missing evidence from the coordinator. If a surface mismatch survives a geometry and lighting check, recommend the relevant capability of [author-material](../../author-material/SKILL.md) for procedural baking or coordinated PBR maps, or imagegen for an original tileable source. Identify the crop, channel, physical scale if known and a visible pass condition. The coordinator decides and performs generation.

## Decide who owns what

The coordinator reads the brief, preserves user exclusions and owns shared transforms, routing, scene registration, common shaders, random seeds, final integration and acceptance. Give one builder each independent asset or bounded region when parallelism helps. Avoid parallel edits to the same functions, generated outputs or capture labels. Resolve shared interfaces first. If two changes depend on each other, schedule the dependency first.

**Builder brief**

> Implement [one subject] within [files or modules]. Match [source ID and crop] at [scale and nearest distance]. Keep [anchors, material conventions, cameras, budget, forbidden changes]. Inspect the current model from [poses]. Replace only the named proxy. Compare neutral shape before surface detail. Return changed files, tests, matched captures, assumptions and unresolved issues. Flag required shared changes to the coordinator. Leave unrelated work intact.

**Shared interface for parallel builders**

> Work only in [owned files] on [region ID and subject]. Use [approved source IDs and crop] and preserve [excluded areas]. All positions are in [local axes, units, origin]. Read [shared dimensions and functions] for supports and openings. Check [contact samples and sightlines] and report any proposed interface change before moving an anchor.

The coordinator owns the transform and common parameters. Recheck attachment points and camera paths in the assembled scene. A fixture and its support can pass separate tests while disagreeing after integration.

## Separate observation from diagnosis

For an independent first pass use a new reviewer with an empty conversation context when supported. Supply enough standalone context to work. Include the goal, style, physical constraints, user exclusions, evidence paths with revision and pose, and the control view. Withhold preferred fixes and prior verdicts. Ask for actual image inspection. A reviewer who cannot open the render must say so. A source inspection cannot establish visible quality.

**Reference comparison brief**

> Read only. Open [reference], [current render], [same crop on each] and [neighbor or reverse]. Assess [one subject and one lens]. Report the largest reproducible discrepancies, citing image ID and approximate location. For each give observed evidence, likely cause, confidence, a single discriminating test, a correction and a visible pass condition. Identify a successful area to protect. Separate optional embellishment from reference-backed defects. Report no findings if the evidence supports none.

For broader audits assign distinct goals. Pick only those relevant to the task.

| Lens | Evidence the reviewer needs |
| --- | --- |
| Layout and attachment | Matched silhouettes, reverse views, wireframe, sections, rest and load poses |
| Light and material | Neutral and final renders, matched exposure, grazing angles, surface maps |
| Placement and storytelling | Full composition, neighboring clusters, use patterns and intentional empty space |
| Motion and effects | Timed frames, same pose at multiple phases, depth and diagnostic layers |
| Performance | Device, repeatable route, frame-time trace, pass toggles and baseline |
| Interaction and test reliability | Input sequences, viewport, build identity, failed asset and recovery tests |

## Close the loop

1. Merge duplicate symptoms by location. Reproduce the problem before adopting a diagnosis. If reviewers disagree, obtain the cheapest deciding view or toggle. Prefer explicit user choices and measured connections over inferred visual detail.
2. Keep a short record per item with ID, priority, evidence, owner, hypothesis, change, acceptance test, control and status. Address blocked access and broken geometry before surface polish. For an audit-only task return the ranked findings and stop.
3. For implementation, change one plausible cause per comparison. Capture the integrated build with the same pose, crop, seed, time, exposure and renderer. Save a new revision. Check the original request, a nearby view and an unaffected control.
4. Send the original reviewer fresh evidence for a targeted recheck. For a final blind audit use a different clean-context reviewer if authorized and useful.

**Recheck brief**

> Open [original reference], [before], [after], [control] and [side view]. For each issue ID state resolved, improved, unchanged, regressed or unverified. Cite visible evidence. Identify any regression introduced outside the target crop. Keep suggestions outside scope separate.

5. Mark items complete only when their checks pass. Repeat while a reproducible defect remains and a distinct test can improve it. If two attempts produce the same uncertainty, change diagnostic method. Stop at the agreed quality, a user limit, a genuine blocker or unresolved evidence. Preserve the best version and report the remaining issue instead of inventing progress.

---
name: iterate-scene
description: Coordinate visual improvements after the first working 3D version. Assign independent read-only subagents, integrate fixes and obtain rechecks for each iteration.
---

# Iterate on a working scene

For changes near a route include intermediate frames in both directions in the baseline and each independent recheck. Assign geometry and visual continuity explicitly. Record any missing motion evidence as unverified. Recheck the integrated route after fixes. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

The main agent owns this loop. Planning and the first implementation precede it. An existing scene starts at its current revision. Preserve a plan-only or review-only scope. A reviewer never starts this loop.

1. Establish the baseline with [capture-scene](../capture-scene/SKILL.md). Keep a full frame, nearest legal detail, reverse or neighboring view, and an unaffected control. Record source and revision IDs, pose, renderer, time, seed and any missing evidence. Prepare matched crops for [inspect-closeup](../inspect-closeup/SKILL.md).
2. Before editing, spawn independent review subagents. Split by the actual questions, usually composition and support versus close material response. Respect an explicit reviewer count. Give each a clean context when available, the relevant skill paths, absolute evidence paths and one lens. Include the [read-only instructions](../review-scene/references/protocol.md#read-only-reviewers) verbatim in every assignment. Withhold your own verdict. If slots are limited, serialize assignments. If delegation is unavailable or disallowed, report the limitation and label any self-review explicitly.
3. Read the findings before choosing changes. Resolve disagreements against the images, geometry and controls. Record issue IDs, the target view, proposed cause, visible pass condition and chosen change. The main agent implements and generates all artifacts. Select [build-asset](../build-asset/SKILL.md), [author-material](../author-material/SKILL.md), [dress-scene](../dress-scene/SKILL.md), [light-scene](../light-scene/SKILL.md) or another relevant procedure. Maintain one shared revision.
4. After **each** iteration, capture that revision and send the same reviewers the original sources, baseline, new matched crops, neighboring frame and control. Ask for [review-scene](../review-scene/SKILL.md) findings with resolved, improved, unchanged, regressed or unverified status. Wait for their independent replies before accepting the pass. A missing view requires evidence from the coordinator. A test result alone cannot close a visual issue.
5. Use these rechecks as input to the next pass. Preserve the requested iteration count, including a recheck on the last pass. Do not count planning, captures or individual reviews as separate iterations. Without a fixed count stop when criteria are met or no distinct in-scope improvement remains. Report rejected changes and unresolved issues.
6. Verify the integrated result through the real controls, in motion where relevant, and run project QA. Record reviewer roles, evidence per revision, remaining differences and checks. Keep release actions within the user's authorization.

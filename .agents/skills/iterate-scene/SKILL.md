---
name: iterate-scene
description: Coordinate visual improvements after the first working 3D version. Assign independent read-only subagents, integrate fixes and obtain rechecks for each iteration.
---

# Iterate on a working scene

For changes near a route include intermediate frames in both directions in the baseline and each independent recheck. Assign geometry and visual continuity explicitly. Record any missing motion evidence as unverified. Recheck the integrated route after fixes. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

The main agent owns this loop. Planning and the first implementation precede it. An existing scene starts at its current revision. Preserve a plan-only or review-only scope. A reviewer never starts this loop.

Include the macOS Chrome launch rule from the read-only brief in every assignment, including targeted rechecks. Apply it to your own captures and QA too.

1. Establish the baseline with [capture-scene](../capture-scene/SKILL.md). Keep a full frame, nearest legal detail, reverse or neighboring view, and an unaffected control. Record source and revision IDs, pose, renderer, time, seed and any missing evidence. Prepare matched crops for [inspect-closeup](../inspect-closeup/SKILL.md).
2. Before editing, launch fresh independent reviewers with `fork_turns="none"`. Follow the [regional assignment protocol](../review-scene/references/protocol.md#independent-review) and include its [reviewer instructions](../review-scene/references/protocol.md#read-only-reviewers). Give each reviewer the live revision, full reference and a distinct crop. Respect the requested reviewer count. Schedule additional regions in waves when slots are limited. If clean delegation is unavailable, state the limitation and label self-review explicitly.
3. Read the findings before choosing changes. Resolve disagreements against the images, geometry and controls. Record issue IDs, the target view, proposed cause, visible pass condition and chosen change. The main agent implements and generates all artifacts. Select [build-asset](../build-asset/SKILL.md), [author-material](../author-material/SKILL.md), [dress-scene](../dress-scene/SKILL.md), [light-scene](../light-scene/SKILL.md) or another relevant procedure. Maintain one shared revision.
4. After **each** iteration, including the last, capture the integrated revision and choose either a targeted recheck by the original reporters or a fresh independent review using step 2. Only returning reviewers receive prior findings. For initial reviews and rechecks, verify that each report describes independently chosen viewpoints beyond the presets and how ambiguous observations were investigated. If missing, request further exploration without suggesting what to find or how to test it. Record any access limitations. Wait for the reports before accepting the pass. The coordinator compares reports to earlier issues and records resolved, improved, unchanged, regressed or unverified status. Silence from a fresh reviewer does not establish a fix. Verify against the matching views and control.
5. Use these rechecks as input to the next pass. Preserve the requested iteration count, including a recheck on the last pass. Do not count planning, captures or individual reviews as separate iterations. Without a fixed count stop when criteria are met or no distinct in-scope improvement remains. Report rejected changes and unresolved issues.
6. Verify the integrated result through the real controls, in motion where relevant, and run project QA. Record the review mode, region coverage, evidence per revision, remaining differences and checks. Keep release actions within the user's authorization.

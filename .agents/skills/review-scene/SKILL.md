---
name: review-scene
description: Inspect rendered images, close-ups or motion against a visual target. Use for independent art reviews, focused audits, prioritized findings and verification of fixes.
---

# Review a 3D Scene

For accessible extensions inspect the supplied approach, seam, reveal and reverse frames against the shared layout. Flag scene swaps, fades, jumps, clipping, sudden lighting or water changes. Request missing route evidence from the coordinator and withhold a continuity verdict until supplied. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

For visual refinement after the first working version, the main agent runs [iterate-scene](../iterate-scene/SKILL.md) once across all disciplines. Assign independent review subagents and use [inspect-closeup](../inspect-closeup/SKILL.md) for details after each pass. Reviewers and specialists already in that loop stay in their assigned role.

## Set the scope

Identify the requested lens. A fidelity review compares exact landmarks. A realism audit examines plausibility and detail with framing held as context. A technical review needs tests or profiling. Respect explicit exclusions. For a review-only request report findings without changing the scene.

Read the [review protocol and assignment templates](references/protocol.md) when coordinating independent agents, running a second pass or handling several subjects. If acting as a reviewer, return your own assessment directly. Do not recruit another layer of reviewers.

## Read-only review assignments

Include the [reviewer instructions](references/protocol.md#read-only-reviewers) in every initial and follow-up assignment, including those with no inherited context. Reviewers may recommend [author-material](../author-material/SKILL.md) or imagegen for missing surface detail. They inspect supplied evidence only and return findings in text. They never generate assets, renders, crops, maps or code, edit files or delegate. Ask the coordinator for missing evidence.

## Compare actual images

1. Open the source and current render. Match lens, pose, crop, aspect, scale and exposure where known. Identify mismatches in the comparison itself. If one input is missing, narrow the claim to what the available evidence shows.
2. Read the full frame first. Then inspect matched close-ups at native size, one object or interface at a time. Compare silhouettes, negative space, connection points, material response and detail density in that order. Separate framing drift from a model error using the proxy and a second pose.
3. Inspect the opposite side or an oblique angle and an unchanged control. Use a short sequence for motion, secondary passes and intermittent clipping. A still cannot establish stability.
4. For new location acceptance, test entry, local navigation and return in the running viewer. Check that inactive zones expose one entry each, actions belong to the selected zone and labels and targets remain usable on narrow screens and by keyboard. Report blocked routes as blockers. With renders alone, mark navigation unverified.
5. For each issue give a file and location, observed difference, confidence, a proposed cause labeled as such, the cheapest discriminating check and a pass condition. Identify user-visible impact and preserve successful areas. Prioritize blocked routes and broken silhouettes before polishing surfaces.
6. For a repair request, return evidence to the implementer. After the fix reopen the updated files and classify each finding as resolved, improved, unchanged, regressed or unverified. Keep open items in the project backlog. Report uncertainty where references conflict.

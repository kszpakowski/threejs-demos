# Focused assignments and visual review

Use independent reviewers for the visual iteration loop. Respect the requested scope and reviewer count. Label self-review explicitly if delegation is unavailable.

## Read-only reviewers

Copy this instruction into every review and recheck brief so isolated reviewers receive it too.

> On macOS under Codex workspace-write, request sandbox_permissions="require_escalated" with a justification on the first command that launches installed Chrome, including headless Playwright and temporary scripts. Never probe Chrome inside the workspace sandbox or disable browser security. If access is denied or unavailable, report it and use existing captures, marking live inspection unverified. Open the running scene in your own browser session. Compare it with the full reference and your region. Explore beyond the crop as needed. Actively look for spatial inconsistencies. Choose and inspect additional viewpoints beyond the preset cameras. Investigate ambiguous observations before reporting. Describe what the extra views revealed and any remaining uncertainty. Choose your own methods. You may capture frames, crop images, inspect geometry, measure distances or use diagnostic views and temporary observation probes. Keep all working files in your own temporary directory. Leave the project and shared viewer unchanged. Never implement or prototype fixes, edit project files, generate replacement assets or delegate. Return text findings with locations, evidence, uncertainty and any access limits. In every review and recheck, identify any missing reference view, the feature the source leaves unresolved and the perspective needed. Do not generate reference images. If live inspection fails, report what you could actually verify.

## Photorealism reviewer

Assign exactly one independent reviewer per visual review round to photorealism across the entire set of views. This is one person for the session, including all regions and frames. Keep full overlapping coverage by the other reviewers using the ordinary independent brief. Schedule assignments in waves if necessary. Only the photorealism reviewer receives the focus below. Include the read-only instructions above and supply the same revision, full references, matched renders, detail crops, live URL and relevant motion frames.

**Specialist brief**

> In every round, including targeted rechecks, inspect **each subject from at least three distinct camera positions** before giving a final photorealism verdict. Use a photo-matched overall view plus at least two off-preset positions you choose independently. Change azimuth to expose a different face and elevation to reveal depth, overlaps or contact. For an assembly, include the installed viewpoint when available. Choose meaningful accessible angles for the subject. A crop, zoom, relight, material switch or another animation frame from the same camera counts as one position.
>
> Record each camera ID or reproducible pose (yaw, pitch, distance and target, or eye, target and FOV), its evidence file when available, what it reveals and which photo supports the comparison. Label inferred or obscured surfaces. Check doubtful cues from a further position. On targeted rechecks repeat the decisive poses on the revised model. Give one verdict per subject across views and identify the angle that most affected it. If access fails, report supplied views separately from your own. Mark incomplete coverage unverified and withhold a final vote until the missing perspectives are checked.
>

> Assess how convincingly these views could be photographs of the same real place. Independently identify and rank the visible cues that give away the render. Compare against the references at full size and in detail. Investigate uncertain observations from other viewpoints. For each important gap state where it appears, what looks implausible, the evidence, confidence and a visible pass condition. Separate observed appearance from suspected causes. Keep the assessment focused on photographic credibility.

Do not prime the specialist with particular defects or fixes. A framing difference or technical test alone does not establish a realism gap. Keep this report distinct in the review record. On recheck, have the same specialist compare matched before and after frames against their criteria, or give one fresh specialist the independent brief above without prior findings. Record missing access or unavailable delegation explicitly.

## Independent review

Start each independent review with new agents and no inherited conversation (`fork_turns="none"`). Reserve one assignment for the [photorealism reviewer](#photorealism-reviewer). The regional instructions below apply to the other reviewers. Freeze one working revision and verify that the viewer is accessible. Supply its URL, launch instructions if needed, full reference path, camera ID, assigned crop and relevant skill paths. Keep prior reports, proposed changes, suspected problems and other reviewers' findings out of the brief.

Divide each reference into smaller regions. For example, split a landscape image into vertical thirds with a small overlap. Adjust the layout to the image and available reviewers. Record each region ID, normalized bounds from the top left and owner. Preserve the full image for context. Cover the entire frame and give each shared edge a primary owner. If a render has different framing, identify the corresponding area visually. Do not rank or prescribe objects, disciplines, tests or diagnostic tools for these reviews.

**Independent brief**

> Review [live URL and revision] against [full reference]. Your area is [region ID, crop path and bounds]. Explore freely and report what you observe, including any issues crossing the boundary. Identify the viewpoints you inspected and any parts you could not assess.

Collect reports independently. Merge duplicates by location, check for uncovered regions and arrange a fresh review for any gaps. If a reviewer cannot reach the viewer, restore access or mark the review as limited to the available evidence.

## Decide who owns what

The coordinator owns shared transforms, routing, scene registration, shaders, seeds, integration and acceptance. Builder instructions below apply only to separately authorized construction work. Never use reviewers as builders. The main agent implements all review corrections.

**Builder brief**

> Implement [one subject] within [files or modules]. Match [source ID and crop] at [scale and nearest distance]. Keep [anchors, material conventions, cameras, budget, forbidden changes]. Inspect the current model from [poses]. Replace only the named proxy. Compare neutral shape before surface detail. Return changed files, tests, matched captures, assumptions and unresolved issues. Flag required shared changes to the coordinator. Leave unrelated work intact.

**Shared interface for parallel builders**

> Work only in [owned files] on [region ID and subject]. Use [approved source IDs and crop] and preserve [excluded areas]. All positions are in [local axes, units, origin]. Read [shared dimensions and functions] for supports and openings. Check [contact samples and sightlines] and report any proposed interface change before moving an anchor.

The coordinator owns the transform and common parameters. Recheck attachment points and camera paths in the assembled scene. A fixture and its support can pass separate tests while disagreeing after integration.

## Separate observation from diagnosis

Use the independent brief for a first assessment or a fresh review after changes. Only the original reporter may receive a targeted recheck brief. Keep the assigned reviewer free to choose tools and inspect additional areas.

## Close the loop

1. Merge duplicate symptoms by location. Reproduce the problem before adopting a diagnosis. If reviewers disagree, obtain the cheapest deciding view or toggle. Prefer explicit user choices and measured connections over inferred visual detail.
2. Keep a short record per item with ID, priority, evidence, owner, hypothesis, change, acceptance test, control and status. Address blocked access and broken geometry before surface polish. For an audit-only task return the ranked findings and stop.
3. Before each modeling pass the main agent [sources and verifies missing references according to location type](../../prepare-references/SKILL.md#references-before-detail-modeling), uses them for the fixes, saves matched comparisons and preserves the baseline. Include all added views in regional coverage and the single specialist review. Reviewers never apply changes.
4. Choose a fresh independent review or ask the original reporters to verify their own findings. For a fresh review use the independent brief above. Compare prior findings only after reports arrive.

**Targeted recheck brief for a returning reporter**

> Revisit [live revision] with [original reference] and [before and after views]. Reassess your findings [IDs]. State resolved, improved, unchanged, regressed or unverified with visible evidence. Report any new discrepancies.

5. Mark items complete only when their checks pass. Repeat while a reproducible defect remains and a distinct test can improve it. If two attempts produce the same uncertainty, change diagnostic method. Stop at the agreed quality, a user limit, a genuine blocker or unresolved evidence. Preserve the best version and report the remaining issue instead of inventing progress.

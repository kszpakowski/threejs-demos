---
name: next-jungle-spot
description: Pick the next distinct viewpoint on an existing Jungle walking route and improve the live Three.js scene against fresh panoramic references. Use for requests to move to the next spot, continue the photo walk or repeat the three-round difference review. Use iterate-scene directly for a fixed location without route selection.
---

# Improve the next Jungle spot

Work from the repository root. Read AGENTS.md, [scene quality](../../../docs/SCENE-QUALITY.md), the relevant location record and [iterate-scene](../iterate-scene/SKILL.md). Preserve the current working tree as the baseline. This workflow covers existing scenery. Follow the new-location workflow for an extension.

## Choose a place

Honor requested routes, marked candidates and direction first. Inspect the latest photo-walk reviews and route map. Run the following without Chrome. An optional route name limits the shortlist.

~~~sh
pick=.agents/skills/next-jungle-spot/scripts/pick.mjs
node "$pick"
~~~

The helper reads live route geometry via photoWalk.mjs --list-frames. It ranks interior stops by distance from reviewed eyes, turn angle and elevation change. It normally separates stops by 8 m and skips survey reversals. These are selection heuristics. Check the leading candidates visually in the running scene or survey. Prefer a different sightline, landmark or transition with a visible opportunity for improvement. Check physical access and whether the eye is above or below water. Avoid repeating an already refined subject from another route. Record the choice and why the nearest alternatives lost.

Run the helper with the chosen route and three-digit step. An explicit step bypasses spacing. It refuses to overwrite an existing location. Use the printed root and id assignments in the shell. For a requested revisit resume the recorded directory at a new pass number.

~~~sh
node "$pick" ROUTE STEP
~~~

## Freeze the baseline and target

Read [capture-scene](../capture-scene/SKILL.md) and [prepare-references](../prepare-references/SKILL.md). Start or reuse the local server. On macOS follow AGENTS.md for every installed Chrome launch, including reviewers and QA. Use the actual server origin. Save the commit, scoped diff and untracked scene inputs. The helper supplies pass-0/manifest.json with both directions at three consecutive eyes. Verify all six times and poses. Never use old renders as the new baseline.

~~~sh
export BASE_URL=http://127.0.0.1:5187 JUNGLE_METAL=1
d="$root/pass-0"
node jungle/rebuild/photoSphere.mjs "$d" "$d/360"
node jungle/rebuild/photoProjection.mjs "$d/360" "$id"
ref="$d/360/references/$id"
~~~

Verify 36 full-quality 2880 px square faces, pitch poles, exposure, seams and the 4096 × 2048 source.jpg. At the selected eye use one coherent 2:1 photorealistic master for the fictional route. Supply the fresh source image to the image generator. Preserve orientation, grade, landmarks, light direction, scale, open routes and both poles. Save the prompt, source provenance and master under the location's reference directory. Inspect seam and landmark continuity before accepting. Real places require authentic references under AGENTS.md.

Copy the approved master.png to the projection directory and rerun photoProjection.mjs. Freeze that reference for all rounds. Check the eight compass directions plus up and down. Save matched off-axis close, low, reverse and control poses before editing. Add detail references for ambiguous contacts according to provenance. Label inferred details separately from measured dimensions.

## Three difference reviews

Follow the [review protocol](../review-scene/references/protocol.md). Start fresh independent read-only reviewers with clean context before the first change. Use exactly one photorealism reviewer for the full set and regional reviewers covering every view with overlapping crops. Give each the full references, assigned crops, live URL, matched views, both approaches and explicit Chrome rules. Require independent extra viewpoints and separate temporary output. The main agent alone edits the project and generates artwork.

Ask each reviewer to find visible differences independently, rank them by impact and describe the reference, live evidence, acceptance criterion and missing perspective. Avoid leading them with suspected defects. Keep the photorealism brief exclusive to its assigned reviewer.

Repeat the following three times unless the user specifies another count. The initial review supplies round one. Each verified recheck supplies the next round.

1. Reconcile findings by angle and confirm uncertain observations with displaced eyes or geometry tests. Record a pass plan mapping each change to its reference and visible success criterion.
2. Change the actual scene. Read [3D models](../../../docs/3D-MODELS.md) before model work. Reuse suitable library assets or [build a new model](../build-asset/SKILL.md) when silhouette, taper, scale or joints differ. Check the mesh from behind, support, intersections, texture continuity, shadows, wind, collision and cost. Preserve deterministic placement. Keep grading consistent with fixed lighting.
3. Create a fresh pass directory, copy the frozen manifest, repeat capture and projection with the same master, and repeat close, control and two-way walk checks. Validate eye, orientation, time, FOV, quality and seed before comparison. Never overwrite a failed capture with mismatched metadata.
4. Send every angle and boundary back for independent review, including the last round. Ask the original reviewers to report newly visible differences first, then verify prior criteria and regressions against the previous pass and baseline. Recheck ambiguous observations live. Record what changed, failed or remains uncertain. If delegation is unavailable label the self-review. Any further visual correction gets another full recheck.

## Verify and hand off

Run relevant geometry tests, bidirectional navigation and clearance checks, plus production QA for full acceptance. Use [compare-scene](../compare-scene/SKILL.md) for a tested synchronized before, after and reference viewer. Verify desktop and mobile, matched controls and all links. The [West 007 example](../../../photo-walk/west-007/REVIEW.md) contains location-specific IDs, scripts and camera coordinates. Adapt those and the viewer routing for the new stop. Check that the generated viewer actually opens the chosen location.

Save REVIEW.md under photo-walk/ROUTE-STEP so the picker recognizes the completed spot. Update the location record. Include the pose manifest, references, pass plans, reviewer findings, tests, remaining gaps, replay commands and viewer link. Keep original full-resolution captures locally. Follow repository conventions for versioned evidence. Open the full live scene for a scene preview request. Commit or push only when requested.

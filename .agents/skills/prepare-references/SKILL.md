---
name: prepare-references
description: Build reference sets for 3D work from images, ChatGPT camera GIFs or video. Use for generating missing angles, selecting keyframes, upscaling reference stills and creating matched detail studies.
---

# Prepare 3D References

Start at the stage matching the request. When given an existing sequence, preserve it and inspect it first. When asked for stills only, deliver stills. Do not start a new animation or edit the 3D scene as a side effect.

## References before generation

Before writing a generation prompt or requesting any scene artwork, collect visual references for the brief. This includes concept A, additional views, details and generated texture sources.

1. List the defining motifs and constraints. Open relevant user and project images first. Search for real photographs of missing subjects, including local names and period equipment where useful. Inspect the actual images. Replace inaccessible results. Captions alone do not count as visual evidence.
2. Before generation, record each selected file or source URL, the visible feature to carry into the description and its intended view. Distinguish observed features, design assumptions and files actually passed to the generator. For example, use a period radio desk for equipment spacing and a separate shutter photograph for the direction of light.
3. Build the prompt from these observations and the measured scene constraints. If key motifs lack visual evidence, obtain suitable references first or report the gap before generating. Reuse a verified set across views and revisions, researching only newly exposed subjects. For restoration use the original frames as evidence.

## Concepts before blockout

Complete [references before generation](#references-before-generation) before drafting the first image prompt.

For every new location, generate the concept images **before** creating any proxy, building the destination, or setting its production cameras. Survey the existing world first for dimensions, access and light. For a resumed location, reuse its verified pre-blockout concepts. If they are missing, pause construction and create an independent set now.

1. Generate a detailed wide establishing image A from the brief, real-world cues and any supplied inspiration. In Jungle use a square, photorealistic field photograph with natural light, irregular silhouettes, plausible scale and weathered surfaces. Use the existing boundary only to establish continuity. Never condition these concepts on a render of the new location, a primitive mockup, a low-poly image or a blocky composition.
2. Inspect A. Regenerate if it reads as a model, hides the route or contradicts known constraints. Generate B and C as separate stills using the selected A as their common visual anchor. Move to the approach or connection and a distinct local, reverse or interior viewpoint. Retain the same landmarks, proportions, materials and light.
3. Save and open all three images. Check scale, access, sightlines and shared landmarks across views. Regenerate inconsistent views before modeling. Record paths, prompts, parent images, camera intentions and inferred details. Keep these originals separate from later captures and use them for modeling, comparison overlays and independent review.
4. If generation is unavailable, report the missing images and stop before blockout. A prompt, plan, screenshot or proxy cannot substitute for an image. A request limited to planning or concept art ends within that scope.

## References before detail modeling

**Before modeling or revising a detail in every iteration, the main agent must generate any missing reference views.** Apply this after initial review, on resumed work and before each corrective pass. For planning or review alone, report gaps without generating assets.

1. Combine reviewer findings with your own inspection. For each intended change record the detail, what must be visible, the required perspective and the supporting image ID or missing view. Reuse an inspected reference only if it resolves the detail at the intended scale. A crop can show existing pixels. It cannot reveal hidden geometry.
2. For each gap follow [references before generation](#references-before-generation), then generate the required still or close-up using the original approved wide concept (A in Jungle) as the common anchor. Move the viewpoint to expose hidden faces or joints. For example, a distant side view and an interior cockpit view leave the exterior nose unresolved. Generate an exterior three-quarter close-up showing the nose, windshield and their junction before shaping them. Never use a scene render or blockout as the design source.
3. Save and open each image. Check that the missing feature is legible and that identity, proportions, attachments, materials and light agree with the anchor. Reject and regenerate inconsistent or uninformative views. Record the image ID, path, parent, prompt, viewpoint, inferred features and affected details separately from diagnostic captures.
4. Start that detail only when the required views pass. A prompt, screenshot, inspection orbit or enlarged blurry crop cannot clear a gap. If a new gap appears during work, pause that detail and repeat this check. If generation is unavailable or no consistent image can be obtained, report the blocked detail and continue independent work with sufficient evidence.
5. Use the verified views while modeling. Include each new reference, its anchor, relevant crops and matched renders from the new perspective in the next review. Record the result per detail.

## Establish evidence

- Inventory originals, user-approved targets, generated hypotheses and previous attempts. Record the source, parent, prompt, version, rights or usage notes when relevant, and why each view matters. Keep one stable wide anchor per location.
- List fixed landmarks, connections, material cues, lighting, scale assumptions and unknown surfaces. A detail crop resolves texture. A translated viewpoint can resolve an occlusion. A rotation or zoom alone cannot reveal depth behind an object.
- For new imagery, vary one factor per trial. Preserve successful exposure and color while revising camera instructions. For photographic targets specify a plausible observer, real lighting, surface wear, scale cues and imperfections. For a stylized target preserve its deliberate simplifications.

## Choose a branch

- For an unseen underside, back face or connection, generate a targeted oblique still using the anchor. For several linked poses consider a short camera move. Read [missing shots, ChatGPT GIFs and restoration](references/camera-sequence.md) for prompts, capability limits and rejection tests.
- For a supplied GIF or video, read the same guide and run [extract_frames.py](scripts/extract_frames.py) with a fresh output directory when appropriate. Keep original timing and duplicates. Label cuts and compare adjacent frames before selecting views. Upscale selected originals independently.
- For already complete images, identify a full view and a matched detail for each subject. Map crop bounds back to the original before fitting a camera.

## Deliver the reference set

Use stable IDs, separate raw frames from restored versions and index both with source-relative paths. Include a contact sheet or gallery when useful. Record accepted geometry cues, appearance-only cues, rejected views, open questions and suggested camera or asset studies. A generated sequence remains inferred even after extraction. Keep the original frame as the pose source within that sequence.

## Independent check

Give the reviewer the anchor, original sequence or contact sheet and candidate views. Ask which new surfaces are genuinely visible and which identities, seams or silhouettes drift. Have a second pass compare each restoration to its own source at equal size. Rework only failed views with a narrower instruction.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

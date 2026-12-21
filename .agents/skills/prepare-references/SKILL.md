---
name: prepare-references
description: Build reference sets for 3D work from images, ChatGPT camera GIFs or video. Use for generating missing angles, selecting keyframes, upscaling reference stills and creating matched detail studies.
---

# Prepare 3D References

Start at the stage matching the request. When given an existing sequence, preserve it and inspect it first. When asked for stills only, deliver stills. Do not start a new animation or edit the 3D scene as a side effect.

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

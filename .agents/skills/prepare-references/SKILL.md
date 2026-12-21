---
name: prepare-references
description: Decide whether a scene reconstructs a real place or invents one. Research photographs, select real views or generate fictional concepts, resolve detail gaps, extract frames and review upscales.
---

# Prepare 3D References

Start at the stage matching the request. When given an existing sequence, preserve it and inspect it first. When asked for stills only, deliver stills. Do not start a new animation or edit the 3D scene as a side effect.

## Decide what is real

Before researching a new location or resuming work, record the choice and its basis in the scene brief. A named site, address or request to reproduce an actual photographed space calls for reconstruction, even with stylized rendering. An invented setting inspired by a place calls for design. For mixed projects use the real workflow for the site and isolate invented additions in separate studies. If the distinction is unclear, inspect the brief and sources first. Ask only if the answer changes the work and remains unresolved.

## References before generation

For both workflows inspect supplied media and search the web for additional photographs before any image prompt or blockout. Open the photographs themselves. Replace inaccessible results. Save URLs, file paths or timestamps, visible features, intended views and uncertainties. Separate observations from assumptions and record which images actually enter a generator. Reuse verified evidence on later passes. For extraction or restoration alone preserve the originals and stay within the request.

## Concepts before blockout

Survey existing boundaries where applicable. Keep the initial layout textual until the relevant checks pass. Use the same rules on resume. A, B and C name distinct viewpoints in both workflows.

### Real places

1. Search for photographs of the actual site using local names, nearby landmarks, streets, directions and the target period. Check identity, date where available, viewpoint and shared landmarks. Resolve conflicts between dates before combining evidence.
2. Select an establishing photograph A and two different positions B and C from inspected web or supplied photographs. Authentic video frames with timestamps may supplement coverage. Prefer originals over restored versions. Preserve source links when local copies are unavailable.
3. If an angle is missing, search again from that direction or choose another documented viewpoint. If still insufficient, report the missing coverage and pause the affected blockout. Never synthesize a missing overview, street layout or camera reference. A complete photographic set needs no generator. Use [match-cameras](../match-cameras/SKILL.md) to fit the documented views.

### Invented places

1. Research real analogues. Generate one detailed establishing image A from the observations and brief. Default to photorealism unless another style is requested. Save, open and verify A before continuing.
2. Make two separate image-generation calls for B and C, passing the approved A image itself to each. Choose different camera positions revealing new spatial information. Preserve landmarks, scale and light. Regenerate inconsistent views and renew both if A changes.
3. Record prompts, input files and individual output paths. Never substitute video frames, rough proxies or destination renders. If generation is unavailable, report the missing views and pause the fictional blockout.

## Before handing off to blockout

Open each original separately. Verify the source log, including inspected web photographs. For real views check provenance and viewpoint. For invented views check three separate generation records and the shared A input. Reject duplicates, boards and board crops. Compare landmarks, sightlines and scale. Resolve material conflicts before modeling. Report the decision, sources, paths or links for A, B and C, and comparison result to the user before geometry or camera setup. Repeat on resume using verified prior records.

## References before detail modeling

Before each pass, including fixes and resumed work, map each intended detail to a verified view at sufficient scale. Record the missing feature and angle. For review alone report gaps without generating assets.

- **Real feature:** inspect existing photographs and authentic footage first. Then search specifically for photographs of that feature, including alternate names and angles. If found, use the photograph directly. Only after documenting an unsuccessful targeted search may the main agent generate a close-up confined to the unresolved detail, anchored to the closest verified photograph. Mark it as a synthetic hypothesis in the log and review. Never use it to establish geography, measurements, inscriptions or identity. When exact fidelity is essential, leave the feature unresolved until documented.
- **Invented feature:** after [research](#references-before-generation), generate missing close-ups from the original approved concept. For fictional additions to a real setting preserve the documented site and isolate the addition. Never condition design references on a scene render.

Save or link each view, open it and verify visibility, proportions and connections against its anchor. Record provenance, prompt and inputs where applicable. Pause only unresolved details and continue independent work. Include new references, their status, anchors and matched renders in the next review.

## Establish evidence

- Inventory originals, user-approved targets, generated hypotheses and previous attempts. Record the source, parent, prompt, version, rights or usage notes when relevant, and why each view matters. Keep one stable wide anchor per location.
- List fixed landmarks, connections, material cues, lighting, scale assumptions and unknown surfaces. A detail crop resolves texture. A translated viewpoint can resolve an occlusion. A rotation or zoom alone cannot reveal depth behind an object.
- For new imagery, vary one factor per trial. Preserve successful exposure and color while revising camera instructions. For photographic targets specify a plausible observer, real lighting, surface wear, scale cues and imperfections. For a stylized target preserve its deliberate simplifications.

## Choose a branch

- For an invented underside, back face or connection, generate a targeted oblique still using the anchor. For several linked poses consider a short camera move. Read [missing shots, ChatGPT GIFs and restoration](references/camera-sequence.md) for prompts, capability limits and rejection tests.
- For a supplied GIF or video, read the same guide and run [extract_frames.py](scripts/extract_frames.py) with a fresh output directory when appropriate. Keep original timing and duplicates. Label cuts and compare adjacent frames before selecting views. Upscale selected originals independently.
- For already complete images, identify a full view and a matched detail for each subject. Map crop bounds back to the original before fitting a camera.

## Deliver the reference set

Use stable IDs, separate raw frames from restored versions and index both with source-relative paths. Use contact sheets only as indexes alongside the originals. Record accepted geometry cues, appearance-only cues, rejected views, open questions and suggested camera or asset studies. A generated sequence remains inferred even after extraction. Keep the original frame as the pose source within that sequence.

## Independent check

Give the reviewer the anchor, original sequence or contact sheet and candidate views. Ask which new surfaces are genuinely visible and which identities, seams or silhouettes drift. Have a second pass compare each restoration to its own source at equal size. Rework only failed views with a narrower instruction.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

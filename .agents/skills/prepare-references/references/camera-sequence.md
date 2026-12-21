# Missing views, camera GIFs and restoration

## Select the least speculative source

For a real place, search for actual photographs. Never fill gaps in site coverage with generated camera moves. Restrict generation to [unresolved detail studies](../SKILL.md#references-before-detail-modeling). Use the camera prompts below for invented settings. Start with a close-up of an existing frame when only surface detail is missing. For an unseen connection, name the hidden surface and specify how the camera must move to uncover it. A moving-camera GIF is one way to request linked viewpoints when independent generations drift. It does not guarantee consistent 3D geometry.

**Prompt for a missing angle**

> Use the attached master image as the same location. Move the camera [direction and distance relative to a landmark], at [height], looking at [specific join]. Keep [near and far landmarks], object count, orientation, dimensions, weather, lighting and lens fixed. The near [object] should move across the background and reveal [surface]. Keep [known features] visible for registration. Preserve the existing visual style and aspect ratio. Return one separate still.

Use the approved master for every sibling angle. Provide the original alongside the close-up when the generator supports multiple inputs. Avoid chaining edits down a sequence. If only a detail is missing, keep the rest of the scene fixed.

## Generate a short camera move

When authorized and supported, attach the chosen anchor and request a short sequence using the available animation tool. If the user generates the GIF in ChatGPT, provide the following editable prompt and ingest the returned file. Do not promise animation output from a still-image tool. If motion generation is unavailable, complete useful still or planning work. Never pass a pan over a flat image off as new geometry.

**Prompt for ChatGPT or another animation tool**

> Starting from this exact image, create a short animated GIF of one continuous camera move through the same stationary location. Hold the opening pose briefly, translate slowly [direction] by about [fraction of landmark width], and finish looking toward [target]. Keep [three to five landmarks and their connections] visible where physically possible. Show natural parallax and reveal [missing face]. Preserve object identity, proportions, lens, aspect, light, exposure and style. Keep environmental motion minimal. No cuts, zoom, morphing, added objects, captions, reverse playback or forced return to the start. End with a clear view of [detail]. Return the animated file if supported.

Use a separate move for a large reversal. Save the prompt, anchor ID, output file and actual format. If the tool provides a video instead, extract from that file directly to avoid a second lossy conversion. Check for a single-frame preview, cuts, hold frames, loop seams and camera motion that is actually object deformation.

## Decode and select

Run the following command relative to the skill folder. Use absolute input and output paths when working from another directory. The output folder must be new. The helper uses Python 3, ffprobe and FFmpeg. It writes one PNG per displayed frame and a JSON manifest. Inspect the reported frame count and storage needs before decoding long clips.

```sh
python3 scripts/extract_frames.py "/path/to/sequence.gif" "/path/to/study/raw-v1"
```

Open the extracted images in order. Decoding must respect compositing, transparency and GIF disposal. Retain every original index and timestamp. The helper preserves duplicates and does not invent a constant frame rate. A missing duration remains unknown. Review the image content before assigning shot IDs.

- Mark distinct shots and camera cuts first. A jump to the opposite side starts another observation. Do not infer a smooth path through the jump.
- Select clear anchors around the start, strongest parallax, first reveal and end. Skip redundant holds in the shortlist. Prefer a sharp neighboring frame over a blurred extreme. Keep a rejected-frame reason.
- Track foreground versus background displacement, landmark count, silhouette, route continuity, light and scale. Resolve apparent side changes using world landmarks. A zoom, moving shadow or warped surface is insufficient depth evidence.
- If the first and last frame disagree, keep valid subsets with separate confidence. Ask for one corrective angle only when it would change a modeling decision.

## Upscale as a separate branch

Use the approved image editing or restoration tool if available. Process each selected original as a separate input with consistent settings and stable IDs. Do not feed a restoration into the next frame. Preserve alpha when relevant and the original aspect ratio. When a supported output size forces padding or cropping, record the exact transform. Record actual dimensions after decoding.

**Restoration prompt**

> Restore this single reference frame at higher resolution. Preserve the entire framing, perspective, object silhouettes, support locations, edges, negative spaces, lighting and color. Reduce palette banding and compression artifacts. Recover restrained material detail only where supported. Do not add features, rearrange geometry, reframe, change style or sharpen halos. Return one still.

Compare original and restoration side by side at the original size, then inspect critical crops at full size. Reject shifted boundaries, added hardware, altered openings or changed counts for geometric use. If no faithful restoration is available, retain the original. Label conventional resampling separately. Invented microdetail may inform material design only.

## Handoff example

| Shot | Parent and time | Role | Decision |
| --- | --- | --- | --- |
| A | raw-v1/frame-000001.png at 0 s | Main view | Keep for framing |
| B | raw-v1/frame-000009.png at 1.24 s | Oblique | Reveals the far jamb |
| B-HD | restored-v1/frame-000009.png from B | Finish study | Ignore inferred extra hinges |

These are example values. Use actual timestamps and file dimensions. Include crop coordinates, generator settings, prompts, source links, contradictions and reviewer findings beside the selection. Match cameras to the original observations and compare final renders to both scales.

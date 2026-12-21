# From scene idea to a usable 3D reference set

This is a working procedure for a trial on Jungle. It records choices and failure cases for a future reusable workflow. It has not yet been validated on another scene.

## What to collect

Start with the intended camera movement, the target platform, the desired appearance, a short description of the place and any supplied images. Record what must connect, what should remain visible and what may vary. Separate the camera used for comparison from the eventual game viewport.

For Jungle the camera starts in the pool and can approach either end of the crossing. Facing the bridge from the pool, the cave is on the left and the cascade is on the right. A walkable forest path meets each landing. Keep the water flowing past the bridge toward the cave. Use the user's square frames for framing studies and keep a wide view for the desktop demo. The target renderer is Three.js on Apple GPU in Safari. A software browser is useful for visual checks but its timing cannot predict the target frame rate.

Keep one directory per scene. Under reference/ keep immutable inputs, prompts, versioned candidates, the selected set, detail views and matching render captures. Record the source of each derivative. Preserve rejected versions when they illustrate a decision. A prompt alone cannot reproduce a stochastic image pixel for pixel.

## New locations

For real sites use [photographic evidence](../../.agents/skills/prepare-references/SKILL.md#real-places). The following generation workflow applies to invented locations. First [collect and inspect visual references](../../.agents/skills/prepare-references/SKILL.md#references-before-generation). Record the sources and features used to write the prompt. Then [generate and check concepts before blockout](../../.agents/skills/prepare-references/SKILL.md#concepts-before-blockout), using the wide concept to anchor two more views. The low-poly experiment below documents the original Jungle study only.

## 1. Establish composition

Sketch the scene in plain language. Identify foreground, middle distance and background, the direction of travel, the camera height and the relative positions of major landmarks. Describe the major shapes in words. Check at thumbnail size whether a person could follow the intended route. Trace the path on both sides of any crossing. Check where water comes from, where it lands and where it goes.

Jungle began with [this prompt](prompt.txt) and [this low-poly composition](jungle.png). It established the left/right relationship but allowed the bridge to terminate on isolated rock. Add the landing test before committing to a detailed image.

## 2. Explore appearance with one controlled change at a time

Generate one still per candidate. Record the exact prompt, revision, conditioning image if any, what changed, and why the result was kept. Use the following sequence as a decision record, not a mandatory number of attempts.

| Candidate and input | Prompt | Observation and decision |
| --- | --- | --- |
| [First realism pass](photoreal.png) from the low-poly image | [Prompt](photoreal-prompt.txt) | Good spatial match, polished surfaces. Keep for comparison. |
| [Detailed photographic attempt](study/target.png) from the first pass | [Prompt](study/prompt.txt) | Extra detail retained the rendered appearance. Reset the visual input. |
| [Field photograph](study/field-photo.png) from text alone | [Prompt](study/field-photo-prompt.txt) | A location, observer, overcast light and incidental debris produced the most natural water and color. |
| [Field v2](study/field-photo-v2.png) from the field photograph | [Prompt](study/field-photo-v2-prompt.txt) | Strict framing and stronger color moved the image back toward a postcard. The user preferred the preceding palette. |
| [Field v3](study/field-photo-v3.png) from text alone | [Prompt](study/field-photo-v3-prompt.txt) | Reused the field prompt with two additional sentences about viewpoint and layout. Kept for further views. |
| [Connected crossing](study/crossing/crossing.png) from v3 | [Prompt history](study/crossing/prompts.txt) | Widened the view and required both ends to meet exposed soil. Use for the wide layout. |

When the result looks synthetic, describe an ordinary photograph taken in a specific situation. Mention the weather, exposure, wear, entropy and visible imperfections. Reduce art-direction language. If the light is right but the composition drifts, change only the camera and landmark sentences. If a render-derived input keeps imposing its style, try text alone. Preserve the last successful prompt before editing it.

### Reusable prompt starter

> A single candid location photograph of [place] taken by [observer] from [position] looking toward [landmark]. [Weather and light]. [Spatial relationship of two or three landmarks]. [Surface contact and continuation of paths]. [Local material wear, clutter and water behavior]. [Lens, exposure and color]. Keep [invariants]. Exclude [specific failure modes]. One frame, [aspect ratio].

## 3. Check additional viewpoints

Use the same approved master as input to each new view. Hold weather, geometry, lens and object identities fixed in the prompt. Change one camera instruction per image. Include both lateral views, an elevated view, an approach and views looking along the route. Use a closer framing for material studies. Do not chain independent generations when the goal is spatial consistency.

Compare landmarks in order of occlusion, bank connections, number of supports, relative height and whether the same obstacles remain on the same bank. Camera reversal can swap screen left and right. Label banks by world landmarks. Reject positions that would require moving the bridge or changing the river course. Record unresolved areas.

The [v3 view set](study/field-photo-v3-views/README.md) preserved the mood but changed individual rocks and posts. The [camera experiment](study/crossing/README.md) demonstrates limited parallax from estimated depths. It cannot reveal hidden geometry. Use independent views as visual evidence with uncertainty. Never treat them as calibrated photogrammetry.

## 4. Ingest a supplied sequence

Preserve the supplied file. Inspect its actual dimensions, frame count and timing. Decode the composited frames to PNG in presentation order. Keep duplicates until the review is complete. The following commands run from the project root and require FFmpeg and ffprobe. Use a new directory when trying another input.

```sh
src=jungle/reference/study/crossing/supplied
ffprobe -v error -show_entries stream=width,height,duration,nb_frames -show_entries frame=pts_time -of json "$src/panorama.gif"
mkdir -p "$src/recheck"
ffmpeg -n -v error -i "$src/panorama.gif" -fps_mode passthrough -start_number 1 "$src/recheck/frame-%02d.png"
```

The [user GIF](study/crossing/supplied/panorama.gif) yielded eight 438 × 439 frames at 180 ms intervals. Inspect the sequence for cuts before interpreting motion. Frames 04 and 05 face opposite ways. Never interpolate a continuous camera path from that jump. No new animation is needed for this step.

## 5. Restore detail while keeping the originals

Use one original frame per image edit. Apply the same [restoration prompt](study/crossing/supplied/high-res/prompt.txt) independently to each. Save under high-res/ using the same frame number. Verify count, file type and dimensions. Compare the silhouette and connections with the original at the same display size. The [eight restored PNGs](study/crossing/supplied/jungle-frames-hd.zip) are 1254 × 1254. AI inferred small features such as nails, rope strands and some posts. Use them for appearance. When geometry conflicts, prefer the supplied frame and a single physically consistent model.

| Source | Primary use |
| --- | --- |
| [01](study/crossing/supplied/frame-01.png) and [08](study/crossing/supplied/frame-08.png) | Front layout, waterline, palette and paths |
| [02](study/crossing/supplied/frame-02.png) and [03](study/crossing/supplied/frame-03.png) | Waterfall bank, oblique deck and entry |
| [04](study/crossing/supplied/frame-04.png) and [05](study/crossing/supplied/frame-05.png) | Trail continuity, rail height and deck width at eye level |
| [06](study/crossing/supplied/frame-06.png) and [07](study/crossing/supplied/frame-07.png) | Opposite side, cave edge and step placement |

## 6. Turn close-ups into implementation tasks

Use the [Jungle detail study](study/details/index.html). Crop existing pixels to keep the view fixed. Define each box as x, y, width and height in pixels measured from the top left. Record the source frame, a visible difference, the smallest plausible change, the scene module and a test at a second angle. If the view is missing, label it unknown. Only generate an additional angle when existing evidence is insufficient.

Prioritize connected geometry, then silhouettes and occlusion, then light and materials. Check whether a defect changes the outline. If it does, fix geometry before normal maps. Use separate material samples when required. For PBR, keep albedo free of cast shadows, use linear data maps for roughness and normal vectors, and check tiling at the intended world scale. A photograph with shadows is a reference, not a measured material map.

## 7. Run a trial and record results

1. Save a baseline render, camera pose, viewport, time and active switches. Use the same values for the next render. Compare square targets in a square viewport or mark the corresponding region in the wide frame. Avoid stretching.
2. Select a single structural issue. Change the model once and check it from every relevant angle. Keep the references outside the rendered 3D scene.
3. Review both landings at deck height, then the whole span at pool height. Confirm that rocks and plants do not block access. For water, compare moving reflections at two heights. For foliage, inspect silhouettes against the sky and shadows on the ground.
4. Run npm run build. Record shader errors, submitted triangles, draw calls, rendering device and target frame timing when available. Keep screenshots and separate unmeasured claims from observations.
5. Log the result, failure modes, next change and any user correction. Keep unresolved differences explicit. Only generalize the process after another trial.

### Trial record template

```text
Scene and date
Source files and provenance
Target camera and aspect ratio
Fixed landmarks and connections
Prompt revision and image input
Selected image and reason
Rejected image and failure
Frame ID and crop rectangle
Observed mismatch and confidence
Proposed change and affected file
Verification camera and acceptance condition
Before and after captures
Device, build result and performance observations
Remaining uncertainty and next action
```

Successful reproduction means that another person can identify the selected evidence, recover the original frames, recreate the crops and run the same checks. Identical pixels from a new generation are not required.

## When a surface is missing

Name the missing information first. For example, the GIF shows the rail spacing but hides how a board is supported. Preserve the closest source frame, request one oblique view of the joint, and record the prompt and parent frame. Keep inferred details in a separate folder. Reject any new image that changes the known span, scale, material or connection. Use a generated close-up to propose construction, never to move a measured landmark. Verify the proposal from both the ordinary cameras and an inspection orbit.

The [Jungle reconstruction log](../rebuild/PROCESS.md) records the first practical trial. See the [underside hypothesis](../rebuild/assets/underside.png) and [input notes](../rebuild/assets/prompts.md).

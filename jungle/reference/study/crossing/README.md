# Jungle crossing · Camera references

[Original 8-frame GIF](supplied/panorama.gif) · [Wide target](crossing.png) · [Prompts](prompts.txt)

## Source views

The supplied GIF contains eight 438 × 439 frames at 180 ms intervals. The PNG files preserve the decoded frames without interpolation.

| Frames | Use |
| --- | --- |
| [01](supplied/frame-01.png), [08](supplied/frame-08.png) | Main silhouettes, paths on both banks and the return to the opening shot |
| [02](supplied/frame-02.png), [03](supplied/frame-03.png) | Oblique approach and near landing |
| [04](supplied/frame-04.png), [05](supplied/frame-05.png) | Entry posts, deck, handrails and trail transitions looking in opposite directions |
| [06](supplied/frame-06.png), [07](supplied/frame-07.png) | Reverse oblique views and the relationship between the cascade and the deck |

Keep one continuous trail across the deck. Check both landings at walking height. The GIF jumps between viewpoints, so do not use its timing or individual plank counts as camera calibration data.

## Local camera study

Run the project's Vite server and open [wide](./index.html) or [square](./index.html?square). Both use the same camera loop and solid bridge geometry. The square composition uses the supplied preview as a guide. The terrain plates were generated separately with ImageGen. Each plate is projected onto a surface with manually estimated depth. The surfaces only represent what is visible from the front. Water and foliage are still. The route stays close to the source view to limit stretching. This is a separate reference study, independent of the playable scene.

[Wide loop](wide.gif) · [Square loop](square.gif)

Each loop has 80 frames at 10 fps. For each format the frames directory stores four PNG samples at phases 0, 0.25, 0.5 and 0.75. To capture any other phase, load the study with the capture query parameter and call window.capture(t) with a normalized time from 0 to 1.

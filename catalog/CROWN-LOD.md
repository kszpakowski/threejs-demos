# Leafy crown spray preview

Run `npm run dev`, open the catalog and select **Leafy crown spray**. In Settings, use **Automatic** and **Play round trip**. Drag Near–Far to stop at a specific distance. Choose **Full** or **Reduced** to inspect the same camera pose at either resolution. Wireframe, light and camera presets also work. The Settings triangle count follows the preview. The Geometry tab, quality review, saved variants, code and GLB use the full asset. The Jungle renderer does not import these preview controls.

The viewer estimates projected pixels from the longest normalized dimension, drawing-buffer height, vertical FOV and orbit distance. Above 90 pixels the original blades are untouched. Between 90 and 40 pixels the original grid moves onto the smaller surface with a smoothstep curve, interpolating position, normal and UV together. At 40 pixels and below a compact grid takes over. The intermediate mesh keeps the full triangle count. Reversing the camera retraces the same curve without a timer or opacity overlap.

| Geometry | Full | Reduced |
| --- | ---: | ---: |
| Leaves | 25 | 25 |
| Leaf grid per blade | 6 × 10 | 3 × 5 |
| Leaf triangles | 3,000 | 750 |
| Wood triangles | 370 | 370 |
| Total triangles | 3,370 | 1,120 |

## Validation

With Vite running, use `JUNGLE_METAL=1 node catalog/checkCrownLOD.mjs`. The test checks all four variants, then samples the default shoot at 15 projected sizes in both directions. It compares motion at each boundary with the same small camera change at locked detail. The metric sums the largest absolute RGBA-channel change per pixel in a 128 × 128 crop. It also checks playback and mobile width. Captures go to the printed temporary directory.

Chrome on Metal, 1,440 × 900 viewport, 826-pixel canvas height, studio light, seed 42. The 110-pixel render matched the pre-change library byte for byte. All 15 return samples were identical to the outward samples. Across 90.01 → 89.99 pixels, both automatic and locked full had a summed change of 1,207. Across 40.01 → 39.99 pixels, automatic measured 671 and locked reduced 678. The distant images differ under magnification. Independent upper, lower and overall reviewers found no visible pop in sampled motion. Existing repetition in leaf veins and an exposed terminal twig remain. This is a comparison to the current catalog asset, not a new botanical fidelity rating.

A repeatable camera sweep from 655 to 35 projected pixels and back sampled 119 animation-frame intervals after warm-up. The original viewer measured 120.5 FPS and automatic 120.0 FPS, both at 9.1 ms p95. A separate synthetic 64 × 64 array of instanced shoots, 1,920 × 1,920 buffer, orthographic motion and no shadows, submitted 13,803,520 versus 4,587,520 triangles. Both reached about 120 FPS. These callback rates do not measure GPU time. The preview updates a single mesh on the CPU. The [Pool implementation](../jungle/rebuild/CAMERA-PERFORMANCE.md#pool-crown-shoot-lod) uses instanced geometry and selects detail separately for the main and reflected cameras.

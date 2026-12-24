---
name: build-spatial-effects
description: Create or diagnose spatial effects such as streams, spray, dust, smoke, exhaust or light shafts. Use for flat layers, unnatural particles or incorrect depth interaction.
---

# Build Spatial Effects

Define the source, path, receiver, direction, lifetime and real scale. Establish how the effect begins, interacts with geometry and dissipates. Anchor emission to the actual animated surface or collision point.

1. Build the large moving volume or surface first. Inspect its silhouette in neutral shading. Use flow-aligned coordinates and displace along the appropriate normal. Inspect forks, turns and joins for folding or multiple layers crossing the same pixels.
2. Layer secondary structure at the right scale. Separate sparse ballistic particles from diffuse mist. Use perspective sizing, projected velocity, coverage for subpixel particles and soft lifetime fades. Vary breakup without jittering stationary anchors.
3. Inspect wireframe and depth with individual components toggled. Check opaque depth, transparent ordering, alpha conventions, reflection participation and bounds. Fix the source of intersections before adjusting opacity.
4. Compare impact, side, reverse and distant views at several times. Verify source continuity, contact response and disappearance at boundaries. Check overdraw and particle budget on target hardware if available.

## When a stream looks disconnected

Inspect the approach, lip, free fall and receiver from a side angle and the installed camera. If geometry exists but a bright arc crosses empty space, inspect the shelf profile and water path together. Dimming the arc can leave a hidden break. Fit the upstream rows to the shelf and blend back into the existing trajectory before the first fixed impact. Check lower vertices against spray origins and preserve the landing through animation.

Compare at least two water clock samples. If mist forms a solid patch, adjust emitter extent and opacity separately before increasing particle count. Check that the plume dissipates against both foliage and rock. For rain, compare exposed water with sheltered patches and verify that the rain mask and surface response agree. See the [canopy waterfall passes](../../../jungle/rebuild/WRECK.md#canopy-waterfall-review).

## Independent check

Ask a reviewer to trace the effect from its origin to its endpoint in the reference and render. Ask where scale or continuity first fails. Provide diagnostic layers after their initial observation and return a matched motion sample for verification.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

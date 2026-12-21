---
name: stream-world
description: Partition and stream a large world when measured visibility, loading or memory constraints justify region ownership, LOD transitions or resource disposal.
---

# Stream a 3D World

Keep both sides of a traversable seam resident throughout the visible approach and reversal. Test cold entry for missing surfaces or a visible swap. Follow [connected locations](../expand-scene/SKILL.md#connected-locations).

Confirm a measured limit or an explicit streaming requirement. Record the unpartitioned route and memory, frame-time and loading baseline. Start with one representative boundary and a reversible implementation.

1. Define region IDs, bounds, neighbors and owners for shared edges, resources, transforms, baked data and persistent state. Use stable seeds independent of visit order. Preserve a common coordinate frame or define origin rebasing.
2. Set preload distance from observed load latency, movement speed and visibility. Account for teleports and reverse movement. Distinguish requested, loading, ready, active, retiring and failed states. Guard against stale asynchronous completions.
3. Align adjacent geometry and collision at different detail levels. Use hysteresis to avoid repeated swaps. Keep shared resources alive while referenced. Preserve a valid fallback and avoid activating incomplete routes.
4. Cross both directions, reverse during load, revisit after eviction, simulate a failed load and inspect distant silhouettes and reflections. Track memory after repeated cycles, visible stalls, duplicate IDs and missing collision. Compare to the baseline before expanding coverage.

## Independent check

Give one agent ownership of the shared edge and others disjoint region interiors. Ask a read-only reviewer to inspect seams from both sides during transitions. Ask a lifecycle reviewer to compare counts after eviction and reload. Keep these tests distinct from a static screenshot review.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

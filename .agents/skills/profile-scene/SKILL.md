---
name: profile-scene
description: Investigate low FPS, movement stalls, excessive draw calls or memory growth in 3D scenes. Use to establish a target-device baseline and validate optimizations.
---

# Profile a 3D Scene

Establish the symptom, target device and budget. Record build, renderer backend, actual GPU or software renderer, viewport, drawing buffer, effect flags and asset readiness. Preserve a runnable baseline before scheduling or quality changes.

1. Replay the same route with fixed input timing. Separate cold load, first movement, warmed idle, drag and recovery. Record median and p95 frame intervals, counts, spikes and repeated runs. Distinguish callback timing from GPU time.
2. Count actual draws and offscreen passes, uploads, recompiles and invalidations. Inspect whether input events and animation both request full work. Isolate one pass at a time and restore it between trials.
3. Test the narrowest causal change. Coalesce redundant requests, preserve the last camera pose, reuse valid work and separate update rates only where stale state is acceptable. Keep user quality settings fixed unless a tradeoff is requested.
4. Repeat the same measurements. Compare matched frames, motion, pause and reset. Verify that improvements in median time do not hide worse tail latency. If the target hardware is unavailable, state what was simulated and leave target results open.

When extending a world, include an old camera facing the new area from behind an occluder. Large instance bounds can submit a whole region in main, mirror and shadow passes. Compare visible, hidden and restored batches before changing visibility rules. Keep shared ground continuous. Verify both crossings and elevated orbits for popping and first-use compilation. Report screenshot readback latency separately from frame timing.

## Independent check

Assign a performance reviewer the raw trace and route without the preferred explanation. Have a separate visual reviewer compare anonymous baseline and candidate images when preserving quality is critical. Require evidence for both timing gains and image parity.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

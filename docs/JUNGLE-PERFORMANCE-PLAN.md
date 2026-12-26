# Jungle performance plan

## Original investigation before the profiler repair

Working tree based on f662e74 with local walking changes. Production Vite build, headless Chrome 144, ANGLE Metal on Apple M1 Pro, 960 × 540 CSS, 1440 × 810 buffer, Quality, all effects on, assets ready at 18.17 s in this run. The old profiler stopped on its first P trial because P started walking. The repaired profiler uses graphics controls directly. See the [matched experiment](../jungle/rebuild/CAMERA-PERFORMANCE.md#pool-spatial-partition-and-visibility) for the new baseline and measurements.

| Flight | Intervals | Effective FPS | Median ms | p95 ms | Median CPU render span ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pool → Cenote A | 109 | 19.9 | 16.7 | 213 | 3.0 |
| Cenote A → Pool | 50 | 8.7 | 121.1 | 233.5 | 6.2 |
| Pool → Cenote A repeat | 109 | 20.0 | 16.9 | 204.9 | 2.9 |

The first outbound flight spent 3.72 seconds in consecutive intervals above 100 ms. No shader compilation or initial buffer allocation occurred during those first two flights. Animation callback intervals include scheduling and waiting. CPU spans measure submission, and neither metric measures GPU execution directly. No earlier revision was rerun under identical conditions, so attribution to a particular art change remains open.

Two short stationary Pool samples (7 and 6 frames) had median intervals of 203 and 208 ms. Each frame submitted 1,503 draws and 54.84 million triangles across all passes. Cenote A had 24.9 ms median and 7.7 million median triangles. The Pool's frame time exceeds both the 83 ms mirror and 167 ms shadow periods. In frameLoop.js every such frame refreshes shadows, reflections and lighting, including the depth pass. Getting below those deadlines can restore idle reuse. Travel still needs fresh camera-dependent buffers.

## Where the triangles go

A separate temporary probe wrapped renderBufferDirect and grouped counter deltas by target and ancestor for one stationary Pool frame. The default backend run timed out at the loader. The Metal rerun succeeded.

| Target | Total millions | Upstream terraces subtree, millions |
| --- | ---: | ---: |
| Main | 14.34 | 3.40 |
| AO / mist depth | 14.10 | 3.36 |
| Pool reflection | 13.65 | 3.40 |
| Sun shadow | 12.75 | 2.15 |

Upstream accounts for 12.31 million submissions (22%). This is a candidate for visibility testing, not an estimate of removable work or time. Start by mapping contributing pixels and casters per cell. The remaining 42.54 million submissions also need attribution by stable mesh ID. Compare main-only counts with the older 4.04 million Pool observation in [Camera performance](../jungle/rebuild/CAMERA-PERFORMANCE.md) only directionally because conditions differ.

## Delivery order

1. **Establish a repeatable comparison.** Pin daylight, weather, seeds, viewport and animation times. Capture the same camera poses by route time, independent of FPS. Run three warm loops plus a cold launch, a stationary interval, drag, walking and recovery. Track p50, p95, longest stall, submitted triangles and draws per pass, uploads, shader compiles and resident bytes. Use asynchronous GPU timers when supported and discard disjoint samples. Repeat in the user's foreground browser. Compare a known fast revision with the same harness.
2. **Cull only proven invisible work.** Extend rebuild/cells.js beyond its current large opaque instance batches. Partition the most expensive broad meshes by spatially coherent index ranges sharing vertex buffers. Include wind and displacement in bounds. Select cells independently for the camera, reflected frustum, AO depth and sun. Conservatively bound shadow casters by extruding visible receiver bounds toward the sun. Keep off-camera casters and reflected scenery. Measure draw growth against saved work.
3. **Reuse valid results.** In ambientOcclusion.js keep the existing shared depth for mist and AO. Replace global material swaps with active cell lists. Track depth changes separately from shadow changes. Only reuse depth when camera, projection, resolution, contributors, alpha cutouts and deformation are unchanged. Prototype static sun depth plus dynamic casters at the same shadow texel grid, combining nearest depths before filtering. Invalidate on sun, target, caster or residency changes. Wind-driven foliage stays dynamic. Measure the copy and composition overhead before adopting.
4. **Protect the quality budget.** Keep current resolution, samples, wind, reflections and lighting. Test 33.3 ms p95 first, then 16.7 ms. Reserve 20% of the chosen budget before adding effects. Compare aligned color, depth, shadows and water during travel, reverse travel, elevated views, close-ups, paused reset and weather changes. Require exact agreement for deterministic culling tests and investigate any difference beyond baseline noise. Treat approximations such as impostors or temporal reconstruction as separate experiments requiring visual approval.

## Scaling to 100× traversable area

The current start function constructs all regions, bakes lighting globally and warms six poses. Hiding a group saves some draws but leaves construction, memory and registration costs. Keep one coordinate system and one scene. Separate region residency from per-pass visibility.

- Pilot Pool ↔ station across the existing ridge. Keep shared ground and collision continuous. Give each cell a manifest with conservative bounds, neighbors, dependency IDs, stable seeds, shared edge ownership, persistent interaction IDs and baked lighting with a neighbor margin. Compare seam lighting to the original global bake.
- Build immutable geometry and bake data offline where possible. Decode in workers, transfer typed arrays, then budget uploads and shader warm-up on the main thread. Register and unregister cells with AO, wind, lighting, picking and collision. Reference-count shared geometry attributes, materials and textures. Dispose unique resources on eviction and cancel stale loads.
- Preload before first visibility, including mirror and shadow visibility. Add maximum travel speed times p99 fetch, decode, upload and warm-up latency plus a margin to the sightline distance. Keep both sides resident through reversals. Direct URLs load their own visible set first. Retain the last complete route if loading fails.
- Test 1×, 10× and 100× manifests with the same local view. Require near-flat resident bytes, submitted work and startup time for identical visibility. Cross, interrupt, reverse, reload after eviction and simulate load failure. Check repeated loops for leaks and first-use stalls. Test elevated views separately. If 100× more detail is simultaneously visible, streaming alone cannot guarantee unchanged quality at constant cost. Use terrain and canopy occlusion in the world design.

The first implementation covers the benchmark, cell grouping, vertex bounds and the visible reflection footprint. The [Pool crown shoot trial](../jungle/rebuild/CAMERA-PERFORMANCE.md#pool-crown-shoot-lod) reduced submitted geometry without a measurable stationary FPS gain. Static shadow caching, terrain occlusion and regional streaming remain separate experiments.

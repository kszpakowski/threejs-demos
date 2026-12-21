# Real-time rendering catalogue for Jungle

Use this as a selection guide for new assets and a review checklist for existing ones. The scope is a Three.js r180 WebGL scene with fixed comparison cameras and an inspection orbit. The source links document the algorithms and API concepts. The cost estimates and proposed uses are engineering judgments for this scene. Check the installed version before copying an API example from the live documentation.

## What the two demos already teach

The table records the entry state of the waterfall study. Later passes can extend the rebuild. A shared module can be imported without activating every feature. Follow the actual calls from [the original entry point](../main.js) and [the reconstruction entry point](main.js) when checking a change.

| Subject | Original implementation | Reconstruction baseline and transfer check |
| --- | --- | --- |
| Rock silhouette | [Subdivision, welding and height displacement](../rockDisplacement.js) | [Noisy boulder vertices and folded arch](gorge.js). Match the large ledges first. Use shared displacement at connected seams and reproduce it for placement queries. |
| Stone surface | [Triplanar minerals, world noise, moss splatting, wetness and normal perturbation](../rockTexture.js), [packed mineral field](../mineralMap.js) | The cave, banks and rock instances share these shaders through [instances](../instances.js). Refit the humidity field and waterline to the new layout. |
| Waterfall | [Curved jets](../water.js), [advected turbulence, opacity and vertex offsets](../waterfall.js), [droplets and mist](../spray.js) | [Ledge-driven ribbons](gorge.js) start with a fixed noise sample. Rebuild the flow coordinates along each local trajectory. Share impact locations with wetness, foam and spray. |
| Pool | [Flow velocity](../flowMap.js), [refraction, absorption, Fresnel and synthetic bed](../riverOptics.js), [mirror camera](../reflections.js) | [Pool material](pool.js) reuses these modules with lower caustic contrast and local impact foam. A still frame can use a fixed flow phase. Inspect where eddies and reflected streaks start. |
| Bridge | [Timber wear, fibers, rope twists and roughness](../surfaces.js), [crossing geometry](../bridge.js) | [Span](span.js) has beveled boards, wood color and bump, vertex tint, tubular cables, procedural braid and instanced ties. Recompute abrasion from each board's local edges before merging it. |
| Soil and approaches | [Trails](../trails.js), [procedural ground material](../surfaces.js) | [Banks](banks.js) share elevations with the deck, split terrain by material and instance litter, stones and risers. Check for floating details on slopes. |
| Foliage | [Recursive branching](../fractalTrees.js), [plant profiles](../plantVarieties.js), [alpha masks](../leafMask.js), [surface-aware Poisson sampling](../ferns.js) | [Forest](forest.js) uses seeded clusters, folded leaves, masked cards and a backdrop. Sharing a frond mesh does not automatically transfer its root placement algorithm. |
| Lighting | [Filtered shadows](../softShadows.js), [one diffuse bounce and leaf transmission](../bounceLight.js), [GTAO](../ambientOcclusion.js), [volumetric shafts](../volumetricLighting.js) | The starting setup uses a hemisphere, directional light, PCF soft shadows and exponential fog. [Procedural materials](../procedural.js) contain the leaf lighting hook. Verify the bounce bake, depth and volume passes independently. |
| Submission | [Instancing](../instances.js), [pass updates and frame meter](../main.js) | The study combines instancing, merged geometry and on-demand redraws. Measure the main view, mirror, shadow, depth and fullscreen work separately. |

**Coordinate audit.** The original waterfall hit the water at XZ (6.1, −3.6) m. Search the old shader strings, CPU velocity field, spray bounds and fog density for those constants when transferring a technique. Derive new locations from the stream profile. For a winding cascade use distance to the nearest wetted segment, with a separate footprint for each pool impact. Keep scene-specific parameters local to each demo.

## Choosing a technique

Low cost usually means a small change to an existing shader or offline preprocessing. Medium means extra vertex work, texture samples, memory or localized overdraw. High usually means another view, large intermediate buffers, many samples per pixel or simulation. Actual cost depends on covered pixels, pass count and device. An expensive effect confined to a narrow strip can be cheaper than a simple full-screen effect.

### Stone, bark, wood and soil

| Technique and source | When to use it | Cost and failure to test |
| --- | --- | --- |
| [Metallic–roughness materials](https://threejs.org/docs/pages/MeshStandardMaterial.html) and [linear lighting](https://google.github.io/filament/main/filament.html) | Start here for every opaque surface. Mark color images as sRGB. Treat height, normal, mask and roughness values as data. Use dielectric response for stone, wood and leaves. | Low baseline. A highlight painted into albedo will stay fixed when the light moves. |
| [Vertex displacement, tangent normals and bump](https://threejs.org/docs/pages/MeshStandardMaterial.html) | Sculpt major shelf breaks in geometry. Displace secondary chips only where vertices support them. Use normals or height derivatives for pores and grain. | Medium. Bump cannot alter an outline. Inspect silhouette, shadow and contact together. |
| [Triplanar projection and procedural terrain](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-1-generating-complex-procedural-terrains-using-gpu) | Use normal-weighted projections for irregular stone, then mix mineral, moss and damp layers using height, slope and exposure. Align timber grain and rope fibers with local UVs instead. | Medium to high. Each projected map can require three lookups. Reorient normals before blending. Look for repeating streaks on vertical faces. |
| [Projected decals](https://threejs.org/docs/pages/DecalGeometry.html) | Add unique lichen patches, cracks, water tracks and wear around hardware. Reserve geometry for large broken edges. | Low per patch. Avoid stretching over sharp turns, depth fighting and many separate draws. |
| [Layered clearcoat and anisotropy](https://threejs.org/docs/pages/MeshPhysicalMaterial.html) | Try a thin reflective layer on a few visibly wet stone faces or directional highlights along fibers after fitting ordinary roughness. | Medium to high. Check near grazing angles. A uniform polished coating makes raw rock look varnished. |
| [Prefiltered environment lighting](https://threejs.org/docs/pages/PMREMGenerator.html) | Supply broad canopy and sky reflections to shaded wet stone. Capture or prepare an environment that agrees with the light direction. | Medium memory and preprocessing. A global map cannot reproduce local cave occlusion. Avoid duplicating the sky contribution. |

### Moving and still water

| Technique and source | Application | Cost and failure to test |
| --- | --- | --- |
| [Valve flow maps and phased blending](https://advances.realtimerendering.com/s2010/Vlachos-Waterflow%28SIGGRAPH%202010%20Advanced%20RealTime%20Rendering%20Course%29.pdf) | Encode the local downhill vector. Crossfade two offset samples to limit stretching. Anchor the first row of each ribbon to its lip and vary velocity across the width. | Medium. Watch for periodic pulses, uphill motion and visible restarts at ledges. Freeze phase for comparisons. |
| [Multi-scale wave geometry and normals](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) | Keep the pool nearly level. Apply small impact waves to normals and distort reflected detail with the same field. Use curved surfaces for the falling sheet. | Low to medium. Large displacements invalidate the flat mirror assumption. |
| [Planar reflection](https://threejs.org/docs/pages/Reflector.html) and [screen-space reflections](https://threejs.org/docs/pages/SSRPass.html) | Use the mirror for the pool. Consider screen-space rays for irregular wet stone only if environment highlights fail. | High. Mirrors redraw geometry. Screen-space rays lose hidden surfaces and need a fallback at image edges. Never reflect the mirror recursively. |
| [Scene-color refraction](https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-19-generic-refraction-simulation) | If the synthetic bed diverges from real underwater geometry, sample an opaque color buffer with normal offsets and reject foreground samples using depth. Retain distance-dependent absorption. | Medium to high. Test bank halos, objects crossing the waterline and off-screen samples. |
| [Approximate water caustics](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-2-rendering-water-caustics) | Restrict bright patterns to shallow illuminated bed areas. The reference has subdued overcast light. | Low for a modulated pattern. A moving bright lattice in deep shade breaks the lighting. |
| [Soft particles and reduced-resolution rendering](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-23-high-speed-screen-particles) | Use dense broken foam at the impact, ballistic droplets at sharp lips and a few soft mist sprites. Fade mist against opaque depth. | Medium to high overdraw. Keep crisp droplets at full resolution. Test dark outlines and intersections from the side. |
| [Grid-based 3D fluid simulation](https://developer.nvidia.com/gpugems/gpugems3/part-v-physics-simulation/chapter-30-real-time-simulation-and-rendering-3d-fluids) | Research option for interacting mist when art-directed motion is inadequate. A liquid free surface would require further modeling. | High memory and repeated grid passes. Defer for fixed comparison shots. |

### Vegetation and lighting

| Technique and source | Application | Cost and failure to test |
| --- | --- | --- |
| [Poisson disk distribution](https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf) | The first demo uses rejection sampling. Consider Bridson's active list and neighborhood grid for dense scatter. Project roots onto final surfaces and reject paths, steep faces and active channels. | Low at runtime when baked. Measure spacing after projection and inspect floating roots. |
| [Alpha testing, coverage and alpha hashing](https://threejs.org/docs/pages/Material.html) | Cut leaflets out of curved cards. Prefer coverage smoothing with MSAA where available. Hashing is an alternative for high-density layers. | Medium overdraw. Coverage depends on target samples. Hashing adds noise. Verify identical cutouts in shadow and AO depth passes. |
| [Hierarchical wind and foliage shading in Crysis](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis) | Combine branch bending and small leaf flutter with anchored roots. Use thin-sheet backlighting for leaves. Keep the comparison pose fixed. | Medium. Wind invalidates cached shadows and depth. Check for detached leaf cards and glowing shaded leaves. |
| [Shadow map filtering and bounds](https://threejs.org/docs/pages/LightShadow.html) | Fit the sun frustum to the crossing. Tune normal bias on wet edges and thin rails. Cache only when all relevant casters and light transforms are static. | Medium. Excess bias detaches shadows. Excessive coverage loses small details. |
| [GTAO](https://threejs.org/docs/pages/GTAOPass.html) and [baked occlusion or light maps](https://threejs.org/docs/pages/MeshStandardMaterial.html) | Use contact shading beneath stones, plank gaps and plant bases. Bake stable large-scale shelter if a second unwrap is available. | Medium to high for screen space, low runtime for baked maps. Avoid multiplying the same cavity twice. Check screen edges. |
| [Diffuse irradiance fields](https://research.nvidia.com/publication/2019-05_dynamic-diffuse-global-illumination-ray-traced-irradiance-fields) | Compare the existing static voxel approximation against offline irradiance probes for the cave. Dynamic ray-traced probes are a separate research path. | High for dynamic tracing. Probe spacing and visibility matter at thin walls. The existing bake does not require hardware ray tracing. |
| [Participating media in Frostbite](https://sebh.github.io/publications/) | For this small gorge, start with the existing camera-ray integration through a local mist field and shadowed sunlight. | High per pixel. Share depth with AO, reduce resolution and check halos. Avoid strong shafts under diffuse overcast lighting. |

### Performance options

- [Instancing](https://threejs.org/docs/pages/InstancedMesh.html) reduces submissions for repeated fronds, pebbles and bolts. Partition large batches spatially if most instances are outside the camera. Merge unique static geometry by material when independent transforms are unnecessary.
- [Distance-based LOD](https://threejs.org/docs/pages/LOD.html) can replace detailed crowns with cards and rope tubes with simpler profiles. Add hysteresis and compare silhouettes in the mirror. Keep inspection shots at full detail.
- [KTX2 textures](https://threejs.org/docs/pages/KTX2Loader.html) can reduce texture residency on supported devices. Test fine grain and mask coverage after transcoding. Keep editable originals.
- [Renderer statistics](https://threejs.org/docs/pages/WebGLRenderer.html) cover submitted work. Accumulate all passes for a frame before resetting counters. Measure moving and stationary cases separately on the target GPU. A software browser is useful for comparisons of framing and shader errors.

## Acceptance checklist for each future asset

1. Record its reference crop, scale, support points, wet or dry zones and the nearest intended camera distance. Label unseen surfaces as inferred.
2. Check the silhouette and contact in a neutral material from the primary shot and one side view. Repair geometry before adding high-frequency effects.
3. Pick one material family above. Record color space, UV orientation, real texture scale, roughness range and any displacement. Compare dry and wet surfaces under the same exposure.
4. Decide explicitly whether the object casts, receives, appears in the mirror, contributes depth to AO and shafts, and participates in the bounce bake. Match masks and deformations across passes. Exclude atmospheric sprites from opaque depth.
5. Freeze seeds, camera, light and time. Capture one change at a time. Ask an independent reviewer to name the largest remaining difference and a control view that must remain unchanged.
6. Record frame time, draw calls, triangles, render-target sizes and device when measured. Keep a lower-cost fallback. Record the decision and any rejected techniques in [the process journal](PROCESS.md).

## Waterfall pass integration

The first table is the pre-study audit. The [waterfall review](PROCESS.md#waterfall-study) records what changed. The [common setup](lighting.js) now runs after the detailed models are assembled. It enables filtered contact-hardening shadows, voxel bounce, GTAO and low-density volumetric scattering. Alpha-tested leaves keep the thin-sheet shader. The shadow map is static while the geometry and sun are fixed.

- **Stone** uses displaced vertex positions, triplanar material layers, a centerline-based wetness field and a directional sky highlight approximation. The original displacement texture method remains useful for other meshes. Here baked vertex positions keep raycasts and shadow silhouettes aligned.
- **Water** uses [three channel profiles](cascade.js), shared bed geometry, local turbulence, two scaled spray emitters, a [flow map and two foam centers](pool.js). Compare the mirror with **P**. Spray and translucent water stay outside the opaque depth pass.
- **Planting and debris** use [seeded surface sampling](riparian.js), minimum distances for fern roots, tangent placement for fallen leaves, masked fronds and tapered tubes for roots. The original recursive tree generator remains a candidate for the canopy pass.
- **Wood and fiber** use board-local wear calculated before merging, bump and base color, plus procedural abrasion on braided cables and lashings.
- **Inspection** uses **A** for GTAO, **H** for scattering in the air, **J** for baked light and **K** for thin-leaf light. For meaningful performance data, measure the target device separately with the camera moving. An idle, on-demand frame has no useful FPS value.

## Cave pass integration

- **Vault geometry** in [cave.js](cave.js) sweeps a surveyed rim through a series of widening and narrowing sections. Coarse section offsets establish the silhouette, longitudinal flutes cut through the outline and higher-frequency shader detail breaks up exposed planes. [Limestone prototypes](limestone.js) share displaced vertices across rendering, shadows and placement.
- **Shelter** uses a local approximation of daylight loss with tunnel depth. Apply it after the planar reflection blend and modulate the fog contribution in the same region. The existing voxel bounce, GTAO and filtered sun shadows remain active. This artistic falloff does not calculate sky visibility. Check it from both sides of any new opening.
- **Surface attachments** use [surfaceProbe and rootNetwork](attachments.js). Pass all opaque supporting meshes, including neighboring instances, once their final transforms and geometry are available. The probe returns the nearest world position and a normal corrected for nonuniform scaling. CPU probes cannot see shader-only displacement. Use an equivalent displaced proxy in that case.
- **Plant distribution** in [cavePlants.js](cavePlants.js) reserves bare rock around the central notch and uses seeded minimum distances inside plant pockets. Fork secondary roots at different heights. Split the path at large depth jumps and inspect oblique views for floating segments.

**Shallow contact** uses the same stone footprint for the mesh and a soft, ripple-distorted shadow in the analytic river bed. Limit the loop to the sheltered inlet. This technique is useful for a few fixed rocks. A large shoreline would benefit from a baked depth or distance field to keep per-pixel cost bounded.

## Model review checklist

| Subject | Applied technique | Check before reusing |
| --- | --- | --- |
| [Forest](forest.js) | Curved palm leaflets with local UVs, masked shoots, instanced understory and procedural bark | Check leaflet size against sky gaps. Inspect alpha edges, backlighting, veins and camera clearance from both sides. |
| [Plant materials](../surfaces.js) | Derivative-filtered ribs, vein masks, wax variation, mottling and edge discoloration | Use blade UVs for anatomy and world coordinates for local moisture variation. Check the nearest leaf and the distant canopy separately. |
| [Crossing](span.js) | Cable twist, modeled wraps, edge wear, plank gaps and grain | Inspect contact and attachment first, then look for aliasing down the span. |
| [Banks](banks.js) | Surface-seated steps, roots, gravel and patches of vegetation | Check triangle orientation, step ends and continuity at both sills. |
| [Cave](cavePlants.js) | Local surface queries against indexed rock patches | Verify hit positions against full geometry, especially at seams and ledges. |
| [Cascade](cascade.js) | Ledge-following water sheets, turbulent breakup and localized spray | Keep separation at projecting rocks and concentrate foam at impacts. |
| [Pool](riverbed.js) | Refracted bed lookup, gravel variation and depth attenuation | Project visible landmarks through the water surface. Inspect with reflection enabled and disabled. |

## Crown detail and animated water

- [Four terminal sprays](crowns.js) share an sRGB texture with native opacity. Each variant has a curved grid and a separate stem pivot. Instance batches reuse these four geometries. Apply the same alpha threshold to the depth prepass to avoid rectangular occlusion. Invalidate the cached sun shadow when the asynchronous map loads.
- Branch centerlines use a common elbow with two tapered extensions. The terminal cards start at their endpoints. Check their origins in oblique views. Use individually swept geometry on the focal palms where pinnae cross the sky.
- [Sky visibility](skylight.js) averages nine upward transmittance estimates in the diffuse bounce volume. The alpha channel holds visibility. Directional lighting uses two frequencies of projected canopy noise. This approximates a porous overhead canopy in addition to the geometry shadows.
- A single clock advances the flow map, wake phases, falling sheets and spray. Water is excluded from solid depth. Refresh occlusion, shadows and light shafts at up to 6 Hz during wind playback with a stationary camera. Refresh the mirror at up to 12 Hz during playback and immediately on camera changes. Reset to time zero before judging a still.

## Wind and spray response

[Wind deformation](wind.js) uses a shared traveling wave above the bank and a faster leaf component weighted by squared distance along the blade. The UVs of branch cards refer to different atlas quadrants, so use their local longitudinal coordinate. Transform world displacement back through the orthogonal instance axes to preserve its direction under rotation and nonuniform scaling.

Project each plant origin onto the three channel polylines during scene construction. Store the strongest local outward vector as an instance attribute and attenuate it by 3D distance and wetted width. The shader adds downstream bias and pulsed lift near the falling water. This approximates air movement without a fluid simulation. Keep shader deformation consistent in color, occlusion depth and shadow depth. Check temporal lag from cached lighting on close foliage before raising refresh rates.

## Choosing maps for a material

| Data | Purpose | Current use or reason to omit |
| --- | --- | --- |
| Base color | Diffuse reflectance in sRGB | Generated scans of foliage, bark and timber. Avoid lighting gradients in this layer. |
| Normal | Tangent-space directions for small-scale lighting | Periodic 512 px linear maps for bark and sawn wood. These approximate fiber relief independently of the generated color and cannot locate every knot. |
| Roughness | Spread of the specular reflection | Linear green channel in a separate texture for both wood types. Moisture and wear modify the sampled value. |
| Height | Scalar relief for displacement or normal derivation | Wood height is a temporary field for computing normals. The original study displaces rock geometry. The rebuilt rock material perturbs normals using a shader height gradient. |
| Opacity | Holes and leaf outlines | RGBA specimen alpha and separate cutout masks for smaller plants. |
| Occlusion | Attenuation of indirect light | Screen-space contact shading and baked sky access. Avoid baking the same shadows into moving foliage. |
| Metalness | Conductor fraction | Wood and bark are dielectric throughout. A constant zero saves a texture lookup. |
| Transmission or thickness | Light passing through a thin object | The leaf shader estimates thickness and adds backlighting. A measured thickness map would help on close leaf shots. |
| Flow | Local direction and speed of water | Drives two offset water samples and turbulent distortion. |

Use the [stem axes](timberline.js) for branch attachment, including lean. Use [shared seam positions](span.js) to vary plank widths without overlap. Check the same bent board surface when positioning fasteners and litter. Use independent controls for shape, color, surface normal and reflection spread.

## Waterline contact and spray

[Waterline geometry](waterline.js) intersects the rendered rock triangles with the mean water plane in world space. A 640 × 640 single-channel texture records unsigned distance within 0.8 m of these contours. This captures the base of a cliff even when the upper surface overhangs the pool. Rebuild the field after changing static rocks or the mean water elevation.

A nonuniform grid concentrates vertices near the channel. The vertex shader combines short waves, reflected ripples near stone and decaying plunge waves. The fragment shader evaluates the height gradient for refraction and reflected highlights. Floating leaves use the same height function. The mirror camera remains planar. The contact field follows the mean water level, so a wave can temporarily cover a low rock. This is a visual approximation of contact, without fluid dynamics.

The foam film uses distance, wave phase and two moving noise bands. A single point cloud emits fading surface bubbles around the contour. Five other emitters produce airborne spray and mist over the cascade. Inspect the result at the actual output resolution, since small projected droplets can disappear against the white sheet.

## Coordinated surface maps

| View | Implementation | What to check in motion |
| --- | --- | --- |
| Cave | [Vault relief](vaultRelief.js) projects a 64 × 64 height field before placement. [Rock shader](../rockTexture.js) adds fine normal slopes, occlusion and roughness in the same coordinates. | Check the silhouette, overhangs and mirrored tile seams under grazing light. |
| Cascade | A second triplanar projection blends moss into crevices. The flow profile keeps the active channel slick. | Check for moiré in the moss and sparkling highlights on wet ridges. |
| Steps and landing | [Trail maps](trailMaps.js) record wear, debris and ground contact. | Look for floating pebbles or repeated patches on the approach. |
| Bridge | [Cordage](cordage.js) follows the twist of the strands. [Timber relief](timberMaps.js) follows the board grain. | Look for slipping grain and check thin fibers against sky and shade. |
| Pool | [Bed field](bedField.js) and [riverbed](riverbed.js) share submerged stone placement with the refraction shader. | Track individual cobbles as the view changes. Check for sudden changes of depth. |
| Understory | [Leaf profiles](foliage.js) combine cutouts, veins, relief and approximate transmission. | Inspect both sides against the canopy while the plants move. |

Generate the rock data with [the bake script](bakeKarst.mjs) using the [source prompts and channel layout](assets/prompts.md). Only color textures use sRGB. Preserve linear data and unassociated alpha in the detail map. Reflect the sign of each normal component when mirroring the corresponding coordinate. Fade displacement near the waterline and recompute normals before probing the surface.

Height, visibility and roughness inferred from a single color image are estimates. Check dark mineral stains for false cavities. The extra rock and moss lookups increase texture bandwidth. Compare frame rate at fixed resolution on the intended GPU.

## Trunk silhouettes and surface detail

Keep the centerline fixed while testing cross sections. [Trunk geometry](trunkGeometry.js) samples six growth patterns, with five to seven buttress ridges and four localized scar rims per pattern. The ring distribution favors the base. Average seam normals after deformation. Nearby substantial stems use 36 sides and 56 intervals (4,104 triangles), with 14 sides and 22 intervals (644 triangles) for the other stems. The choice is fixed by planting position and stem size to avoid switching geometry during camera moves. Check placement again when extending the trail outside this area.

The [surface bake](bakeSurfaces.mjs) runs offline. Match the sign of the vertical normal to the loader's row order. The [surface loader](surfaceMaps.js) marks only color textures as sRGB. Four small tiles carry estimated height in alpha. The trail uses height gradients for normals, the hemp and leaf shaders modulate roughness, and submerged gravel modulates sediment shading. Keep the existing twist, contact, tissue and bed fields for structure at larger scales.

## Planar reflection visibility

Use P in the Pool study while paused. The rebuilt pool uses a 768 × 768 planar target. The mirror reflects the scene across the mean water plane and samples it through the animated normal field. Reduce the UV offset if the reflected canopy breaks into unrelated patches. A view-dependent artistic boost supplements the water Fresnel term. Fade that boost over aerated water and retain a clear view of the bed in the near shallows. The comparison in validate.mjs changes only the reflection switch. Review both files visually because a pixel difference alone does not establish a correct projection.

## Suspended footbridge

[Hangers and hitches](lashings.js) are open paths. Follow the lower bearer, climb past the plank edge, wrap the waist rail and finish around the upper rail. Size each turn from the two cord radii. Offset successive turns along the rail, bring the working end across the standing line and allow a short tail. At each post, approach the outside tangent of the timber and increase the radius where a new turn crosses the earlier wraps. Keep the rope coordinate proportional to arc length. Check negative space at the crossing from both ends of the bridge.

[The solver](suspension.js) integrates a tensioned span around its authored static sag. The two end stations remain fixed. Nineteen moving stations carry four displacements each. Separate vertical channels let the deck roll. Two lateral channels couple the deck and handrails through the hangers. The fixed 120 Hz semi-implicit step evaluates all accelerations before updating velocities. Neighbor damping limits short waves. Wind excites the span during normal playback.

The test load models an 8.6 second crossing with 18 footfalls. A 76 kg equivalent moving force is shared by adjacent stations, with a small alternating lateral bias. The assumed section mass and stiffness are artistic controls. The model omits rope self-contact, knot friction and material failure. Knots retain their authored shapes while the suspension moves.

Upload the 21 station vectors once as a shared uniform array. Timber and fittings use plank centers. Cables use continuous interpolation. Apply the same position function to color and depth shaders so shadows, occlusion and reflections follow the bridge. The model uses rest-pose shading normals for small rotations.

## Branch structure and small wildlife

[Branch meshes](limbs.js) sample the radius at successive rings and add longitudinal ridges with a slight asymmetric sweep. A primary limb narrows slowly toward a thickened fork. The combined cross-sectional area of the two daughters roughly matches the section they leave. Extend each into the joint by part of its radius. Share the bark maps with the trunk and scale the vertical UV by length. Check branch junctions against bright sky to reveal pinched silhouettes.

[Butterflies](butterflies.js) use two instanced batches. Each wing has two lobes, dark radial ribs and a scalloped edge. Rotate both wings around a common hinge in the body's local frame before applying heading, pitch and bank. Keep moving insects out of the static diffuse bake. Their routes are authored in clear pockets, without collision avoidance.

[Fish](shoal.js) use an analytical cross section at each swimming depth. Intersect the refracted water ray with that depth. Test against the riverbed before shading the body, fins and oscillating tail. Apply foam and reflected radiance afterward. Each fish is visible through the top of the opaque water material. An underwater camera would require separate geometry. The school follows coordinated paths with individual phase offsets.

## Forest depth and light

[The distant ridge](highlands.js) varies both radius and elevation around the valley. The near edge stays below the existing ground, while the far edge hides low gaps in the skyline. Scatter real plants using the same height function so the canopy shows parallax on cross-bridge moves. Keep sky above the tallest silhouettes.

Use [voxel sky visibility](skylight.js) to cool indirect light at sheltered ground level. Preserve the clearing above the deck. Check both ends of the bridge, then adjust exposed tread crests and worn soil locally before altering the global key. Keep the extra slope outside the survey corridor and recheck the [camera projections](checkTravel.mjs).

For polished stone, avoid deriving specular normals from fine color noise. Adjacent screen fragments share numerical derivatives. Reserve those derivatives for broad relief, fade mapped micro-slopes at a distance and inspect grazing highlights. Use a separate foam mask and a contact mask for the water. A bright reflected opening and the direct sun lobe need independent controls.

## Dressing that stays attached

- Use the undeformed vertex transformed by the instance matrix for procedural bark coordinates. Interpolate this value with the moving triangles. Using the bent position would resample the noise field every frame. Vary lichen density by instance and retain the grain beneath it.
- Generate [raised roots](trailDetails.js) from the trunk axis and project their distal paths onto individual bank triangles. Vary burial distance independently of thickness. Reuse the trail contact map for the darkening at the base.
- Fit the [lower return](lashings.js) to each board's half-length, lateral offset, skew and camber. Bind its lower vertices to the board center and gradually return to continuous cable coordinates before the first rail. Verify both sides at rest and under load with [the bridge check](checkBridge.mjs).
- Square comparison crops can hide a terrain boundary. Set `WIDE_BANK=1` when running [validation](validate.mjs) to include a 1440 × 810 view from camera 03. Check the west bank at the waterline and the far side of the bend.

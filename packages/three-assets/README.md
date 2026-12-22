# @jungle/three-assets

Standalone Three.js model factories. Each call creates an independent group in metres with Y up. Plants generally use the stem base as origin. Trailing vines and aerial roots hang downward from the upper anchor. The butterfly pivots at the thorax.

## Install in another project

Run `npm pack ./packages/three-assets` from the demo repository. Copy the resulting archive into your project and run

```sh
npm install three@^0.180.0 ./jungle-three-assets-0.16.0.tgz
```

For local development you can also install the folder directly with `npm install /path/to/packages/three-assets`. Keep a single copy of Three.js in the consuming app.

```js
import { createModel, disposeModel, models } from '@jungle/three-assets'

const palm = createModel('palm', { seed: 217, height: 5, coconuts: 4, count: 19, color: '#487635' })
scene.add(palm)
console.log(models.palm.params.height) // [default, minimum, maximum, step]

// On removal
disposeModel(palm)
```

Use lights with the standard materials. The factories do not require a renderer, DOM, network, or Jungle scene. The numeric limits and colour presets are available in `models[id]`. Out-of-range values and fractional leaf counts throw RangeError.

## Reproducible variants

All models accept a uint32 seed (default 42) and a colour. The catalogue uses six-digit hexadecimal sRGB strings. Store the complete `group.userData.preset` with your placement transform. Use `modelPreset(id, options)` to normalise settings without building a mesh. Check `preset.version === generatorVersion` before rebuilding with `createModel(preset.id, preset.options)`. Pin the generator and Three.js versions. Algorithm changes can alter the same seed. The catalogue stores versioned presets locally and embeds the current one in its URL.

| ID | Parameters in addition to seed and color |
| --- | --- |
| palm | height, bend (tip offset in m), length, count, spread, coconuts, fibres (sheath and fibre density), droop, dry (damage to old leaflets) |
| fern | length, count, spread, fiddleheads (unrolling fronds), curl (turns) |
| broad | height, length, count, spread, bunches, hands (tiers per bunch), ripeness |
| heart | length, count, spread, internode (m), rootlets (per cluster) |
| monstera | length, count, spread, windows (hole size), aerial (root length factor) |
| nest | length, count, spread, cup (rosette elevation), ripple |
| heliconia | length, count, spread, flowers (legacy bract count), blooms (individual flowers), arch (relative reach) |
| ceiba | height, radius, bend (relative to radius), count (primary branches), crown, buttress |
| trunk | height, radius, bend (relative to radius), buttress, flutes (ridge frequency) |
| butterfly | span, angle (degrees per wing), scallop, spots (size) |
| shrub | height, branches, blades per branch, spikes |
| forest | height, branches, width (crown factor), lean (tip offset in m) |
| vine | length, count, sway |
| roots | length, strands, tangle |
| groundRoot | length, forks, arch |
| epiphyte | length, count, spike (relative flowering stem length) |
| moss | radius, pads, fuzz |
| shelf | radius, tiers, fan |
| litter | radius, count, crinkle |
| fallen | length, curl, wear |

Height, length, span and radius are expressed in metres. Length sets the nominal leaf scale. Count refers to leaves unless specified. The palm is a shared approximation with coconut and fruitless variants.

The catalogue imports saved 0.4.0, 0.5.0, 0.6.0, 0.7.0 and 0.8.0 settings without overwriting the old storage keys. Keep the original package for exact historical meshes.

## Jungle parts and landscapes in 0.16

Use `models[id].params` to discover controls. For example, `createModel('poolLitter', { variant: 1 })` restores the full 46-leaf scatter. Variant 0 isolates ten leaves. Choose one of four `supportTree` placements or twelve `flightGauge` variants by index. The shutter uses `shutters`, the reel and beacon use `pose`, and the propeller accepts `damaged`.

Standalone parts use local origins. Fit wires, vines, travertine lips and supports against their parent geometry before placement. Water exports use static surfaces. The ravine includes a compact receiving pool and the beacon includes a mounting plate for standalone use. The scene retains its own assemblies and effects. See the [review](REVIEW.md#016-jungle-imports).

## Radio room props in 0.15

Use `createModel('pencil')`, `createModel('cotPillow')` or `createModel('cotBlanket')` for the individual parts of the journal and field cot. Each accepts `scale`, `seed` and `color`. The pencil lies diagonally. Place the open underside of the pillow against a surface. The blanket retains its draped shape with the lowest fringe at Y = 0. The complete journal and cot already include these parts.

## Jungle assets in 0.7

The following IDs accept a uniform `scale`, a colour and a seed. Standalone groups have a centered base. The seed varies surface roughness and also changes the geometry of the two limestone forms and the two terrace trunks. The scene uses the same builders in site coordinates with its own materials and motion. Browser builds draw the instrument faces and journal on canvas. Headless construction without a DOM omits the printed artwork.

| IDs | Extra options |
| --- | --- |
| fish, bat | tail (fish) or angle (bat) in degrees |
| station | shutters from 0 to 100, equipment 0 for shell, 1 for exterior, 2 for the furnished station |
| door, dish, fan, recorder, receiver, wreck, chart, panel | pose as a percentage of the scene action, including its return phase |
| chest, mast, desk, transmitter, microphone, lamp, journal, mug, lockers, cot, sillVines | Uniform scale and tint |
| cargo, bridge, looseRock, bankTree, log | Uniform scale and tint |
| limestone, stalactite | aspect for vertical stretch |
| steps, coil, web | count (2–12 risers), loops (1–20 turns) or dew (0–2 droplet size) respectively |
| chair, toolbox, pilotSeat, yoke, throttle, outcrop | Uniform scale and tint |
| engine, wing | damaged 0 for port, 1 for starboard with the missing blade |
| pendant, boulder | variant 0–2, plus aspect on pendant |
| cenoteRoots | looseRoots 0–30, plus 20 rooted strands and seven forked stems |
| beachRock, pebble | erosion or radius respectively |

For example, `createModel('door', {pose: 50})` creates the door and frame halfway through the opening and closing sequence. The bridge exports its fittings as merged geometry. Fern cutouts and the web are included. Suspension runs in Jungle. Roots on the standalone bank tree follow a level surface.

The catalogue exports a static GLB in model coordinates. The preview camera, lighting, floor and wireframe are excluded. Copy code to retain editable parameters.

Jungle uses the lower-level geometry modules directly for instancing and its own shaders. Examples include `/botany`, `/trunkGeometry`, `/butterfly` and `/leaves`. Leaf profile textures returned by `profile` are cached and shared. The high-level model factories own their own materials, maps and geometry. Call `disposeModel` only when these resources are no longer in use.

### Portable finishes

Run `node catalog/bakeJungle.mjs` with FFmpeg in the demo repository to rebuild the embedded station atlas, survey chart, wood, calcite and hemp samples. Bark uses the existing botanical tile. Standalone models use standard UVs and packed ambient occlusion, roughness and metalness textures derived from these samples. The exterior fixtures use the same procedural wear fields as the scene. Version 0.8 added procedural PBR detail maps for the bat, fish, pebble and pendant. Version 0.9 added limestone relief, branched ground roots, moss capsules, detailed toolboxes and fractured terrace timber. Version 0.10 added separate dorsal and ventral wing maps, leaf debris and jointed karst. Version 0.11 adds branching dripstone, a three-blade fan with a separate building mount, supported trail steps, a rooted tree with a masked crown and folded window foliage. Version 0.12 adds mapped web threads and cable jackets, a three-spoke yoke, layered fungi, torn palm blades and revised morpho wings. Version 0.13 adds warped canopy forks, hanging roots with a parent branch, fractured cenote boulders, perforated bentwood seats and a swivel microphone. Place both ends of the hanging parent branch against the mounting surface at local Y = 0. Version 0.14 adds a paneled pedestal desk, a closed enamel mug, a metered transmitter, pointed understory leaves and a suspended root system. The standalone cenote roots include a thin section of the rim. Jungle supplies its own ceiling. GLB preserves the baked maps. Dynamic lighting, moisture, reflections and scene shader code stay in Jungle.

## Tropical collection

See [photographs and taxonomic sources](REFERENCES.md) and [iteration notes](REVIEW.md).
The high-level factories use compact plant meshes for the catalogue and export. Jungle uses five seeded palms and seven seeded specimens near the bridge, alongside specialised lower-level meshes and shading for the forest.

| ID | Species | Default vertices | Static meshes |
| --- | --- | ---: | ---: |
| palm | Cocos nucifera / Euterpe precatoria | 15780 | 6 |
| fern | Nephrolepis biserrata | 8387 | 3 |
| broad | Musa acuminata | 8780 | 6 |
| heart | Philodendron hederaceum | 4248 | 2 |
| ceiba | Ceiba pentandra | 11174 | 3 |
| monstera | Monstera deliciosa | 3540 | 3 |
| nest | Asplenium nidus | 2666 | 2 |
| heliconia | Heliconia rostrata | 3453 | 3 |
| shrub | Understory shrub | 6068 | 3 |
| forest | Forest tree | 7081 | 2 |
| vine | Trailing vine | 3199 | 2 |
| roots | Hanging roots | 6245 | 1 |
| groundRoot | Exposed surface root | 3274 | 1 |
| epiphyte | Epiphyte | 4067 | 3 |
| moss | Cushion moss | 11844 | 3 |
| shelf | Shelf fungi | 5610 | 1 |
| litter | Leaf litter | 3388 | 2 |
| fallen | Fallen palm frond | 2269 | 2 |

The trunk fragment remains available separately. Climbing stems are shown without their support. Place them beside a tree in your scene.

All surfaces use MeshStandardMaterial. The procedural bake in maps.js samples pigment, silhouette and relief at the same UV positions. The base colour texture uses sRGB with linear alpha. The tangent-space normal map uses finite differences with +Y along increasing V. The linear packed map contains cavity visibility R, roughness G and zero metalness B. These are artistic estimates. Leaf roughness factors modulate the baked values. Canopies use aligned spray masks, normal and ORM channels, with individually modelled terminal leaflets on the kapok. Small rods use constant material factors. Textures range from 128 × 256 for bracts and pinnae to 512 × 512 for broad leaves, bark and foliage clusters. The pixel cache is shared across factory calls. For repeated identical plants reuse a single model's resources by cloning or instancing before disposal.


## Close inspection in 0.3

Double-click a visible surface to focus on it. Right-drag to pan and use the home button to restore the frame. The camera ignores transparent areas when focusing.

The package samples two built-in luminance tiles. Rebuild them with `node catalog/bakeDetail.mjs` from the demo repository using FFmpeg. They come from the bark and blade assets documented in `jungle/rebuild/assets/prompts.md`. This preserves a synchronous offline API. The WebGL shader adds a thin-leaf approximation to the shadowed direct illumination. GLB keeps the standard PBR properties, vertex colours and alpha masks. It does not contain the Three.js shader hook. Use the JS package for that effect.

The denser geometry is intended for inspection and individual foreground plants. Use the existing Jungle forest renderers for distant stands. Counts in the table are for the default parameters. Test them with `node catalog/checkModels.mjs`.

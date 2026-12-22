# @jungle/three-assets

Standalone Three.js model factories. Each call creates an independent group in metres with Y up. Plants generally use the stem base as origin. Trailing vines and aerial roots hang downward from the upper anchor. The butterfly pivots at the thorax.

## Install in another project

Run `npm pack ./packages/three-assets` from the demo repository. Copy the resulting archive into your project and run

```sh
npm install three@^0.180.0 ./jungle-three-assets-0.5.0.tgz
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
| butterfly | span, angle (degrees per wing), scallop, spots (brightness) |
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

The catalogue can import saved 0.4.0 settings without overwriting the old storage key. They regenerate with 0.5.0 geometry. Keep the 0.4.0 package for identical old meshes.

The catalogue exports a static GLB in model coordinates. The preview camera, lighting, floor and wireframe are excluded. Copy code to retain editable parameters.

Jungle uses the lower-level geometry modules directly for instancing and its own shaders. Available subpaths are `/botany`, `/trunkGeometry`, `/butterfly` and `/leaves`. Leaf profile textures returned by `profile` are cached and shared. The high-level model factories own their own materials, maps and geometry. Call `disposeModel` only when these resources are no longer in use.

## Tropical collection

See [photographs and taxonomic sources](REFERENCES.md) and [iteration notes](REVIEW.md).
The high-level factories use compact plant meshes for the catalogue and export. Jungle uses five seeded palms and four seeded specimens near the bridge, alongside specialised lower-level meshes and shading for the forest.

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
| shrub | Understory shrub | 4725 | 3 |
| forest | Forest tree | 4605 | 2 |
| vine | Trailing vine | 3199 | 2 |
| roots | Hanging roots | 4277 | 1 |
| groundRoot | Exposed surface root | 553 | 1 |
| epiphyte | Epiphyte | 4067 | 3 |
| moss | Cushion moss | 5238 | 2 |
| shelf | Shelf fungi | 2970 | 1 |
| litter | Leaf litter | 2280 | 1 |
| fallen | Fallen palm frond | 610 | 1 |

The trunk fragment remains available separately. Climbing stems are shown without their support. Place them beside a tree in your scene.

All surfaces use MeshStandardMaterial. The procedural bake in maps.js samples pigment, silhouette and relief at the same UV positions. The base colour texture uses sRGB with linear alpha. The tangent-space normal map uses finite differences with +Y along increasing V. The linear packed map contains cavity visibility R, roughness G and zero metalness B. These are artistic estimates. Leaf roughness factors modulate the baked values. Canopies use aligned spray masks, normal and ORM channels, with individually modelled terminal leaflets on the kapok. Small rods use constant material factors. Textures range from 128 × 256 for bracts and pinnae to 512 × 512 for broad leaves, bark and foliage clusters. The pixel cache is shared across factory calls. For repeated identical plants reuse a single model's resources by cloning or instancing before disposal.


## Close inspection in 0.3

Double-click a visible surface to focus on it. Right-drag to pan and use the home button to restore the frame. The camera ignores transparent areas when focusing.

The package samples two built-in luminance tiles. Rebuild them with `node catalog/bakeDetail.mjs` from the demo repository using FFmpeg. They come from the bark and blade assets documented in `jungle/rebuild/assets/prompts.md`. This preserves a synchronous offline API. The WebGL shader adds a thin-leaf approximation to the shadowed direct illumination. GLB keeps the standard PBR properties, vertex colours and alpha masks. It does not contain the Three.js shader hook. Use the JS package for that effect.

The denser geometry is intended for inspection and individual foreground plants. Use the existing Jungle forest renderers for distant stands. Counts in the table are for the default parameters. Test them with `node catalog/checkModels.mjs`.

# Procedural 3D models

The [shared library](../packages/three-assets/README.md) builds independent Three.js models without a network connection. Construction works without a DOM. Browser clients also draw instrument faces and journal pages on canvas. The [catalog](../catalog/) previews, saves and exports variants. The scene controls placement, lighting and how many copies to draw.

## 1. From references to parameters

1. Identify the species, scale and growth stage. Inspect the silhouette from several sides, leaf undersides, attachment points, the base and details in side light. Record sources and what each view establishes in the [reference log](../packages/three-assets/REFERENCES.md). Label analogies and assumptions. Check the license before including source pixels in the package.
2. Separate silhouette features from surface detail. Cocos70 and Cocos79 show where fruit hangs below the crown. Use Trachycarpus only as a fiber reference. Distinguish red heliconia bracts from the small flowers, and fern fiddleheads from mature fronds. Compare the tiers of bananas against Musa31.
3. Register an ID, palette and numeric controls in [the model registry](../packages/three-assets/index.js) or its imported collections. Use the order `[default, minimum, maximum, step]`. Expose at least one characteristic of the model. Add English names, units and search terms in [the catalog](../catalog/main.js). Test zero where supported, both limits, minimum length at maximum spread and several seeds.

## 2. Geometry and materials

- Work in meters with Y up and the attachment point at the origin. The butterfly pivots around its thorax. Build the stem axis first, then its profile and branches. [Fractals to Forests](https://tympanus.net/codrops/2025/01/27/fractals-to-forests-creating-realistic-3d-trees-with-three-js/) illustrates interpolation of section centers, radii and quaternion orientations. Attach organs to the same axis. Consider spherical interpolation for twisting branches.
- [plants.js](../packages/three-assets/plants.js) assembles plants. [organs.js](../packages/three-assets/organs.js) sweeps tapered tubes along curves. Bury the first ring in the stem and inspect free ends from below. Add sections where they change the contour or shadow. In [fronds.js](../packages/three-assets/fronds.js), the blade rotates around the midrib. Leaflets and the central shaft use separate index ranges.
- [maps.js](../packages/three-assets/maps.js) computes sRGB color, alpha coverage, height, normals and linear ORM together. Red stores approximate occlusion, green stores roughness and blue stores zero metalness for plants. Use maps for openings, veins and fine scratches. See [MeshStandardMaterial](https://threejs.org/docs/#api/en/materials/MeshStandardMaterial) and [Jungle texture sources](../jungle/rebuild/assets/prompts.md). Run `node catalog/bakeDetail.mjs` with FFmpeg to rebuild the two luminance tiles.
- Use alpha masks for small cutouts and distant foliage clusters. Check both lighting directions and the shadow. [leafLight.js](../packages/three-assets/leafLight.js) approximates transmission in WebGL. [GLB export](https://threejs.org/docs/#examples/en/exporters/GLTFExporter) retains standard PBR properties, vertex colors, masks and the preset in extras. Custom shader code stays in JavaScript.
- Merge only static parts with compatible maps and material settings. Measure cost after merging. For forests, use simplified Jungle profiles or an [InstancedMesh](https://threejs.org/docs/#api/en/objects/InstancedMesh) per compatible geometry and material pair. Call `disposeModel` after removing the last copy sharing those resources.

## 3. Reproducible compositions

Enter a seed from 0 to 4294967295 or select **Randomize**. The default is 42. **Save** stores the complete variant in local storage for the current origin and library version. Share the URL with the app version or select **Copy code**.

```js
import { createModel, modelPreset, generatorVersion } from '@jungle/three-assets'

const item = {
  preset: modelPreset('heliconia', { seed: 217, blooms: 5, length: 0.8 }),
  position: [1, 0, 2], yaw: 0.6
}
const saved = JSON.stringify(item)
const { preset, position, yaw } = JSON.parse(saved)
if (preset.version !== generatorVersion) throw Error('Generator version mismatch')
const plant = createModel(preset.id, preset.options)
plant.position.fromArray(position)
plant.rotation.y = yaw
scene.add(plant)
```

Store the complete `group.userData.preset` separately from its transform. Pin the library and Three.js versions in the lockfile. A seed selects a variant within one algorithm. Compare saved views and bump the version after geometry changes. Archive a GLB to preserve an exact mesh. [variation.js](../packages/three-assets/variation.js) samples each trait using the seed, organ index and channel. Preserve existing channels and avoid global `Math.random` in generators.

## 4. Verification and deployment

1. Run `node catalog/checkModels.mjs`. It checks vertex budgets, ground contact, limits, reproducibility, leaf stability when organ counts change, clearance from the heliconia stem and butterfly antenna clearance. Explain which detail needs more geometry before raising a budget.
2. Run `npm run dev`, then `BASE_URL=http://127.0.0.1:5173/ node catalog/check.mjs` using the port printed by Vite. Follow the [Chrome instructions](../AGENTS.md). Check English labels, search, seed restoration, export, mobile layout and scale. Build with `npm run build -- --base ./`.
3. Before and after each visual change, compare the whole asset, rear, low oblique angle and a close-up of the joint under review. Keep the seed and framing fixed. Follow the [iteration procedure](../.agents/skills/iterate-scene/SKILL.md) and independent review rules in AGENTS.md. Record gaps, criteria and outcomes separately in the [review log](../packages/three-assets/REVIEW.md). See the [control images](../catalog/review/).
4. [catalogPlants.js](../jungle/rebuild/catalogPlants.js) uses stable IDs and seeds so planting order does not change the composition. Sample the ground triangle, add contact shadow and insert the model before calculating lighting. Inspect both bridge approaches at `/jungle/rebuild/?still#view-4` and `#view-5`, from the opposite direction and in motion. Run `node jungle/rebuild/checkCatalogPlants.mjs` for rope clearance and `npm run qa` for full scene acceptance.
5. Run `npm pack ./packages/three-assets` to share generators. Install the archive and a single compatible copy of Three.js in the other project. Restore previously saved assets before upgrading a composition.

## 5. Jungle vegetation

Version 0.5 brought the library to 20 models. [understory.js](../packages/three-assets/understory.js) represents plant forms seen in Jungle. Where the scene uses surface shaders or instanced leaves, the catalog provides a separate close-up asset. The [comparison photos](../packages/three-assets/REFERENCES.md#jungle-studies-for-05) illustrate growth forms. They do not establish which species inhabit the fictional location.

| IDs | Scene sources | Placement and checks |
| --- | --- | --- |
| `forest`, `shrub` | [Trees and shrubs](../jungle/rebuild/forest.js), [crowns](../jungle/rebuild/crowns.js) | Ground the base. Inspect branches, spikes, spacing and backlit silhouettes. |
| `vine`, `roots` | [Cave vines](../jungle/rebuild/cavePlants.js), [cenote roots](../jungle/rebuild/cenoteLife.js) | Anchor at the top and grow downward. Keep interaction and root motion in the scene. |
| `groundRoot`, `fallen`, `litter` | [Roots and fallen fronds](../jungle/rebuild/trailDetails.js), [leaf litter](../jungle/rebuild/banks.js) | Align with the ground. Sample uneven terrain along the entire axis. |
| `epiphyte`, `shelf` | [Trunk growth](../jungle/rebuild/trailDetails.js) | Embed the rosette base or the back of the fungal bracket in bark. |
| `moss` | [Rock cover](../jungle/rebuild/karst.js) | Use cushions for close-ups and retain the shader for large surfaces. |

### Palms

The [forest](../jungle/rebuild/forest.js) uses seeds 181–184 and the [terraces](../jungle/rebuild/terraceBanks.js) use 2081. [catalogPlants.js](../jungle/rebuild/catalogPlants.js) builds all five palms with `createModel('palm', options)` and no coconuts. The scene supplies coordinates, rock contact and [frond motion](../jungle/rebuild/wind.js). A preset alone does not include these adjustments. Compare the remaining vegetation before removing draws from an earlier random stream. The dry frond fitted to the path remains separate Jungle geometry.

### Close-up checks

- Compare [banana hands](../catalog/review/broad-focus.jpg) with Musa70. Check tier spacing and dark tips. The fruit profile has more rings near the end. Maps supply peel texture, color and gloss.
- Inspect the [crown base](../catalog/review/palm-focus.jpg) and [dry frond](../catalog/review/fallen-focus.jpg). Damage affects gaps, length and bending. Changing the coconut count should preserve the frond arrangement.
- The [kapok tree](../catalog/review/ceiba-focus.jpg) combines three-dimensional clusters of seven leaflets with masked cards. Its atlas includes small twigs and matching PBR channels. Inspect grazing light and gaps from below.
- Check shared moss pole and seam positions and every root tip. See [checkModels.mjs](../catalog/checkModels.mjs).

The catalog reads presets from 0.4.0, 0.5.0 and 0.6.0 while preserving their storage keys. Keep the original package or GLB if an exact historical mesh is required.

## 6. Shared Jungle models in 0.6

Version 0.6 had 47 entries. The following 27 share their generators with the rebuilt scene. The [catalog registry](../packages/three-assets/jungle.js) selects a single asset, sets its pose, centers its base and applies portable PBR materials. Jungle calls the builders directly to preserve local pivots, batching and instancing.

| Location | IDs | Generator and assembly |
| --- | --- | --- |
| Cenote | `fish`, `bat` | [Animals](../packages/three-assets/wildlife.js) have a moving tail or paired wings. The [scene](../jungle/rebuild/cenoteLife.js) controls swimming and flight. |
| Station | `station`, `door`, `chest`, `dish`, `mast` | The [building](../packages/three-assets/stationHouse.js) and [fixtures](../packages/three-assets/stationProps.js) share [dimensions](../packages/three-assets/stationDimensions.js). The door and dish rotate around separate pivots. |
| Interior | `desk`, `transmitter`, `recorder`, `receiver`, `microphone`, `lamp`, `journal`, `mug`, `lockers`, `cot`, `sillVines`, `fan` | [Furniture and equipment](../packages/three-assets/stationInterior.js) use station coordinates. Omit `only` to build the complete room with wiring. Keep moving parts in separate meshes. |
| Wreck | `wreck`, `cargo` | The [airframe and cargo](../packages/three-assets/wreck.js) use aircraft coordinates. The [scene](../jungle/rebuild/wreck.js) positions the wreck between the trees. |
| Bridge | `bridge` | The [span](../packages/three-assets/bridge.js) and [lashings](../packages/three-assets/lashings.js) share the deck profile. The [scene](../jungle/rebuild/span.js) adds suspension physics and instances decorations. |
| Terraces and cave | `limestone`, `stalactite`, `looseRock`, `bankTree`, `log` | [Rocks](../packages/three-assets/stone.js) retain geometric relief. The [trunks](../packages/three-assets/terraceWood.js) sample ground and rock heights in Jungle. Catalog roots rest on level ground. |

All these assets accept `scale`, `color` and `seed`. Seeds vary surface roughness on fixed-size objects and also vary the geometry of limestone, stalactites and both trunks. The `pose` control samples a percentage of the action duration. Some mechanisms return to rest at 100%. The catalog and GLB show one pose. This example opens the door halfway through its action cycle.

```js
import {createModel} from '@jungle/three-assets'

const door = createModel('door', {pose: 50, scale: 1, seed: 42})
scene.add(door)
```

When migrating another asset, move its generator into the package. Keep placement, interaction and environmental shaders in the scene. Preserve random sampling order and part transforms before merging. Compare positions, normals, UVs, indices and instance matrices against the previous version. Check non-indexed geometry, parameter limits, an intermediate pose and GLB export in the catalog. See [verification](#4-verification-and-deployment).

## 7. Inventory and materials in 0.7

The catalog contains 65 models. These 18 additions already had geometry in `/jungle/rebuild/`. The standalone versions preserve units, orientation and attachment points. The package builds in parent coordinates for the scene. Only `createModel` centers the standalone asset with its base at Y = 0.

| Views and source | New IDs | Assembly and checks |
| --- | --- | --- |
| Bridge views 4 and 5, [web](../packages/three-assets/web.js) | `web` | The web spans a post and its backstay. GLB uses thin cylinders for strands. Set `dew: 0` to remove droplets. |
| 04 A–C, [steps](../packages/three-assets/steps.js) and [fixtures](../packages/three-assets/stationProps.js) | `steps`, `coil` | Each riser samples the trail at 11 points. The catalog uses a constant grade. The cable coil retains its hanger. The wire along the facade belongs to the building. |
| 05 A–C, [interior](../packages/three-assets/stationInterior.js) | `chair`, `toolbox`, `chart` | The desk includes the chair. Toolboxes sit on the lockers. The map retains pins and route markers. The furnished station includes wall cables. |
| Wreck A–C, [aircraft](../packages/three-assets/wreck.js) and [wings](../packages/three-assets/wreckWing.js) | `engine`, `wing`, `pilotSeat`, `yoke`, `panel`, `throttle` | `damaged` selects the side with a missing blade. The windshield belongs to the airframe. The panel includes dials, needles and a lamp. |
| Cenote A–C, [boulders](../packages/three-assets/cenoteStone.js), [roots](../packages/three-assets/cenoteRoots.js), [pendants](../packages/three-assets/cenoteGrid.js) and [stones](../packages/three-assets/stone.js) | `boulder`, `outcrop`, `pendant`, `cenoteRoots`, `beachRock`, `pebble` | Root tips sample positions and normals on three boulders. The upper ends reach the vault in Jungle and a circular support in the preview. Boulders and pendants each have three variants. |

### Furnishings and export

`createModel('station', {equipment: 2, shutters: 70})` builds the station with exterior fixtures, wiring, porch decorations and interior. **Furnishings** offers **None** (0) for the shell, **Exterior** (1) for exterior fixtures and **Full** (2) for the complete station. The bridge includes its web and ferns growing in the gaps. The catalog exports one static pose.

The earlier preview replaced scene finishes with flat colors. [Portable materials](../packages/three-assets/jungleFinishes.js) translate surface IDs into UVs. The [shared weathering generator](../packages/three-assets/weathering.js) provides color and relief for the door, metalwork, trunk and plinth. The [texture preparation script](../catalog/bakeJungle.mjs) crops the survey map from 05A and downsamples the existing [source materials](../jungle/rebuild/assets/prompts.md). Run `node catalog/bakeJungle.mjs` after changing those sources. Bark comes from `bakeDetail.mjs`.

Color uses sRGB. Height differences between neighboring pixels produce a linear tangent-space normal map with positive Y. The ORM map stores estimated occlusion, roughness and metalness. These maps approximate the scene materials. Directional lighting, moisture changes, water reflections and shader animations remain in Jungle. The fish, bat and web use constant material properties.

### Remaining scene-specific work

- [Forests](../jungle/rebuild/forest.js), [crowns](../jungle/rebuild/crowns.js) and [cave vegetation](../jungle/rebuild/cavePlants.js) have catalog equivalents. Local placement rules, forks and leaf clusters still use some scene generators.
- [Trail roots and bracket fungi](../jungle/rebuild/trailDetails.js), [waterside rosettes](../jungle/rebuild/riparian.js) and vine networks fitted to rocks with raycasts still need alignment with library variants.
- Banks, cave walls and ceilings, waterfall ledges, water simulation, weather particles and shader-driven fish schools belong to the world. The catalog count excludes them.

# Procedural 3D models

The [shared library](../packages/three-assets/README.md) builds independent Three.js models without a network connection. Construction works without a DOM. Browser clients also draw instrument faces and journal pages on canvas. The [catalog](../catalog/) previews, saves and exports variants. The scene controls placement, lighting and how many copies to draw.

## Jungle inventory

Run [audit-jungle-inventory](../.agents/skills/audit-jungle-inventory/SKILL.md) for a two-way review. Run `node catalog/checkInventory.mjs` for registry and source checks.

Open **Pending imports** in the [catalog](../catalog/) to search by area, proposed ID, name or source. The **All models** filter separates used and unused models. Hover over a card’s usage label for the source or reason.

The [inventory](../catalog/jungleInventory.js) covers the detailed scene at `/jungle/rebuild/`. A model counts as used if the scene instantiates its preset or builds the same asset with shared geometry, including parts of larger assemblies. A similar silhouette, material or individual leaf does not establish use. For example, the station builds the chair inside the room, while the forest assembles shrubs independently of the catalog shrub.

Placeholders represent distinct reusable scene models, environment meshes and separable parts without a standalone catalog ID. Repeated instances, scatter variants and minor hardware stay with their family. The inventory excludes the original study, loading artwork, blockout proxies, lights, particles and shader-only effects. It is a source review maintained by hand.

1. Find the proposed ID and source in `jungleImports`. Follow the entry’s fitting note and the reference and reproducibility checks below.
2. Extract or wrap the shared builder as described in section 6. Keep the existing assembly and random sequence intact. Register the model, name, group and thumbnail before exposing preview or export.
3. Remove the pending row, add the ID to the usage table with a scene entry point or reason for non-use, and run section 4. Update both lists when the scene changes. The catalog check verifies usage coverage, unique pending IDs and source paths.

### Remaining Jungle imports · 0.16.0

The [66 imported models](../catalog/review/imports-0.16/sheet.png) bring the library to 134 IDs. The audit identifies 125 used in Jungle, 9 unused and no remaining placeholders. The [import ledger](../catalog/review/imports-0.16/README.md) retains the original fitting notes. Use the [review](../packages/three-assets/REVIEW.md#016-jungle-imports) to check which parts need adjoining geometry and which surfaces use static materials.

Version 0.18 combines the 66 imports with the [0.17 model revisions and ratings](ASSET-REVIEW-0.17.md). All 134 defaults now have numerical ratings. The [final import review](ASSET-REVIEW-0.18-IMPORTS.md) covers the last 36 models.

### First import batch · 0.15.0

See the [import review and captures](../packages/three-assets/REVIEW.md#015-standalone-radio-room-imports) for shape limitations. The [station interior builder](../packages/three-assets/stationInterior.js) now exposes three existing parts as individual props. The [desk](../jungle/reference/study/extensions/05-wnetrze-b.png) and [sleeping area](../jungle/reference/study/extensions/05-wnetrze-c.png) establish the context. The source triangles define each standalone shape. The catalog centers the base at Y = 0 and keeps the original orientation, atlas coordinates, scale and tint controls.

The table reflects the revised 0.17 geometry.

| ID | Parent | Default bounds in meters (X × Y × Z) | Source vertices | Placement |
| --- | --- | --- | ---: | --- |
| `pencil` | `journal` | 0.177 × 0.011 × 0.142 | 523 | Retains the diagonal resting angle across the page. |
| `cotPillow` | `cot` | 0.671 × 0.168 × 0.478 | 3,134 | Rest the piped seam on a mattress. The underside is closed. |
| `cotBlanket` | `cot` | 1.030 × 0.465 × 0.712 | 10,353 | The fringe reaches the base. Allow clearance below the fixed folds on both sides. |

`node catalog/checkModels.mjs` checks each part against its parent’s vertex positions. Leave new IDs in `pendingReviews` until the independent scoring process in section 8 is complete. For unchanged generator versions, pass selected IDs to `node catalog/bakeThumbnails.mjs pencil cotPillow cotBlanket` to refresh only those cards. Omit IDs for a full bake.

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

The [forest](../jungle/rebuild/forest.js) uses seeds 181–184 and the [terraces](../jungle/rebuild/terraceBanks.js) use 2081. [catalogPlants.js](../jungle/rebuild/catalogPlants.js) builds all five palms with `createModel('palm', options)` and no coconuts. The scene supplies coordinates, rock contact and [frond motion](../jungle/rebuild/wind.js). A preset alone does not include these adjustments. Compare the remaining vegetation before removing draws from an earlier random stream. The trail uses the shared `fallen` preset fitted to the local ground.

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

Version 0.7 contained 65 models. These 18 additions already had geometry in `/jungle/rebuild/`. The standalone versions preserve units, orientation and attachment points. The package builds in parent coordinates for the scene. Only `createModel` centers the standalone asset with its base at Y = 0.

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

Color uses sRGB. Height differences between neighboring pixels produce a linear tangent-space normal map with positive Y. The ORM map stores estimated occlusion, roughness and metalness. These maps approximate the scene materials. Directional lighting, moisture changes, water reflections and shader animations remain in Jungle. The web shares a strand layout between Jungle lines and export cylinders. Silk and droplets use procedural PBR detail maps in the GLB. The [detail maps](../packages/three-assets/detailMaps.js) add procedural PBR surfaces to fish, bats, pebbles and pendants.

### Remaining scene-specific work

- [Forests](../jungle/rebuild/forest.js), [crowns](../jungle/rebuild/crowns.js) and [cave vegetation](../jungle/rebuild/cavePlants.js) have catalog equivalents. Local placement rules, forks and leaf clusters still use some scene generators.
- [Trail roots and bracket fungi](../jungle/rebuild/trailDetails.js), [waterside rosettes](../jungle/rebuild/riparian.js) and vine networks fitted to rocks with raycasts still need alignment with library variants.
- Banks, cave walls and ceilings, waterfall ledges, water simulation, weather particles and shader-driven fish schools belong to the world. The catalog count excludes them.

## 8. Export quality

For project quality work, start with [improve-model-quality](../.agents/skills/improve-model-quality/SKILL.md) and [audit-model-quality](../.agents/skills/audit-model-quality/SKILL.md). The [0.17 review](ASSET-REVIEW-0.17.md) follows [0.14](ASSET-REVIEW-0.14.md), [0.13](ASSET-REVIEW-0.13.md), [0.12](ASSET-REVIEW-0.12.md), [0.11](ASSET-REVIEW-0.11.md), [0.10](ASSET-REVIEW-0.10.md) and [0.9](ASSET-REVIEW-0.9.md) and records the current batch, per-round votes, photo sources and Jungle checks. Recompute the ranking before selecting another batch.

Choose a collection in **All groups**. Search matches model names, group names and scientific names. **Needs work** lists models with a combined score below 70, photorealism or visual quality below 60, or a pending review. Pending reviews come first, followed by the lowest scores across groups. Use **By group** to restore collection order. Sorting by photorealism, visual quality or technical score shows that component on each card. Card ratings always use the default preset. Score filters use the cached technical measurements and current review votes, independently of image loading. **Clear filters** restores the full list and preserves the current variant.

The gallery loads transparent 384 px WebP thumbnails on demand. After changing generators or thumbnail framing, start Vite and run `BASE_URL=http://localhost:5173/ node catalog/bakeThumbnails.mjs` with the actual Vite port and the [Chrome instructions](../AGENTS.md). Commit the generated [cards and technical measurements](../catalog/thumbnails/) together. New entries and mismatched generator versions fall back to browser rendering until refreshed. The catalog check verifies image margins and compares card scores with live defaults.

Select **Review** to inspect the filtered models in their displayed order. If the selection is outside the results, **Start** opens the first match. **Prev** and **Next** keep the camera preset and lighting. Open **Gallery** during review to compare findings. Close review to restore the previous inspector panel.

Use **Front**, **Side**, **Rear** or **Top** for fixed views along the model axes. **Reset camera** restores the default angle. **Studio** and **Soft** use fixed lights. **Side light** and **Backlight** follow the camera. **Silhouette** hides the floor, grid and wireframe while preserving alpha cutouts. These preview controls leave the preset, ratings and exported GLB unchanged.

Open **Quality** for the review findings and technical breakdown. Use **Geometry** for live triangle and vertex counts and height. [Scoring](../catalog/quality.js) rounds the weighted total once. Each component uses a 0–100 scale.

| Component | Weight | Evidence |
| --- | ---: | --- |
| Photorealism | 40% | One dedicated agent judged how believable the shapes, surfaces and details look in exported views. |
| Visual quality | 40% | Mean of two independent agents’ ratings of the complete model, including silhouette, construction, connections and finish. |
| Technical checks | 20% | The current variant’s visible, nonzero-area triangles and texture resources, measured as described below. |

The [individual ratings and summarized findings](../catalog/visualReviews.js) apply to the **default GLB, seed 42**. Changing settings updates only the technical component. A pending review has no combined score. The ratings are subjective priorities for the next round of work. The [0.8 review record](ASSET-REVIEW-0.8.md) tracks three rounds of scores, photo references and scene checks.

The [0.19 aircraft component review](ASSET-REVIEW-0.19-AIRCRAFT.md) covers five of the 66 imports. The [bridge component review](ASSET-REVIEW-0.19-BRIDGE.md) covers five more. The [waterfall and terrace review](ASSET-REVIEW-0.19-FALLS.md) adds ten ratings, leaving 46 pending. The [0.19 equipment and vine review](ASSET-REVIEW-0.19-EQUIPMENT.md) tracks two passes on five previously rated models.

### Trail, forest and cascade in 0.31.0

The [trail and lighting review](ASSET-REVIEW-0.31-TRAIL.md) records catalog and installed votes, inspection cameras and time-of-day checks.

### Terrace limestone, forest plants, roots and propeller in 0.30.0

The [terrace and canopy review](ASSET-REVIEW-0.30-SPRAY.md) records catalog and installed votes, the water and travel clearance tests and the inspection cameras.

### Cenote, cascade bed, forest bush and beacon in 0.29.0

The [cenote and river review](ASSET-REVIEW-0.29-RIM.md) records catalog and installed votes, the cascade seam and support clearance tests and the inspection cameras.

### Support tree, cascade, climber, dish lead and gravel in 0.28.0

The [cascade and banks review](ASSET-REVIEW-0.28-BANKS.md) records catalog and installed votes, the cascade seam and support clearance tests and the inspection cameras.

### Window plants, forest and cenote in 0.27.0

The [forest and cenote review](ASSET-REVIEW-0.27-CENOTE.md) records three rounds of catalog and installed votes, the calcite contact test and the inspection cameras.

### Trail wood, cave vines and radio room wiring in 0.26.0

The [timber and wiring review](ASSET-REVIEW-0.26-TIMBER.md) records four rounds of catalog and installed votes, the canopy socket check and the inspection cameras.

### Station clearing, wreck and leaves in 0.25.0

The [canopy review](ASSET-REVIEW-0.25-CANOPY.md) covers the clearing, wing liana, windscreen, heart rosette and floating leaf. It records reloaded GLBs, installed views, votes, exterior glass fit and crown attachment tests.

### Terraces and gorge in 0.24.0

The [terraces and gorge review](ASSET-REVIEW-0.24-TERRACES.md) covers the cave vault, terrace bank, terrace cobble, gorge block and terrace spill. It records reloaded exports, independent Jungle votes, the rejected animated spill and geometry costs.

### Crossing vegetation and limestone in 0.23.0

The [review of the five lowest scores at bd5d1be](ASSET-REVIEW-0.23-CROSSING.md) covers the rim fern, access limb, landing root, gravel beach and passage shell. It records reloaded exports, independent Jungle scores, rejected iterations, material projections and seam checks.

### Crossing terrain in 0.22.0

The [six-round review](ASSET-REVIEW-0.22-TERRAIN.md) records the five lowest rated library entries at 2881d5d. It includes the full vote history, terrain and planting costs, the different boundaries used in Jungle and standalone exports, diagnostic cameras and reference photographs.

### Water exports and animation in 0.21.0

The [seven-round review](ASSET-REVIEW-0.21-WATER.md) records independent export and installed scores, reference coverage and camera settings. The five assemblies include contoured beds, fractured banks, root and leaf contact details and layered cascades. The animated scene retains its elapsed-time clock. Catalog GLBs capture a fixed instant.

### Water exports in 0.20.0

The [shaded renders](../catalog/review/water-0.20/sheet-0.jpg) and [shape checks](../catalog/review/water-0.20/shape-0.jpg) show the five lowest previously rated Water defaults from revision 3403c33. The [independent water review](ASSET-REVIEW-0.20-WATER.md) records the new votes and live checks. All other votes carry forward.

- **poolSurface** keeps the scene grid and uses both channel outlets for static chop and aeration. The outer rectangle normally extends beneath the banks.
- **cenotePool** uses a scalloped shelf and a matching water perimeter. The submerged contour and depth variation are inferred from the [chamber study](../jungle/reference/study/extensions/02-cenota-a.png). Two radial grids use 3,402 source vertices in place of the live scene's overlapping planes and disk.
- **poolLitter** keeps both drift layouts and varies blade curl, twist and immersion at each placement.
- **ravineSpill** spreads three streams below the crest. A displaced landing pool replaces the flat disk, bringing the assembly to 20,573 source vertices.
- **terraceBasin** uses the [terrace study](../jungle/reference/study/extensions/01-tarasy-a.png) for the placement of turbulent water beneath the falls. The lower bed excludes the buried tips of the channel skirt.

Jungle shares the leaf blades, waterfall ribbons and impact pool. Its two river outlets and five terrace contacts drive animated waves. The cenote retains the reflector and tunnel extension over a contoured floor. The first export check exposed diagonal fabric stripes and hanging terrace tips. The saved second pass uses a seamless ripple map and trims the skirt. The underlying banks and water clarity beneath the surface remain uncertain.

### Shape review

Before changing materials, compare the reloaded GLB against real photographs in at least two directions. Save full views, overlapping crops, two solid outlines and a neutral clay view. Use `REVIEW_SHAPES=1 node catalog/reviewExports.mjs id1 id2` with Vite running and the environment in the [audit skill](../.agents/skills/audit-model-quality/SKILL.md). The neutral pass preserves map alpha cutouts. Verify other transparency, deformation and scene lighting separately. A clay image cannot establish ground contact on a sloping site.

1. Match the pose and camera angle. Record two observable proportions or attachment checks per model. Compare major masses, notches, taper, asymmetry and empty space between parts before examining color. A close crop can hide an incorrect overall outline.
2. Ask every reviewer for a separate shape verdict with evidence before the numerical vote. A stylized silhouette, invented anatomy or a floating join needs another modeling pass regardless of surface quality. If the necessary angle is missing, mark that check uncertain and seek another photograph. Preserve the actual votes and record disagreements.
3. For example, the butterfly in 0.10 earned 85 overall while the user still recognized a cartoon-like outline. At matched wing spread, compare the [open morpho](https://commons.wikimedia.org/wiki/File:Blue_Morpho_butterfly_(Morpho_peleides)_wings_open.jpg) with the overhead export. Trace the leading edge, forewing apex, hindwing overlap, scalloping and body length relative to span. Verify the [folded profile](https://commons.wikimedia.org/wiki/File:Morpho_peleides_wings_closed_(blue_morpho_butterfly)_(3355325172).jpg) separately. Rebuild the contours and hinge geometry when those landmarks disagree. Eyespots and iridescence cannot fix anatomy. The historical vote predates this check.
4. Verify the same parts in context. A joist can hide the fan hub, soil can mask a missing tread and a forest can hide missing forks. Check moving parts at rest and in motion. Compare the parent assembly whenever a shared child changes.

### Review evidence and repeatability

The [trail and forest review](ASSET-REVIEW-0.18-FOREST.md) adds first ratings for ten more imports after the waterfall batch, bringing coverage at that stage to 98 of 134 models.

For generator 0.7.0 three independent agents reviewed [195 views of 65 reloaded GLBs](../catalog/review/exports/). The [capture script](../catalog/reviewExports.js) exports each default model, loads its binary with GLTFLoader, and renders two opposing angles plus an elevated close view under neutral studio lighting. Each reviewer saw all frames. The two general reviewers also covered overlapping upper and lower regions with a 10% overlap. One inspected additional side views of every reloaded GLB. The others checked selected side, rear and underside angles in the catalog or on reloaded exports.

The [location studies](../jungle/reference/study/extensions/), [crossing frames](../jungle/reference/study/crossing/supplied/) and [botanical references](../packages/three-assets/REFERENCES.md) provide context. Confidence is highest for silhouette, repetition and detached parts. Lighting affects judgments of gloss and color. The references leave animal anatomy, underground contacts, cockpit mounting and equipment backs uncertain. Obtain species profiles, terrain sections, seated cockpit views and rear close-ups before deciding those details.

With Vite running, use `BASE_URL=http://127.0.0.1:5173/ node catalog/reviewExports.mjs` with the actual server port. The runner prints its temporary output directory. Follow the [independent review protocol](../.agents/skills/review-scene/references/protocol.md). Give reviewers the new renders without prior ratings. Record all three votes, summarize the findings, archive the sheets and verify the changes against the open findings. Invalidate changed entries until reviewed. A generator version mismatch automatically suspends the ratings.

### Technical checks

| Check | Points | How to interpret it |
| --- | ---: | --- |
| Surface maps | 40 | Area-weighted coverage by base color (16), normal (12) and roughness (12) maps. Vertex colors and constant factors alone earn no texture points. |
| Usable UVs | 10 | Surface area with non-collapsed UV triangles. This does not check for overlapping islands. |
| UV proportions | 15 | Area-weighted isotropy in normalized UV space. Orthogonal axes with equal scale score highest. Check deliberate stretching and non-square textures visually. |
| Triangle budget | 20 | Full credit up to 8,000 triangles, counting each visible mesh instance. |
| Texture budget | 15 | Full credit up to 3 MiB of decoded base-level textures, counting each distinct image once at four bytes per pixel. Actual compressed GLB size and GPU memory differ. |

Each budget earns `maximum / (1 + 0.25 × max(0, usage / budget − 1))`. The catalog rounds each component before adding the points. These thresholds are project defaults. A large assembly can warrant a higher budget than a standalone prop.

[GLB preparation](../catalog/export.js) operates on a fresh instance. It removes zero-area faces and shader-only attributes, normalizes normals and uses a surviving face normal where a normal has zero length. Indexing merges only vertices with identical exported attributes, preserving material boundaries, UV seams and sharp edges. The **Geometry** panel still reports the source preview. The GLB root stores the original preset and a separate `extras.catalog` object with the group, combined `quality`, default `photorealism`, `visualQuality`, `reviewSeed`, current technical `exportQuality` and `scoreVersion`.

Run `node catalog/checkExport.mjs` to validate all groups and compare triangle order, positions, colors, UVs and unit normals. Its report lists default candidates for review. The browser test in section 4 also checks filtering, exported metadata and embedded materials. When adding an asset, list its ID exactly once in the group registry. Run the review before publishing the score.

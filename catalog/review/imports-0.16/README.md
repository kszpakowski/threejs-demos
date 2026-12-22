# Jungle import ledger · 0.16.0

These are the original planning notes for the 66 imported IDs. They preserve fitting targets for future revisions. Some builders have moved and some targets still require scene context. See the [current source mapping](../../jungleInventory.js) and [review](../../../packages/three-assets/REVIEW.md#016-jungle-imports) for the delivered scope.

| Area | Model ID | Original source | Fitting target |
| --- | --- | --- | --- |
| Crossing and forest | `bridgePlank` | `packages/three-assets/bridge.js` | Expose the cambered plank and notched end-board variants with the same post clearance. |
| Crossing and forest | `bridgePost` | `packages/three-assets/bridge.js` | Retain the bark profile and locate the hitch relative to the deck. |
| Crossing and forest | `postHitch` | `packages/three-assets/lashings.js` | Keep the helical turns and knot together around a configurable post radius. |
| Crossing and forest | `hanger` | `packages/three-assets/lashings.js` | Record the upper rail and deck anchors. Export a static rest pose. |
| Crossing and forest | `deckFern` | `packages/three-assets/bridge.js` | Collect one sprout at its board seam and keep suspension motion in Jungle. |
| Crossing and forest | `bankTrail` | `jungle/rebuild/banks.js` | Keep the banked tread rows and exposed wall together. Export each side in local coordinates. |
| Crossing and forest | `riverBend` | `jungle/rebuild/forest.js` | Extract the curved shore and retain its height sampler for planting. |
| Crossing and forest | `forestSlope` | `jungle/rebuild/forest.js` | Rebase the hill mesh and preserve both approach profiles. |
| Crossing and forest | `highlandRidge` | `jungle/rebuild/highlands.js` | Keep the raised terrain over the cave and the ravine cut in one surface. |
| Waterfall and cave | `poolSurface` | `jungle/rebuild/pool.js` | Wrap the water grid with a static material and keep reflections in the scene. |
| Waterfall and cave | `poolLitter` | `jungle/rebuild/pool.js` | Retain the shallow leaf shapes and scatter offsets in a stationary waterline pose. |
| Waterfall and cave | `cascadeSheet` | `jungle/rebuild/cascade.js` | Keep the channel edge contacts and bake one rest frame without spray. |
| Cenote | `cenotePool` | `jungle/rebuild/cenoteLife.js` | Preserve the relative depth of the sheet, circular floor and passage extension. |
| Terraces | `terraceBank` | `jungle/rebuild/terraceBanks.js` | Keep the root shelf, saddle and bank gradients aligned with the pool levels. |
| Terraces | `terraceBasin` | `jungle/rebuild/terraceWater.js` | Export upper and lower basin variants with separate bed and water surfaces. |
| Terraces | `terraceSpill` | `jungle/rebuild/terraceWater.js` | Wrap one curtain with its crest and toe preserved. Keep surge timing in Jungle. |
| Station | `clearing` | `jungle/rebuild/stationGround.js` | Retain the east trail seam and the finished grade at the porch. |
| Wreck | `ravineSpill` | `jungle/rebuild/wreckForest.js` | Extract the three ribbons with the stepped lip and basin. Use a static water finish. |
| Crossing and forest | `timberRiser` | `jungle/rebuild/banks.js` | Extract one tapered timber and keep its embed depth relative to the tread. |
| Crossing and forest | `trailGravel` | `jungle/rebuild/banks.js` | Group the small stones around a local ground plane. Keep slope sampling in Jungle. |
| Crossing and forest | `bankLedge` | `jungle/rebuild/banks.js` | Preserve the flattened rock profile and expose the buried fraction. |
| Crossing and forest | `dryLeaf` | `jungle/rebuild/banks.js` | Extract litterBlade with the curled edge. Keep dry porch and trail variants together. |
| Crossing and forest | `trailStick` | `jungle/rebuild/trailDetails.js` | Keep the fork joined to the main stick and replace the trail sampler with a flat support. |
| Crossing and forest | `buttressFan` | `jungle/rebuild/trailDetails.js` | Anchor all six roots to one trunk socket. Retain the smaller lateral forks. |
| Crossing and forest | `landingRoot` | `jungle/rebuild/trailDetails.js` | Rebase the arched path at the post and preserve both buried ends. |
| Crossing and forest | `groveTrunk` | `jungle/rebuild/timberline.js` | Wrap trunkGeometry with the grove axis and retain branch attachment heights. |
| Crossing and forest | `canopyTree` | `jungle/rebuild/forest.js` | Combine the grove trunk, fork plan and crown sprays with a fixed seed. Preserve the instanced silhouette. |
| Crossing and forest | `crownSpray` | `jungle/rebuild/crowns.js` | Keep the four cutout variants and use the stem cut as the pivot. |
| Crossing and forest | `branchFork` | `jungle/rebuild/limbs.js` | Retain both limb profiles and the daughter sockets for attaching sprays. |
| Crossing and forest | `forestBush` | `jungle/rebuild/forest.js` | Extract one bush with its original blade orientations and tint range. |
| Crossing and forest | `climber` | `jungle/rebuild/forest.js` | Sample the stem against a portable trunk axis. Keep the attachment offsets. |
| Crossing and forest | `barkRosette` | `jungle/rebuild/trailDetails.js` | Group the fern and broad blades around one bark contact point. |
| Waterfall and cave | `gorgeBlock` | `jungle/rebuild/gorge.js` | Rebuild one noise-displaced block before bank instancing. |
| Waterfall and cave | `cascadeBoulder` | `jungle/rebuild/gorge.js` | Retain the fracture plane and creased normals from the high-resolution stone. |
| Waterfall and cave | `cascadeBed` | `jungle/rebuild/cascade.js` | Export the solid channel with its bank profile. Leave flow and spray in the scene. |
| Waterfall and cave | `rockFern` | `jungle/rebuild/riparian.js` | Use the frond cluster from one crevice and orient its base to the contact normal. |
| Waterfall and cave | `heartRosette` | `jungle/rebuild/riparian.js` | Keep the blade folds and one rosette arrangement around the probe hit. |
| Waterfall and cave | `rockRoots` | `jungle/rebuild/attachments.js` | Parameterize the branching paths and replace the surface probe with a sample support. |
| Waterfall and cave | `caveVines` | `jungle/rebuild/cavePlants.js` | Preserve the traced paths and buried tips relative to the cave lip. |
| Waterfall and cave | `caveVault` | `jungle/rebuild/cave.js` | Extract the displaced shell and retain the portal edge for joining the passage. |
| Cenote | `passageShell` | `jungle/rebuild/cenote.js` | Keep both cross-sections and the vertex order at the cave seam. |
| Cenote | `chamberShell` | `jungle/rebuild/cenote.js` | Preserve the skylight rim, wall beds and open sector facing the tunnel. |
| Cenote | `flowstone` | `jungle/rebuild/cenote.js` | Isolate the fluted curtain with its spreading foot and ceiling flare. Bake the wet mask. |
| Cenote | `gravelBeach` | `jungle/rebuild/cenote.js` | Retain the curved waterline and expose the surface sampler for rock placement. |
| Cenote | `rimBranch` | `jungle/rebuild/cenote.js` | Group one tapered twig with its folded leaves and anchor it at the rim. |
| Cenote | `wallRosette` | `jungle/rebuild/cenote.js` | Collect the folded leaves for one wall socket and align the base to the wall. |
| Cenote | `rimFern` | `jungle/rebuild/cenote.js` | Extract a single fringe cluster relative to its ceiling sample. |
| Cenote | `floatingLeaf` | `jungle/rebuild/cenote.js` | Preserve the low fold and set the origin at the waterline. |
| Terraces | `travertine` | `jungle/rebuild/terraceRock.js` | Join the sill and shelf at their shared profile. Keep water separate. |
| Terraces | `terraceCobble` | `jungle/rebuild/terraceWater.js` | Use the welded cobble before instancing and retain the sediment tint. |
| Terraces | `ironStone` | `jungle/rebuild/terraceWood.js` | Apply the rounded limestone deformation and bake the iron staining. |
| Station | `shutter` | `packages/three-assets/stationHouse.js` | Extract a window bay with the blade pivots and expose the opening angle. |
| Station | `dishLead` | `packages/three-assets/stationProps.js` | Preserve the roof bend and clips relative to the antenna base. |
| Station | `mastConduit` | `packages/three-assets/stationProps.js` | Keep the three offset bends and saddle aligned to the plinth. |
| Station | `roomWiring` | `packages/three-assets/stationInterior.js` | Keep wall boxes, conduit and desk leads in room coordinates with named endpoints. |
| Station | `tapeReel` | `packages/three-assets/stationInterior.js` | Isolate one recorder reel at its rotating shaft. |
| Station | `windowPatch` | `packages/three-assets/stationInterior.js` | Rebase the exterior leaf cluster at the east sill and retain blade curvature. |
| Wreck | `supportTree` | `jungle/rebuild/wreckForest.js` | Keep the cradle forks relative to the trunk and record the airframe contacts. |
| Wreck | `accessLimb` | `jungle/rebuild/wreckForest.js` | Retain the bend and endpoints between the terrace and cargo sill. |
| Wreck | `wingLiana` | `jungle/rebuild/wreckForest.js` | Extract the vine curve using the wing attachment as its origin. |
| Wreck | `wingTuft` | `jungle/rebuild/wreckForest.js` | Collect one rooted tuft and retain its orientation against the wing skin. |
| Wreck | `fuselage` | `packages/three-assets/wreck.js` | Separate the shell and liner before merging. Preserve open window bays and torn stringers. |
| Wreck | `windscreen` | `packages/three-assets/wreckInstruments.js` | Keep shards in the flight deck frame and provide a portable glass material. |
| Wreck | `propeller` | `packages/three-assets/wreckWing.js` | Center the hub on the engine axis and preserve both blade damage variants. |
| Wreck | `flightGauge` | `packages/three-assets/wreckInstruments.js` | Extract one dial with its printed face and pointer pivot. |
| Wreck | `beacon` | `packages/three-assets/wreckInstruments.js` | Use the lamp mount as the origin and expose an unpowered pose. |

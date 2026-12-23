# Jungle lighting, effects and set dressing

Revision 64f93d8 · Read-only scene audit · All findings open

The pool's most useful technique is making several visible cues agree about the same physical event. The fall hits a rock, its foam stays near the impact, ripples cross the reflected canopy and wet edges catch light. Apply this test to each location before increasing detail density.

**First priorities** are the waterfall below the wreck, the radio room window and the terrace spillways. They affect the main subject in ordinary daylight. Next address the cenote root contacts, station veranda and crossing sightlines. Keep global exposure fixed while comparing local changes.

## Pool baseline

| Technique and source | What to look for elsewhere |
| --- | --- |
| [Sun and sky](main.js), [weather](weather.js), [solar cycle](solarState.js) | A moving directional light and hemisphere fill share a clock with fog, sky tint and beam visibility. A 2048² shadow map follows the route. Rain softens the sun and increases fog. Check individual highlights and silhouettes as well as overall brightness. |
| [Light registration](lighting.js), [skylight](skylight.js), [bounce](../bounceLight.js) | Nine upward samples per voxel distinguish leafy cover from solid shelter. A clear-noon bounce bake, canopy breakup, soft shadows and [ambient occlusion](../ambientOcclusion.js) give depth at several scales. Indirect visibility is approximate as the sun moves. |
| [Atmosphere](../volumetricLighting.js) and [spray](../spray.js) | The gorge and primary impact have spatially bounded scattering in addition to forest depth and general fog. Use a local source and falloff when the effect depends on a waterfall or opening. The pool plume is specific to its coordinates. |
| [Surface](pool.js), [reflections](../reflections.js), [waterline](waterline.js) | Planar reflections, wind and impact waves, rain rings, foam transport, sunlight glints and quieter inlet water coexist. Rock intersections define a shore distance field. Flecks follow displacement and floating leaves have a meniscus. Match the size and position of a disturbance to its cause. |
| [Banks and planting](forest.js), [rock shading](../rockTexture.js), [wind](wind.js), [butterflies](butterflies.js) | Rock and low cover follow actual shoreline height. Rooted clusters, climbing vines, crown layers and small moving accents leave deliberate openings. Check the same cluster from the reverse approach. Preserve empty spaces where they explain depth or movement. |

Shared rendering already supplies much of the lighting across zones. The cave has its own lights and material response. [Exterior materials](localLighting.js) generally exclude chamber point and spot sources. A shared weather grade alone cannot create local water impacts or change which face of an object is wet.

## Location findings and acceptance criteria

### 1 · Pool, bridge and gorge — views 01–08

- **Lighting.** 01, 02 and 08 separate the shaded cave, translucent shallows and sunlit foliage. The deck merges into dark vegetation at the far landing in 04–05, especially at night. Preserve the cave shadow while making the landing and last few planks traceable from either end.
- **Effects.** The main cascade has convincing contact foam but a narrower, more vertical white line than the supplied frames. In 06–07 the foreground lip hides much of the falling water. Check the diagonal flow over successive ledges from both banks before changing spray intensity.
- **Dressing.** 03 gives a strong foreground scale cue. In 05 large leaves conceal the cascade. An offset approximately 0.65 m sideways and 0.3 m up reveals spray. In 06–07 the far bank and trunk obscure the return path. Test a selective opening through the planting with the original cameras locked. Retain layered cover and the visible ropes.

### 2 · Terraces — A, B, C

- **Lighting.** The shaded head of the ravine contrasts well with the ochre bank. In B a pale exposed lip and sharp lower-right reflection compete with the falling water. Check the reflected edge in clear and rainy noon at grazing height. Keep the canopy recognizable without a serrated outline.
- **Effects.** [Two mirror planes](terraceMirrors.js), [film, foam, sediment, spray and surge](terraceWater.js) are already present. A and B still read as evenly spaced white ribbons with similar round impact spots. Vary wetted width and breakup at the lip, then carry uneven foam tails downstream. All three outlets should remain distinct and visibly fed from above.
- **Dressing.** C has convincing near-bank depth, but the pale diagonal log and wrapping root fan are harder to follow than in the references. Preserve the [ferns and bank layers](terraceBanks.js) while exposing the log silhouette and the points where roots grip the boulder.
- **Weather gap.** The terrace shader has no pool-style rain input. Compare calm exposed water between outlets in dry and rainy noon. Rain should add small transient rings while leaving surge and impact patterns independently legible.

### 3 · Cenote — A, B, C

- **Lighting.** [Local shaft, bounce, shore lights and wet calcite](cenote.js) make the chamber distinct. In A the broad bright beach competes with the small lit root island. In C the return passage reads as a small isolated black patch. Preserve a dark route while revealing its waterline and arch shoulders. The opening, roots and submerged light patch should form the clearest vertical sequence.
- **Effects.** [Mirror, caustics, root waves and wildlife](cenoteLife.js) carry depth well in B. [Rain](rain.js) is masked to the shaft within the cave, but the water has no corresponding weather-driven ring input. Limit any response to the exposed footprint. Keep the tunnel calm.
- **Dressing.** B and C show long nearly straight strands ending on a compact, level group of pale stones. The source shows more taper, branching and roots spreading over separate rocks. Verify several distinct contact paths above and below the water from both sides. A low reverse view would distinguish hidden roots from missing ones.

### 4 · Station exterior — A, B, C

- **Lighting.** The worn approach, yellow door, mast and shaded porch establish the building clearly. In A the roof and clearing soften together in rain. In C the chest and boards lose separation under the eave. Preserve the roof shadow and look for a narrow reflected edge on the lid and contact darkening at its feet.
- **Effects.** [Roof shelter](rain.js) and [underfloor shading](stationGround.js) are in place. Rain conveys distance more strongly than runoff. Check for an exposed wet strip, localized drips and darker step edges while keeping sheltered boards comparatively dry. This is a proposed enhancement, not a confirmed rain leak.
- **Dressing.** [Trail litter, risers and ferns](stationForest.js) work at approach distance. In C the cable reads as a smooth black ring, while the reference shows individual uneven turns. Separate overlapping loops, vary sag and show worn contact at the hanger. Preserve the handle and latch silhouettes.

### 5 · Station interior — A, B, C

- **Lighting.** [Room shading](roomFinish.js) projects time-dependent louvre stripes, accounts for furniture and adds window reflections. The noon stripes on the locker and cot are much brighter than the dark, leaf-filled opening in C. Reveal small patches of bright exterior depth between slats and check that their direction agrees with the projected bands. Preserve the loss of direct stripes at sunset and in rain.
- **Effects.** In A and C the bright floor reflection below the cot draws attention away from the furniture. Check whether its broken highlights align with visible openings from a lower angle. At night the chair blends into the desk. Retain the local lamp and meter response while separating the chair back from the drawer fronts.
- **Dressing.** B has a strong radio, reel and microphone grouping. The small mug and faint notebook marks offer little scale information. In C repeated leaf shapes obscure much of the window. Prioritize readable page wear, varied vine spacing and fabric compression where the blanket crosses the cot edge.

### 6 · Canopy wreck — A, B, C

- **Lighting.** [Aircraft-space dapple, corrosion and local occlusion](wreckSurface.js) are strongest in B. In C the bright speckling on the lining competes with the gauges. At night the wing underside and support merge in A. Test the wing edge against the ravine and the instrument rims against the panel without lifting the whole forest.
- **Effects.** A shows three isolated white arcs beneath the nose. [The ravine](wreckForest.js) already has an outlet, stepped ledges, curved ribbons, droplets and splash clouds. The supply and landing are hard to see through the haze. Reveal the dark lip, vary stream width, break up the fall and show impact mist against a receiving surface. Verify from a lower side angle before concluding anything floats.
- **Dressing.** The large horizontal limb visually crosses the fuselage. The wing-to-fork attachment is less legible than in the source. Keep a clear gap around the wing tip and show load-bearing contact, trailing roots and debris caught at structural seams. In B retain the open aisle and crate silhouettes. In C keep the outside view legible through the windshield.

## Review evidence and limits

The [camera registry](cameras.js) maps the eight [crossing frames](../reference/study/crossing/supplied/) and fifteen [extension concepts](../reference/study/extensions/) to the saved poses. Chrome with ANGLE Metal captured all 23 at 960 × 540 in default still mode with markers. Square references and wide renders differ in framing. An initial Chrome session opened but timed out awaiting the loader. Metal completed the captures.

The additional condition set covers 01, 05, station A/C, terraces B, cenote A, wreck A/C and interior A/C at noon, 18:00, 23:56 and noon rain. Clear noon was restored. These stills establish appearance only. Temporal behavior, route acceptance, pixel drift and collision clearance were outside this audit. [Earlier daylight QA](DAYLIGHT.md) documents separate measurements. No night or rain reference establishes a target exposure.

Independent left and right reviews covered 0–55% and 45–100% of each frame, with the left review owning the shared center. Findings above combine direct inspection, source checks and reviewer observations. Visible differences repeated across angles have high confidence. Proposed causes, concealed contacts and weather enhancements need targeted checks.

### Independent photorealism review

One specialist inspected all six zones from 46 alternative positions plus 12 follow-ups. The ranked visual cues below are distinct from the implementation priorities above. The evidence sheets m0–m6 show the reference, preset and two alternative angles. Logs mlog and xlog give eye and vertical FOV with the matching [preset target](cameras.js). Some initial angles were obscured, including 01. The reviewer used additional views and inspected selected details at larger scale.

| Rank | Decisive pose | Cue that persists across views | Verification |
| --- | --- | --- | --- |
| 1 | wreck-a1 | Parallel white arcs under the nose | See a source and continuous descent through mist. |
| 2 | cenote-b1, xcenote-b1 | Repeated tight root loops on similar stones | Trace irregular branches behind unequal stones. |
| 3 | terraces-a1, xterraces-b1 | Repeated narrow falls and round foam spots | See different spill widths and downstream turbulence. |
| 4 | interior-c1, interior-c-1 | Dark window behind bright bands | See backlit edges and openings from both sides. |
| 5 | view-21, xview-1-1 | Thin white chute and low deck contrast | Follow separate wet shelves and the entire span. |
| 6 | station-c-1, station-c1 | Concentric cable turns | Distinguish sag and highlights on individual loops. |

The right reviewer recovered the stairs from 06 by shifting the eye by (−1.5, +1.3, +1.2) m. Prioritize this sightline alongside the wreck if route readability takes precedence. The references leave the bridge underside, upstream spill lips, rear cable hanger, outside face of the shutters, submerged roots and wing supports unresolved. Obtain reverse, upstream, exterior and low side views before changing hidden geometry.

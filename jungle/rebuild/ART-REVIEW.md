# Jungle art review

A reviewer with no prior conversation context compared the [original concept](../reference/jungle.png), restored photo studies and [current views](reviews/forest-life/). The review covers still frames. The goal is visual coherence across cameras. Animation and temporal artifacts need separate tests.

The sagging bridge, left cave, right cascade and central palm retain the concept's identity. [Pool](reviews/forest-life/view-01.png) and [west approach](reviews/forest-life/view-04.png) are the strongest views. The bridge reads well at close range. Separate boards, knots, hardware, scattered leaves and submerged cobbles give the scene scale.

## Priorities

1. **Forest depth and light.** In views 03–07, bright gaps appear near trail level behind the trees. Extend the hillside and understory, cool the indirect fill and deepen ground and canopy shadows. Preserve the patches of sunlight on the boards. Start with [Steps](reviews/forest-life/steps.png).
2. **Wet rock.** Inspect square patches beside the [cascade](reviews/forest-life/cascade.png) by isolating surface masks, mip levels and specular light. Break up round masses under the moss, introduce sharper seams and dark wet edges, and add a recessed ledge just inside the cave.
3. **Water.** The broad gold bands in [view 07](reviews/forest-life/view-07.png) read as metal. Narrow the sun response, vary the wave fronts and bring cooler color into deep water. Separate the upper white sheet into strands following the wet rocks.
4. **Plant variety.** Break up repeated fork angles and fern silhouettes. Expose roots on slopes, place vines selectively and cluster larger leaves. Review cutout edges against the sky in motion.
5. **Bridge wear.** Keep the existing structure. Fray some cut ends, crack the post tops and vary the hardware. Partially bury a few trail steps under soil.

## Implementation log

1. **Light and depth.** [Highlands](reviews/highlands/steps.png) adds uneven hills and rooted plants around the outer forest. Cooler fill, denser shade at the base of trees and reduced haze preserve the warm bridge highlights. The same reviewer confirmed improved depth and closure in views 05–07. The follow-up requested local light on the upper treads and soil and extra vegetation behind the west bend. Keep shaded boards readable.
2. **Wet rock.** [Cascade](reviews/forest-depth/cascade.png) uses lower procedural bump amplitudes, distance-filtered mineral normals, offset strata and more exposed shelves. Two recessed stones catch the last light in the cave.
3. **Water.** [Upstream](reviews/forest-depth/view-07.png) reduces the direct sun contribution independently of the reflection texture. Cross waves break the concentric crests. Two ribs divide the upper waterfall with the channels rejoining on the lower shelf.
4. **Plant variety.** [Trail](reviews/forest-depth/steps.png) varies branching angles, ties climbers to selected trunk axes and exposes more of the existing roots. Broad leaves interrupt fern groups near the falls. Inspect distant edges separately during motion.
5. **Bridge wear.** [Ropes](reviews/forest-depth/ropes.png) adds strands at working ends. Post caps have growth rings and checking. Hardware offsets, small moss patches and partial burial of selected treads vary the repeated forms.

## Follow-up review

The same reviewer compared the integrated forest-depth pass against highlands. The far trail and shaded deck remained legible, rope ends looked more natural and the broad gold rings in view 07 were gone. One high rock appeared suspended in the waterfall. Small bright swirls remained near the cave stones and the right wall showed a grid in the moss.

The final pass embeds the rock in the wall and reduces the distortion and direct glint around submerged cave stones. It separates fine moss color from low-frequency relief and filters fern edges before generating mip levels. Compare [the trail](reviews/forest-final/steps.png), [upper falls](reviews/forest-final/canopy.png), [moss wall](reviews/forest-final/cascade.png) and [reverse water view](reviews/forest-final/view-07.png) with the earlier captures. Pay attention to residual shimmer during motion, which still images cannot establish.

The reviewer checked the final waterfall, pool and canopy close-ups. The high rock no longer interrupts the water and the obvious checker pattern below the blue butterfly is gone. Remaining fine-detail targets are fern edge aliasing and the smoothness of the water ribbons. The [trail comparison](reviews/forest-final/trail-comparison.png) shows the former and current forest horizon side by side.

## Independent set dressing review

A new reviewer inspected the eight forest-final views and close-ups against the original concept and restored frames. The recommendations below guided the dressing pass. The strongest opportunity is the transition from the trail to the forest.

1. **Wear at the approaches.** Compare [Landing](reviews/forest-final/landing.png) and [Planks](reviews/forest-final/planks.png) with [frame 04](../reference/study/crossing/supplied/high-res/frame-04.png). Expose compacted earth across the middle half of each entrance. Concentrate larger leaves and stones around the posts. Place one thick, partly buried root on the right of the frame 04 approach. Leave a narrow worn bypass beside several steps.
2. **Hanging growth above the cave.** Compare [Cave](reviews/forest-final/cave.png) and [view 07](reviews/forest-final/view-07.png) with [frame 07](../reference/study/crossing/supplied/high-res/frame-07.png). Anchor two or three irregular clusters of short ferns and trailing stems to the rock lip and the outer plank ends. Keep the cave silhouette and the water passage clear.
3. **Damp wood.** Inspect [Ropes](reviews/forest-final/ropes.png) and [frame 05](../reference/study/crossing/supplied/high-res/frame-05.png). Concentrate lichen on one post and moss along a few outer board ends. Leave the walking strip worn and clear. Preserve the existing knots, frayed fibers and fasteners.

The owner declined the replacement board. Keep the existing deck and the open center of the pool.

## Dressing review and corrections

1. [Steps before and after](reviews/decor-detail/roots.png) shows the change from the previous forest to exposed buttresses, partially buried tips, a worn verge and small colonies of lichen. The first review found repetitive roots and overbright crust. The second pass varied burial and left some trunks nearly clear. Noise now uses rest coordinates so the bark and lichen move together.
2. [Cave](reviews/decor-detail/cave.png) retains the opening below two clusters on the deck edge and short trailing stems on the rock. The reviewer recommended preserving this clearance.
3. [Landing](reviews/decor-detail/landing.png) and [ropes](reviews/decor-detail/ropes.png) show damp ends, a worn post, fine gravel, and silk between fixed supports. The final review confirmed the soil stripes disappeared after reversing the bank winding. The post loops follow the taper and bark profile.
4. [Rest](reviews/bridge-load/rest.png) and [loaded](reviews/bridge-load/loaded.png) show the board returns after matching each hanger to its own plank. These test captures precede the final post wrap and soil adjustments. Repeat the load with `?still&load=4.3#landing`.
5. [Camera 03 at 16:9](reviews/decor-detail/bank-03.png) exposed a vertical boundary outside the square study. The return now slopes into overlapping rocks. The reviewer confirmed a continuous shoreline and noted a small bright opening behind the foreground boulder.

## East approach, right of the bridge

The foreground post obscured a gap below the cascade shelf in camera 03. [The side comparison](reviews/wall-after/comparison.png) shows the original exposed trunks and the repaired limestone beds. A downward probe now seats nearby stems on the cap rock. The backing extends below the waterline.

Run `node checkRift.mjs wall-check` against the development server on port 5174 with Playwright available. Compare the [oblique view](reviews/wall-after/east.png), [wide view](reviews/wall-after/wide.png) and [waterfall](reviews/wall-after/falls.png). The extra lenses are applied only in the test browser so they do not change forest placement.

## Waterfall and spray review

Three independent reviewers examined geometry, visual realism and runtime behavior after the first revision. The visual reports refer to [the first pass](reviews/flow-review/front.png). The camera test uses the same poses in each pass. Run `FALLS=1 node checkRift.mjs flow-check` against the dev server on port 5174. Compare the upper lip, the reverse view from above, the entire cascade and the pool. Check the moving spray frame too.

- [Lip before](reviews/flow-before/lip.png) and [after](reviews/flow-final/lip.png). Undercut the bed margins, layer wet stone at the exposed sides and displace the water along the surface normal. Inspect the silhouette against dark rock.
- [Spray before](reviews/flow-before/spray.png) and [after](reviews/flow-final/spray.png). Project the ballistic velocity to orient small droplets. Fade subpixel drops and use a separate size limit for mist. The shared spray shader also serves the original demo.
- [Front](reviews/flow-final/front.png). The reviewers identified a visually detached tributary, straight bands at its inlet and long metallic highlights. The follow-up pass lowered the dividing rock, adjusted the branch profile, faded its inlet and broke up the highlights with advected noise.

### Remaining work in priority order

1. **Water continuity.** Check [the reverse view](reviews/flow-final/spray.png) in motion, especially where transparent sheets overlap. Inspect the wireframe and depth at the fork before attributing any remaining bands to triangle overlap. Keep the stream visible around protruding rocks and add thin, irregular wet highlights to their contact edges.
2. **Animation timing and Safari profiling.** Test the 100 ms delta clamp against 200 ms intervals. Separate scene time from the physics step budget. Preserve fractional time when scheduling reflections and lighting, then verify cadence at 30, 60 and 120 FPS. Profile the same orbit in Safari with reflections, AO and fog isolated. The review did not measure GPU cost in Safari.
3. **Pool and light.** Compare [the pool](reviews/flow-final/pool.png) with restored frames 01 and 08. Preserve foreground stone contrast with depth-dependent attenuation and break up the large sky reflection. Balance diffuse sky light across the deck without lifting the cave interior.
4. **Bridge joinery.** Check all four corners in [Landing](reviews/decor-detail/landing.png) and [Ropes](reviews/decor-detail/ropes.png). Cut clearance around posts where the boards intersect their tapered profiles. Verify again under load.

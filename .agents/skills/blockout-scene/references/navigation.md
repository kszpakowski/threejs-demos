# Clickable camera markers

Implement this in the first working blockout, including a single location with static objects. Skip only for an explicit fixed-view or alternative navigation request, or work limited to non-interactive deliverables. Keep project-specific controls and existing camera IDs.

## Public views

- Start with one zone and three public views corresponding to A, B and C. Give each a stable ID, destination label, eye, look target, field of view and world-space marker anchor. Use a meaningful point near the destination, distinct from the current viewpoint. Keep diagnostic cameras out of this list.
- On normal load at A show clickable markers for B and C immediately. At B show A and C, at C show A and B. For larger sets show all other local views and one entry per inactive zone. Keep object actions visually distinct and local to their zone.
- Use named HTML buttons above the canvas with visible focus, hover/focus labels and at least 44 × 44 CSS pixels per hit area. Keep the overlay transparent to pointer events outside buttons. Support click, touch and keyboard activation without starting a camera drag.
- Transform anchors into camera space each frame. Project front-facing points to viewport coordinates relative to the canvas. For off-screen or rear targets use directional edge buttons, accounting for reversed projection behind the eye. Keep buttons separated and inside safe margins during motion, orbit and resizing. Never leave the user without a return control.
- On selection update the active view, zone, URL and available buttons together. Move the camera smoothly from its current pose along a clear path in the same scene. Allow retargeting mid-flight. Direct links, reset, still capture and reduced motion may snap to the destination. Restore markers after clean captures.

## Camera clearance

Apply this to every interactive viewpoint, including changes to existing locations.

1. Record each saved pose and a region the eye can safely occupy. Fit it to local obstacles in the same coordinate system as the scene. Constrain orbit, pan, touch and zoom at every change. When limiting the eye, translate its target by the same correction to preserve heading. Keep the saved pose inside the limits.
2. Connect those regions in both directions. Use a straight pan only where the whole sweep is clear. Otherwise follow open space with smooth bends and check spline overshoot. Preserve the current pose when interrupted. Never clamp a moving camera into a distant destination. Test a new selection after a drag and mid-flight reversal.
3. Measure the eye and all near-plane corners at the widest supported framing, or enclose them in a conservative volume. Check between samples. Include walls, furniture, rocks, terrain, instanced trees, animated props and the highest water surface. Allow submersion only for an intentional underwater route. Keep real obstacles in place and fix the camera route or limits.
4. Add repeatable tests for saved poses, bounds and their extremes, travel from the edges, local loops and transfers to adjacent zones. Check proxy and production geometry. Record minimum gaps, viewport and any unverified paths. Repeat after changing scenery, field of view or navigation.

## Browser acceptance

Run on the working proxy before detail work and again on the integrated build. Save a repeatable browser test with the project.

1. Load the normal entry without a hash or special capture flags. Verify B and C are visible, unobstructed and clickable. Use real pointer input on the rendered controls. Direct URL changes, scripted selection, forced clicks and orbit controls cannot prove this works.
2. Follow A → B → C → A and A → C → B → A. At each stop check the actual settled camera pose and framing against the intended destination, the active ID and the remaining buttons. Verify the current view is absent. Test any additional local destinations and return. For multiple zones enter another zone, change local view and return by its counterpart.
3. Repeat on a narrow touch viewport. Check keyboard activation, resize, targets behind the camera, mid-flight redirection, direct load, reset and reduced motion. Verify the route stays clear of geometry.
4. Save screenshots with markers visible, including the first load and return. Record viewport, clicked destinations, observed poses and failures. Missing controls or a failed transition block acceptance. If browser access is unavailable, report the unverified route explicitly.

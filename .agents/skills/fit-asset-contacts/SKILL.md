---
name: fit-asset-contacts
description: Correct floating, detached or penetrating 3D objects, seams, cutouts and attachments. Use for contact problems visible at a specific angle or under deformation.
---

# Fit Asset Contacts

Reproduce the reported view first. Record the two surfaces, expected relationship, allowed clearance, motion range and closest viewing distance. Distinguish intentional burial or overlap from a disconnected support.

1. Inspect from the side and behind. Toggle the suspect surfaces separately. Use linear depth, wireframe, sections or world-space distance probes to distinguish a hole from clipping, alpha rejection, shadow bias or drawing order.
2. Locate the authoritative support. For terrain project onto the displayed triangles, including displacement. For changing shapes use shared parameters, skin weights or barycentric coordinates. Prefer the actual tapered cross section over a nominal radius.
3. Repair the relationship at its source. Cut clearance where assembly requires it. Share edge samples between adjacent panels. Bind rigid fixtures to the same transform as the support and blend flexible segments toward the free end. Keep texture coordinates stable in the rest pose.
4. Test transformed clearances at corners and motion extrema. Check near and far angles, silhouettes, collision and secondary passes. Use contact shadows only after validating geometry. Record the worst observed distance and the pose that produced it.

For long supports on graded surfaces, sample both ends and intermediate spans across the actual slope. Record signed gaps. Seat rigid pieces using supports or reshape the receiving ground where appropriate. Conform flexible pieces to sampled points. Check the lowest side angle for daylight. For repeated foundations test every bearing point, including corners at the edge of a plateau.

## Independent check

Give a reviewer the full view and a tight crop of the joint. Ask for the strongest visible evidence of separation and a second view that could disprove it. Return paired loaded and resting frames after the fix. Keep a test at any reproducible failure time.

For delegated work follow the [review protocol](../review-scene/references/protocol.md). If working alone, apply the same check and label it a self-review.

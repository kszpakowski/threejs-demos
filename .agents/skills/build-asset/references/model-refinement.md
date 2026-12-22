# Model refinement techniques

Choose the smallest change that fixes the visible mismatch. Keep a photo-matched silhouette and a neutral close-up available while editing. Check the exported GLB again after changing topology or materials.

## Curved shells and openings

- Trace cross sections at changes in curvature. For a nose or fairing, vary section width, center height and upper and lower radii independently. Connect corresponding samples and compute normals on the continuous indexed shell before splitting paint or panel boundaries. Inspect the grazing highlight for facets.
- Derive the frame, gasket, glass remnants and attached hardware from shared corners. Check width to height, center projection, rake and how the sill joins the surrounding skin. Offset the inner seal toward the pane center and use short quadratic curves for rounded returns. Inspect the assembly from both sides of the opening.
- For a wing, compare chord taper, thickness and rise against engine diameter in plan and profile. Sample the same airfoil function for panels, seams and scene attachments. Close the rounded tip or expose the broken structure according to the reference. Recheck clearance after moving an outer panel.

## Cloth and small props

- Build compressed cushions from two surfaces sharing one perimeter. Lift corners, flatten the underside against the support and concentrate wrinkles near seams. For hanging fabric, bend continuously around the rail before applying gravity and folds. Generate binding and fringe from the deformed edge so they follow the cloth.
- Keep weave in repeatable UVs with correlated color, normal and roughness detail. Check that cloth does not inherit packed metallic values from adjacent atlas regions. Compare neutral and raking light before adding subdivisions.
- For small tools, use a common axis for adjoining sections. Preserve changes of cross section, taper and end caps. A pencil needs a faceted body, exposed wood, graphite and a crimped ferrule that remain legible in profile. Verify the support contact in its parent assembly.

## Roots and portable assemblies

- Start tapering root spines inside the shaft. Branch from sampled points on the parent curve before the tip. Use broad curved transitions and bury the terminal section at the ground. Inspect the reverse and low angles for steps, needle ends and detached forks.
- Allocate rings at bends and contacts. Space longitudinal UVs by accumulated distance. Sample one local moisture or lichen field across connected meshes so color follows the junction.
- Separate reusable geometry from the display support. For hanging roots, pass the installed rock meshes and a function sampling the real opening rim to the generator. Supply a cutaway only for the standalone export. Check both endpoints through motion and keep the opening clear.
- If the production scene uses a different instanced counterpart, test the catalog asset in a temporary placement and preserve an unchanged control. Label the trial explicitly. Record any occluded contacts.

## Export verification

Reuse vertices only where position, normal, UV, color and material data agree. Preserve hard edges and texture seams. Compare source vertices, nondegenerate triangles, texture memory and draw calls separately. Test shape ratios and contacts that would catch the original failure, then review the shaded export in context. A passing geometry test does not establish photographic credibility.

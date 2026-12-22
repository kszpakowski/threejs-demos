---
name: audit-jungle-inventory
description: Reconcile the active Jungle scene with the Three.js library in both directions. Use for missing model placeholders, usage indicators, import planning or checking a completed import. Use audit-model-quality for visual ratings.
---

# Audit Jungle inventory

Run from the repository root. Read the [scope and import workflow](../../../docs/3D-MODELS.md#jungle-inventory). Use `node catalog/checkInventory.mjs` before and after the audit. Its counts and source checks establish registry consistency. Discover new assets by inspecting code separately.

1. Trace the detailed scene from `jungle/rebuild/main.js` through each location and its shared package builders. Start with the following searches. Also inspect new and untracked scene files, local wrappers, re-exports and nested assemblies.
   ```sh
   git status --short
   rg -n 'createModel|@jungle/three-assets|\.name\s*=|batch\(|new T\..*Geometry' jungle/rebuild -g '*.js'
   rg -n 'only|export function' packages/three-assets -g '*.js'
   ```
2. For every registered ID trace a live call, including data-driven specimens and builders called without an isolated part selector. Check that the part actually renders in the full assembly. Shared materials, unused imports, proxy views and similar species alone do not count. Record a scene entry point or reason for non-use in [jungleInventory.js](../../../catalog/jungleInventory.js). Flag unresolved evidence explicitly.
3. Reverse the comparison. For each scene family and separately useful component, check for an existing model or placeholder across all areas. Group variants and repeated instances. For each gap record an area, unique proposed ID, English name, actual builder file and specific extraction note covering pivot, contact, pose or material. Check the resolved path, especially for package builders. Remove obsolete entries only after tracing their replacements.
4. For a report-only request return the proposed changes. When updating the library, keep placeholders outside generation, export and scoring. Import geometry only when requested. Preserve proposed IDs on promotion, update usage, and follow the model workflow for tests and thumbnails.
5. For UI changes run the catalog Chrome check per AGENTS.md using the actual Vite port. Check usage filters, placeholder search and mobile layout. Report used, unused and pending totals, changes, evidence gaps and exclusions. Distinguish manual findings from automated checks.

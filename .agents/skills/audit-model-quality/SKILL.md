---
name: audit-model-quality
description: Audit project quality for Three.js assets, score visual quality and photorealism of reloaded GLBs, check technical metrics and verify model impact in Jungle. Use for model reviews, rescoring and post-change scene regression checks.
---

# Audit model quality

Read the [scoring guide](../../../docs/3D-MODELS.md#8-export-quality) and [independent review protocol](../review-scene/references/protocol.md). Use a fresh output directory per round. Start Vite from the repository root and use its actual port. On macOS in workspace-write request elevated sandbox permissions before the first installed Chrome command, including headless scripts. Use isolated profiles, keep browser security enabled and pass the same rule to reviewers.

```sh
export BASE_URL=http://127.0.0.1:5173/ QA_OUTPUT="$(mktemp -d)" JUNGLE_METAL=1
node catalog/reviewExports.mjs groundRoot looseRock moss toolbox log
node catalog/checkImpact.mjs view-3 view-4 interior-c terraces-a terraces-c terraces-b:stone:700,1370,2090
```

Replace IDs and shots for the current batch. Omit export IDs for all models. Inspect the shot registry and action tests for matching views, a control, adjacent angles and relevant motion. The impact runner accepts shot IDs or `shot:action:milliseconds,milliseconds`. Compare the same seed, variant, viewport and lighting between rounds. Open the captures and reject missing, blank, loading or misframed images. Use additional in-scene views or geometry checks for contacts hidden in the standard views.

- Assign fresh read-only reviewers before changes per [iterate-scene](../iterate-scene/SKILL.md). Give one specialist the entire set for photorealism. Give two independent general reviewers all views and overlapping upper and lower regions. Supply source photos, detail crops, reloaded GLBs and live URLs. Ask for extra angles, evidence gaps, visible pass conditions and independent 0–100 ratings for each ID. Use targeted rechecks or new independent reviews after each iteration.
- Preserve individual votes in `catalog/visualReviews.js` with concise actionable notes. If a vote is missing, mark that review pending. Never estimate reviewer scores from geometry or desired thresholds. Use `assess` in `catalog/quality.js` for current technical and combined points. The default visual review does not certify custom variants.
- Save round sheets, source links, the score history, actual scene checks and limitations in a versioned report linked from the workflow. See [0.8](../../../docs/ASSET-REVIEW-0.8.md).
- Run `node catalog/checkModels.mjs`, `node catalog/checkExport.mjs`, `node catalog/check.mjs` with Chrome, relevant Jungle checks and `npm run build -- --base ./`. Check for stale test assumptions about scores or budgets. Measure and explain budget changes. Keep geometry, navigation and visual acceptance separate.

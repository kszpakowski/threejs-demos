# Reviewing and improving an existing location

For an audit, inspect the requested locations and return ranked findings. For an improvement, follow [the iteration loop](../.agents/skills/iterate-scene/SKILL.md) and work through the agreed order. For a comparison of existing captures, skip scene editing and go directly to [the viewer](#build-an-interactive-comparison).

## Establish the baseline

Use the [live camera registry](../jungle/rebuild/cameras.js) to enumerate locations, shot labels and reference files. Preserve the requested order. Check the [extension plan](../jungle/reference/study/extensions/IMPLEMENTATION.md) for intent and the location records for what shipped. Saved camera numbers and location numbers are independent.

| Location | Useful evidence | What to follow |
| --- | --- | --- |
| [Pool and bridge](../jungle/rebuild/POOL-BASELINE-AUDIT.md) | Overlook, opposite landings and return | Canopy light, dark entrance, wet shelves, impact foam and landing visibility |
| [Terraces](../jungle/rebuild/TERRACES.md) | Upper and lower pools, grazing view | Connected spillways, reflection edges, foam direction and exposed water |
| [Cenote](../jungle/rebuild/CENOTE.md) | Entrance, roots and beach | Opening, shaft, submerged light, sheltered water and return arch |
| [Station](../jungle/rebuild/STATION.md) | Approach, mast and veranda | Roof shelter, step contacts, wear, cable turns and trail margins |
| [Radio room](../jungle/rebuild/INTERIOR.md) | Desk, receiver and cot | Window brightness, projected stripes, furniture occlusion and local lamps |
| [Canopy wreck](../jungle/rebuild/WRECK.md) | Overlook, cargo bay and cockpit | Supporting branches, distant waterfall, night wing silhouette and glass |

The pool is a useful benchmark for how cues agree. A fall should visibly feed the impact patch, and droplets, reflected highlights and ripples should respond to the same event. In a room the equivalent test connects the window, projected light and shaded furniture. Check the [shared lighting](../jungle/rebuild/lighting.js) and [weather](../jungle/rebuild/weather.js) before proposing a missing effect. A zone can have a shader without a convincing visible result.

## Make the finding testable

1. Save a full frame, a revealing nearby view and an unaffected control before editing. Record the running build including uncommitted changes, camera, crop, viewport, seed, clock, weather and renderer. Save the original, candidate and restored control under separate names.
2. Follow [the review protocol](../.agents/skills/review-scene/references/protocol.md). Give reviewers the full reference and verify their overlapping crops visually. Keep initial briefs independent. For a recheck, give returning reviewers the decisive poses and the original acceptance criteria. Record the specialist verdict separately.
3. For each issue record the visible symptom, location, confidence, possible cause and pass condition. An apparent gap under a wing may be occlusion. Inspect the underside before moving the support. A photo that hides the joint cannot establish its precise shape.
4. Work on the smallest change that explains the observation. Use [lighting](../.agents/skills/light-scene/SKILL.md) for local separation, [spatial effects](../.agents/skills/build-spatial-effects/SKILL.md) for flow and impacts, and [dressing](../.agents/skills/dress-scene/SKILL.md) for supported growth. Recheck after each pass. Retain the previous accepted version when a candidate hides the issue or degrades a control.
5. Record what passed, what remains visible and which angles are missing. Preserve the dated or versioned audit as historical evidence. Put the current outcome and links to matched captures in the location record.

## Verify the scene

For Jungle, use the actual Vite URL with `/jungle/rebuild/?still#<shot>`. Follow [Chrome launch rules](../AGENTS.md#chrome-on-macos-in-codex). The [browser helper](../jungle/rebuild/browser.mjs) supports `JUNGLE_METAL=1` on macOS. Match renderers across revisions. Check the selected label, [asset readiness](../jungle/rebuild/waitForAssets.mjs), shader errors and completed redraws.

For lighting, capture clear noon, 18:00, 23:56, rainy noon and restored clear noon with the same pose. Use the actual hour and rain controls after loading. See [daylight checks](../jungle/rebuild/DAYLIGHT.md) and [production actions](../jungle/rebuild/checkActions.mjs). Record both local contrast and a distant control. In the [canopy example](../jungle/rebuild/WRECK.md#wing-flight-deck-and-vegetation), the wing and adjacent forest initially had almost equal brightness. The revised wing separated from the forest while the pool control stayed stable. The measured threshold belongs to that pose.

Use visible markers to check both destination loops with the UI present. Use normal playback for movement and [route acceptance](../jungle/rebuild/NAVIGATION.md). Verify effects in motion, pause and reset. Run the relevant geometry tests and `npm run qa` for full integration. A successful image comparison alone does not establish route clearance or performance.

## Build an interactive comparison

Use [compare-scene](../.agents/skills/compare-scene/SKILL.md) to turn matched captures into a portable HTML file. The [example manifest](../jungle/rebuild/reviews/wreck/comparison.json) uses repository images from two separate passes. The lighting pairs start after the waterfall correction. The single spray frames document two instants without inventing a baseline.

From the repository root with Node and project dependencies installed, choose a fresh output directory and run

```sh
review_dir=$(mktemp -d)
node .agents/skills/compare-scene/scripts/build.mjs jungle/rebuild/reviews/wreck/comparison.json "$review_dir/canopy.html"
node .agents/skills/compare-scene/scripts/check.mjs "$review_dir/canopy.html"
```

Open the file offline. Drag through a fixed landmark and compare both endpoints. Check the first and last views, each label and caption, and narrow screens. Deliver the HTML link with the main observation and limitations. Keep the reusable manifest and selected captures with the location record. Avoid linking project documentation to temporary files or a particular user's machine.

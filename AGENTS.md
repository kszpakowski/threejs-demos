# Working in the Three.js repository

## Project language

**Write all project code, user interfaces and documentation in English, regardless of the language used in conversation.** This includes identifiers, comments, filenames, examples, tests, model names, categories, controls, search terms, tooltips, accessibility labels, status messages, errors and screenshots. Use English number formatting in the catalog. Preserve scientific names, external source references, stable model IDs and saved preset keys. Check the rendered interface and documentation before merging.

## Project quality

When the user asks to work on project quality, improve assets or continue with the next lowest scores, start with [improve-model-quality](.agents/skills/improve-model-quality/SKILL.md). For scoring, exported-model review and scene verification use [audit-model-quality](.agents/skills/audit-model-quality/SKILL.md). Recompute the current ranking each session and consult the latest versioned review linked from the model workflow.

For location audits and improvements, use the [scene quality workflow](docs/SCENE-QUALITY.md), [pool baseline](jungle/rebuild/POOL-BASELINE-AUDIT.md) and [daylight checks](jungle/rebuild/DAYLIGHT.md). Follow the requested location order. An audit ends with ranked findings. For improvements, preserve the current working tree as the visual baseline and record each outcome in the location document.

## Where to start

**Before starting a new 3D model or changing an existing model in the library or scene, read the [3D model workflow](docs/3D-MODELS.md).** Check the references, parameters, reproducibility rules and tests listed there.

- The [README](README.md) covers startup, controls and deployment. The active Jungle scene is at `/jungle/rebuild/`. The original study is at `/`.
- The [scene skill directory](docs/SCENE-SKILLS.md) lists scopes, expected outputs and instructions under [.agents/skills](.agents/skills/). Read the selected `SKILL.md` before starting. Choose the skill that matches a local change.
- The [location plan](jungle/reference/study/extensions/IMPLEMENTATION.md) records the intended regions. Enumerate live locations and shots from [cameras.js](jungle/rebuild/cameras.js). Location numbers are independent of camera numbers. See [station](jungle/rebuild/STATION.md), [interior](jungle/rebuild/INTERIOR.md), [terraces](jungle/rebuild/TERRACES.md), [cenote](jungle/rebuild/CENOTE.md) and [canopy wreck](jungle/rebuild/WRECK.md).
- The [build and verification process](jungle/rebuild/PROCESS.md) describes the stages. See [reference preparation](jungle/reference/WORKFLOW.md), [modeling techniques](jungle/rebuild/TECHNIQUES.md), [visual reviews](jungle/rebuild/ART-REVIEW.md), [camera measurements](jungle/rebuild/CAMERA-PERFORMANCE.md) and the [backlog](jungle/rebuild/BACKLOG.md).

**The first working blockout must already have clickable markers**, even for a single location or stationary objects. Follow the [navigation rules and browser test](.agents/skills/blockout-scene/references/navigation.md). Provide views A, B and C. Opening A normally must show markers for B and C in the scene. After each move, show the other destinations, including the return route. Orbit, shortcuts or view URLs alone are insufficient. Exceptions apply when the user explicitly requests other controls, a single frame or a task without interactive scene implementation.

Before detailing and after integration, click markers in both directions, A → B → C → A and A → C → B → A. Check the framing and available destinations after every click. Record results and screenshots with visible markers. A missing return route or inaccessible view means the blockout is incomplete.

## Camera movement

Every new or revised public camera point must support [bounded movement and clear travel](.agents/skills/blockout-scene/references/navigation.md#camera-clearance) from the first interactive blockout through integration. Apply cockpit-style limits to dragging, panning and zooming. Keep the requested heading at the limit and preserve the saved framing. Route both directions from reachable positions, including interrupted moves. Keep the eye and near plane clear of scenery, furniture and moving objects and above water unless an underwater view is explicitly intended. Add repeatable geometry and browser checks to QA. Recheck affected paths after scenery changes.

## New locations

**First establish whether the location is real or fictional.** Record the decision and its basis in the scene description. For mixed projects, distinguish existing surroundings from invented additions. Stylization does not change provenance. In both cases, [search for and inspect additional photographs online](.agents/skills/prepare-references/SKILL.md#references-before-generation), even when the user provides material.

- **Real location.** Choose three different views A, B and C from photographs of the site. Verified frames from authentic footage may supplement them. If a perspective is missing, find more photographs or switch to a documented view. Do not generate panoramas or views A–C. Only after an unsuccessful photo search for a particular missing detail may you generate its close-up. Label it as a hypothesis. Do not infer the layout or dimensions of the site from it.
- **Fictional location.** After researching real counterparts, make [three separate generations](.agents/skills/prepare-references/SKILL.md#concepts-before-blockout). Save and check A, then provide the A file as input to separate generations for B and C. Default to photorealism.

Before blocking out the scene or positioning cameras, [check the complete set](.agents/skills/prepare-references/SKILL.md#before-handing-off-to-blockout). Give the user sources, paths or links for A, B and C and the comparison result. A board and its crops cannot replace three perspectives. An unavailable generator does not prevent reconstruction from photographs.

Apply the [world continuity rules](.agents/skills/expand-scene/SKILL.md#connected-locations) as for the station and terraces. Every accessible location belongs to the same Three.js scene. Separate meshes may meet in shared coordinates. Maintain continuous camera motion through a physical opening in both directions. A separate scene, teleport, cut or fade requires an explicit user request.

Perform [route acceptance](jungle/rebuild/NAVIGATION.md#odbiór) at blockout and after integration. For changes near a passage, give reviewers intermediate frames in both directions and a clearance measurement. Preserve immediate startup from URLs, reset, still mode and reduced motion.

Every implemented location requires working [zone navigation and interactions](jungle/rebuild/NAVIGATION.md). For concept or planning tasks, describe the route and points in the design.

1. Follow [expand-scene](.agents/skills/expand-scene/SKILL.md). In [map-scene](.agents/skills/map-scene/SKILL.md), specify the entrance, local views, return and interactive objects. Preserve existing URLs, shortcuts and control frames.
2. In [blockout-scene](.agents/skills/blockout-scene/SKILL.md), connect the zone to the running view. Enter and return via in-scene points before refining models.
3. After integration, use [capture-scene](.agents/skills/capture-scene/SKILL.md) and [review-scene](.agents/skills/review-scene/SKILL.md). Check renders and the interface with visible markers. Document the route, results and limitations in the location record.

## Chrome on macOS in Codex

These rules apply to the main agent and every reviewer, including rechecks. State them explicitly in every assignment with a clean context.

- In `workspace-write`, use `sandbox_permissions: "require_escalated"` with a brief justification on the **first** command that launches installed Chrome through Playwright. This includes headless runs, custom scripts, screenshots and `npm run qa`. Keep ordinary non-browser tests in the sandbox.
- Sandbox startup may end with `SIGABRT` in `_RegisterApplication` or `TransformProcessType` before a tab opens. Do not attempt a sandbox trial or retry under the same conditions. Do not disable Chrome protections or use the user's profile.
- If permission is denied or access is unavailable, report the limitation to the coordinator. Use available renders and flag the lack of independent live verification. If startup fails despite permission, record the PID, signal and failure stage. Distinguish a launch failure from a render timeout in an open page.

## Visual iterations

After the first working version, follow [iterate-scene](.agents/skills/iterate-scene/SKILL.md) for improvements. Begin with the current state of an existing scene.

In every round, including rechecks, assign exactly one [photorealism reviewer](.agents/skills/review-scene/references/protocol.md#photorealism-reviewer) for the full set of views. Give only that reviewer this focus. Do not suggest specific defects. Record visible gaps, improvement criteria and verification results separately. Other reviewers independently assess every area according to the rules below. All reviewers must work read-only and explore independently.

1. Before making corrections, start fresh independent reviewers with clean context (`fork_turns="none"`). Divide each reference into smaller areas with slight overlap. Give each reviewer the full image, their crop and access to the running scene. Cover every area and boundary. Do not suggest defects, subjects to assess or inspection methods.
2. Reviewers independently explore the scene and choose their tools. They actively look for spatial inconsistencies from self-selected positions beyond the standard cameras. Investigate ambiguous observations before finishing. Report additional views, findings and limitations. Reviewers may capture their own frames and [close-ups](.agents/skills/inspect-closeup/SKILL.md), measure and use diagnostic views. Store working material only in separate temporary directories. Return written feedback. **Reviewers must not implement corrections, even experimental ones, edit the project or generate scene assets.** The main agent implements corrections.
3. In every review, including rechecks, reviewers describe reference gaps in writing. State what cannot be determined and which perspective would show it. Only the main agent generates artwork.
4. Before each iteration, assign verified references to details. The main agent [fills missing views](.agents/skills/prepare-references/SKILL.md#references-before-detail-modeling) according to the location's provenance. Search for photographs first for a real detail. Pause only the work that depends on a missing view.
5. Use new images during modeling and include them in the next review with renders from matching perspectives. After every iteration, including the last, choose either verification of specific fixes by the original reviewers or a fresh independent review with clean context. Do not give new reviewers prior comments, a change list or hints about what to look for. The main agent compares findings and checks coverage. If delegation is unavailable, clearly label the self-review.

## Interactive comparisons

For visible refinements, save [matched captures](.agents/skills/capture-scene/SKILL.md#matched-evidence) before editing and after integration. Use [compare-scene](.agents/skills/compare-scene/SKILL.md) for a portable before-and-after handoff when useful. Follow the [build and verification example](docs/SCENE-QUALITY.md#build-an-interactive-comparison). Keep diagnostic angles, unmatched references and motion samples labeled. Provide a direct link to the tested viewer. Packaging existing captures alone does not require a new scene iteration.

## Verification

Run commands from the repository root. After installing dependencies with `npm ci`, run `npm run dev`. Use `/jungle/rebuild/?still#view-1` for a fixed frame. Check camera motion without `?still`.

After navigation changes, run the [acceptance checklist](jungle/rebuild/NAVIGATION.md#odbiór). For full scene acceptance, run `npm run qa` with installed Chrome. The [runner](jungle/rebuild/qa.mjs) builds the project, runs tests and writes images to a temporary directory. Edit source files. Vite generates `dist/`.

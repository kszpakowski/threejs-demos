# Jungle photo walk

Run from the repository root with project dependencies installed. Keep large local survey folders outside release assets. Use a new directory when the scene, camera plan or renderer changes.

## Capture

1. Start Vite with `npm run dev -- --host 127.0.0.1 --port 5187 --strictPort`. Set BASE_URL if the port changes. Follow the Chrome instructions in AGENTS.md for every browser command.
2. Run `JUNGLE_METAL=1 node jungle/rebuild/photoWalk.mjs photo-walk`. Allow about 4 GB. The isolated browser uses the live working tree, still mode, full quality and a session-only pixel budget override. It reads the 3840 × 2160 canvas directly into lossless PNGs. The app retains its default seed behavior. The manifest records tracked changes by digest, so keep the corresponding checkout including any local changes.
3. Run `node jungle/rebuild/photoGallery.mjs photo-walk` on macOS. This checks dimensions and duplicate hashes and uses sips for the index thumbnails. Open index.html locally. Verify full files later with `(cd photo-walk && shasum -a 256 -c SHA256SUMS)`.
4. For separate live movement evidence run the following in a shell with the Vite server active.

```sh
mkdir -p photo-walk/checks
export QA_OUTPUT="$PWD/photo-walk/checks" BASE_URL=http://127.0.0.1:5187 JUNGLE_METAL=1
node jungle/rebuild/checkRiverWalkBrowser.mjs
node jungle/rebuild/checkWalkBrowser.mjs
```

The archive contains 23 registry views and 80 paired stops. Each route starts at zero metres. Angles alternate around the tangent, with morning or noon forward and afternoon reverse. Exposure and shadows follow the scene clock. These pairs vary both time and heading. For a controlled lighting test reuse one pose at several times. Camera samples follow authored polylines, including swimming sections and a lowered wreck approach. They are separate from collision-tested gameplay. Keep obstructed views as diagnostic evidence and flag them in reviews.

## Review a batch

Start with the existing archive. Example for the next group, moving from the bridge toward the station, including the first trail bend and approach

```sh
node jungle/rebuild/photoBatch.mjs photo-walk batch-02 paths/station-trail/000-forward-0830.png paths/station-trail/005-forward-1015.png station/station-a-1200.png
```

1. Check selection.json, full frames and left and right crops. Assign three clean-context read-only reviewers under the [review protocol](../../.agents/skills/review-scene/references/protocol.md). Include the actual URL, revision, references and Chrome rules. Assign the left 0–55% and right 45–100% separately, including the seam in both. Ask each for five ranked immersion improvements and five breakages with evidence. Assign one photographic credibility reviewer across all views to rank five visual giveaways. Require independent extra angles, missing references, confidence and a visible pass condition. Keep observed faults distinct from inferred causes.
2. Reconcile duplicates against the originals and movement checks. Save five items per category in REVIEW.md. Keep unresolved candidates labeled. Save the image prompts and generate one separate landscape edit from each selected PNG. Preserve view, clock, landmark placement and structure. Use the exact source basename prefixed with concept- in the batch folder. Never replace the render.
3. Run `node jungle/rebuild/photoBatch.mjs photo-walk batch-02` again without file arguments. Once all concepts are present this embeds side-by-side previews and writes a manifest for optional individual full-screen inspection. Use `node .agents/skills/compare-scene/scripts/build.mjs photo-walk/batch-02/comparison.json photo-walk/batch-02/inspect.html` and `node .agents/skills/compare-scene/scripts/check.mjs photo-walk/batch-02/inspect.html`. Use a fresh inspector filename each build.
4. Check every pair on desktop and mobile. Document shifts, invented details and unmet criteria. Generated images are design proposals. Only matched rerenders and independent rechecks can demonstrate a scene fix.

## Queue

After the station trail, cover the mast and entry, radio room, bridge deck and west descent, pool and cave passage, cenote, terraces, then the trunk and wreck. Use consecutive stops and a reverse view to investigate gaps. Include remaining registry angles and track reviewed filenames in each selection. Skip exact repeats already reviewed unless needed as controls.

## Full-sphere capture and repeatable reference sets

Use the original manifest as a position and time registry. For this survey, 183 records cover 97 distinct eye positions, including shared route endpoints. Each direction at a given record has the same simulation time, eye and weather. Forward and reverse in a folder name identify the old photograph and its clock. Both sets now cover every direction.

```sh
export JUNGLE_METAL=1 BASE_URL=http://127.0.0.1:5187
node jungle/rebuild/photoSphere.mjs photo-walk photo-walk/360
node jungle/rebuild/photoSphereViewer.mjs photo-walk/360
node jungle/rebuild/photoGallery.mjs photo-walk
node jungle/rebuild/checkPhotoSphere.mjs photo-walk/360
```

Open photo-walk/360/index.html offline. Use the gallery links to open a specific survey record. Six 90° square faces share a common origin, with 8.29 megapixels per face stored at JPEG quality 0.98. North is −Z, east is +X and up is +Y. These labels describe the project coordinate system. The manifest lists the direction and camera up vector for every face. Some screen-space reflections or shadows can shift at boundaries. Check the original faces before diagnosing a seam as a mesh fault.

### Create a reference at another stop

1. Pick a stop ID from the spherical manifest. Example for the station trail

```sh
id=paths/station-trail/005-forward-1015
node jungle/rebuild/photoProjection.mjs photo-walk/360 "$id"
```

2. Check references/$id/source.jpg against the six faces. Record the locked landmarks, silhouette, missing evidence and proposed changes. Review real analogues. Use the saved bridge prompt as a starting point and replace all site details. For this image-based workflow, edit the 2:1 source as one full spherical photograph and save the resulting image as master.png beside source.jpg. Keep each revision in a new directory. Inspect the wrapped south seam, zenith and nadir.
3. Run the projection command again. It exports matching 90° rectilinear views of the scene and reference, with four diagonals overlapping the horizontal faces by 45°. Rebuild the viewer and check it. Select the starred stop. All directions must be derived from the same master. Reject an edit if geometry drifts enough to change navigation or the subject of the comparison.
4. Use the original camera vectors and scene for measurements. A rotated panorama cannot establish hidden geometry. Collect a nearby or reverse position for depth, and a separate close-up for fine materials. Keep the approved reference fixed through later scene iterations. For example, set STOP=paths/bridge/003-forward-0830 when running photoSphere.mjs with a new output directory to recapture only that pose. Compare the six fresh faces to the archived originals and reference from the same eye. Run the independent review and route checks before accepting changes.

See [Bridge midpoint](BRIDGE.md) for the implemented 003 scene revisions, linked comparison and repeatable capture commands.

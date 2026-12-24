---
name: compare-scene
description: Build and verify a standalone offline HTML viewer with a draggable before-and-after divider, camera and lighting choices, and individual reference or motion frames. Use for matched scene revisions, lighting studies, art reviews and interactive visual comparisons.
---

# Compare scene revisions

Use existing captures when available. For missing evidence follow [capture-scene](../capture-scene/SKILL.md). A presentation of existing images needs no scene edits. For an improvement pass keep the original baseline and the last accepted revision separately.

## Choose useful comparisons

- Start with the clearest user-facing change. Add the revealing close-up or off-axis view and an unaffected control when available. Group related buttons by pose or condition. Label diagnostic poses, weather and the actual clock or animation time.
- Compare one change at a time. Verify camera, framing, viewport, overlays, exposure, seed, weather and animation phase against the capture record. If the experiment changes a setting, name that variable. Scrub across fixed landmarks to catch misregistration. Equal pixel dimensions alone cannot establish alignment.
- Keep a source photograph, a changed camera or an unpaired animation sample as a single frame with a note. Never force a match by stretching one side. Preserve distinct pairs for separate passes, such as a flow correction followed by lighting work.
- Use concise English labels and notes. Explain where to look in the final handoff. For independent baseline review remove hints about defects and fixes.

## Build from the repository root

Use [the canopy manifest](../../../jungle/rebuild/reviews/wreck/comparison.json) to reproduce the [canopy review](../../../jungle/rebuild/WRECK.md#wing-flight-deck-and-vegetation). Choose a fresh output filename on repeat runs.

```sh
node .agents/skills/compare-scene/scripts/build.mjs jungle/rebuild/reviews/wreck/comparison.json /tmp/canopy-review.html
node .agents/skills/compare-scene/scripts/check.mjs /tmp/canopy-review.html
```

For another scene, write a JSON manifest next to the evidence. Use local PNG, JPEG or WebP stills. Relative paths resolve from the manifest directory. The minimal format is

```json
{
  "title": "Station doorway",
  "views": [
    {"label": "Porch · Rain", "before": "old/door.jpg", "after": "new/door.jpg"},
    {"label": "Side reference", "image": "side.png", "note": "Original photograph from the west."}
  ]
}
```

Each unique label selects either a pair or one image. Notes are optional. The [builder](scripts/build.mjs) uses Node without additional packages, embeds each distinct file once and refuses to overwrite an existing output. It includes the images themselves, so choose only evidence intended for the recipient. Keep capture metadata and source links with the review record. Prefer the compact manifest and curated evidence in version control. Generate the HTML in a delivery folder outside the source tree unless requested otherwise.

## Verify and deliver

The [checker](scripts/check.mjs) uses the repository's Playwright dependency and installed Chrome. Follow [the Chrome launch rules](../../../AGENTS.md#chrome-on-macos-in-codex) on the first launch. It opens the local file offline at desktop and mobile widths, visits each view, checks decoding, equal dimensions, overlay alignment, keyboard endpoints and split reset. A dimension error is reported when that view loads. Fix the source pair and rebuild. If Chrome is unavailable, state which checks remain unverified.

Inspect the result yourself. Drag across the focal detail, check Original and Revised individually, switch pairs at a noncentral split and confirm that single images have no divider. Confirm labels correspond to the pixels, captions fit and the original remains on the left. Deliver a direct link to the portable HTML, a short finding and any material limits. For a visual iteration also report the independent recheck and functional tests separately.

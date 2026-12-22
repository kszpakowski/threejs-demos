# Bridge component ratings · 0.19.0

This first review covers all five pending bridge parts, selected together from 61 unrated models. The [import ledger](../catalog/review/imports-0.16/README.md) defines each part’s boundaries. Ratings apply to default seed 42 exports. No geometry, budgets or prior ratings changed in this batch.

## Evidence

Compare the [silhouette and clay sheet](../catalog/review/bridge-0.19/shape-0.jpg) with the [reloaded GLBs](../catalog/review/bridge-0.19/sheet-0.jpg). The two visual reviewers inspected each full export and overlapping crops covering the upper and lower 55%, with the upper reviewer responsible for the shared boundary. The independent photographic vote counts twice. Add the two visual votes and Chrome technical points, divide by five and round once.

The [crossing references](../jungle/reference/study/crossing/README.md) establish the span and approaches. [Frame 04](../jungle/reference/study/crossing/supplied/frame-04.png) and [frame 05](../jungle/reference/study/crossing/supplied/frame-05.png) show the post heights, wrap positions and relative deck widths from opposite ends. They leave the undersides, knot paths and individual seam plants unresolved.

Chrome checks covered view-1 as a control, the approach in view-3 and both deck directions in views 4 and 5. The load action changed the frame at 450 and 1,100 ms. These checks do not measure motion at individual contacts. Four additional stills show the installed parts. Coordinates are in metres and the final number is vertical field of view in degrees.

| Detail | Eye | Target | FOV | Observation |
|---|---|---|---:|---|
| [Post](../catalog/review/bridge-0.19/view-1-detail.jpg) | −5.48, 6.45, −0.22 | −6, 6.18, −0.71 | 48 | Upper turns encircle the post below its flat cap. |
| [Seam](../catalog/review/bridge-0.19/view-3-detail.jpg) | −4.22, 5.38, −0.31 | −4.38, 4.99, −0.72 | 52 | Foliage overlaps the fastener row. The crown is difficult to separate from the bank. |
| [Side](../catalog/review/bridge-0.19/view-4-detail.jpg) | 0.51, 5.12, −2.14 | 0.1, 5.05, −0.7 | 55 | Hangers cross both rails and turn at the board ends. |
| [Underside](../catalog/review/bridge-0.19/view-5-detail.jpg) | 0.4, 4.12, −1.23 | 0.1, 4.55, −0.59 | 45 | The open hook in the isolated export wraps the thick bearer in place. |

## First ratings

| Model | Photo | Upper | Lower | Technical | Overall | Visible triangles |
|---|---:|---:|---:|---:|---:|---:|
| bridgePlank | 64 | 74 | 81 | 98 | 76 | 564 |
| bridgePost | 76 | 71 | 83 | 100 | 81 | 88 |
| postHitch | 58 | 73 | 80 | 95 | 73 | 2,592 |
| hanger | 62 | 76 | 79 | 95 | 75 | 2,298 |
| deckFern | 69 | 72 | 76 | 91 | 75 | 180 |

## Photographic review

The specialist inspected all five reloaded exports at a 32° field of view, looking at the center of the normalized bounds. P0, P1 and P2 use (yaw, pitch, distance) of (1.82, 0.53, 2.10), (−1.21, −0.57, 2.12) and (3.00, 0.19, 1.10). Angles are in radians. Live GLB inspection succeeded. The specialist used the saved installed captures after a live scene loading stall.

- **Plank** passes for overall shape. P2 shows diagonal bands running over the cut end. Look for end grain and hardware recessed into worn wood.
- **Post** passes for taper and height. P1 shows a polygonal foot. Vary staining around the shaft and break up the cut rim.
- **Lashing** has two recognizable turns and a tail. P2 exposes angular bends and stretched fibers. The installed turns look smoother at a distance. Check for continuous twist where the rope bends against the post.
- **Hanger** has two eyes and a clear lower hook at P0 and P1. The underside reveals an abrupt bend and short tip. Check that the cord follows a continuous curve under tension.
- **Fern** has a recognizable arch and serrations. P1 exposes flat leaflets meeting at a point. Look for varied folds, spacing and crown depth from below.

## Visual review

The upper reviewer orbited each catalog model from Home at 1,150 × 700, dragging from the canvas center by (+140, −95) then (−260, +190) CSS pixels. The higher view showed straight grain on the post cap, a blunt rope end and abrupt changes in frond planes. Live scene navigation succeeded but the capture timed out. Installed comparisons used the saved views.

The lower reviewer used a 1,080 × 600 viewport with a (+105, −65) drag from center. Low views confirmed the bevels, flat post base, stiff rope ends and paper-thin leaflets. View 4 loaded on retry but did not change framing on drag, so additional installed angles came from the recorded close-ups.

The largest visual spread was 12 points for the post. The lower reviewer credited the taper while the upper reviewer emphasized the cut cap. Both observations are visible, so both votes stand. The plank and post pass for overall shape. The two rope parts and fern pass only in part because their bends and crown lose depth at close range. The hanger touches the bearer but the fastening remains unverified. A reverse underside photograph, rear knot view and macros of the timber cuts and crown would settle those details. Additional image search was rate-limited. No exact rope construction or plant species is claimed.

## Compatibility with 0.18

The review used the 0.19 working tree. Re-exporting the same five defaults from 0.18 at commit 70393c7 produced byte-identical shape and shaded sheets. The ratings also apply to those 0.18 defaults.

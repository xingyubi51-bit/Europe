# Changes from Stained Glass → Medieval Figures

A custom style derived from Lemo-Opuscar's `stained-glass` (commit `439b98a`, 2026-12-30). The goal is to keep **only the medieval figure-drawing grammar** and render it as opaque matte tempera.

## Kept from Stained Glass

- The figure grammar of the `knight.js` / `dragon.js` rigs: elongated ~7.5-head proportions, oversized hands, small feet, simple profile silhouettes.
- The flat jewel palette — cobalt, ruby, gold, green, purple, olive, flesh, white, steel, sky, umber, amber.
- Thick dark contours where colour pieces meet (reinterpreted as a warm umber painted brush line).
- Brown grisaille modelling: tapered trace strokes, stipple matting, fold strokes with hooked ends, hatching, staggered arcs for mail.
- The face grammar: almond eyes, heavy upper lid, large dark pupil, brow flowing into the nose line, small mouth; four swappable expressions `resolute / fierce / wonder / gentle`.
- Rigid cut-out staging: figure parts on a simple 2D skeleton, poses held and swapped, expression swapped piecewise.
- Secular subject rule (no crosses, saints or halos).

## Changed

| Element | Stained Glass | Medieval Figures |
|---|---|---|
| Medium | translucent coloured glass in lead cames | opaque matte tempera / gouache on warm vellum or gessoed panel |
| Contour | near-black lead came, planar network, grey flange, solder blobs | warm dark-umber painted contour (`#2a1910`) around each figure part; no metal |
| Fill | glass body texture, streaks, edge aging, bubbles, specular glints | flat opaque pigment with slight hand-mixed variation (±5–8 %) |
| Highlights | scraped-through highlights from the mat | thin opaque lighter-tint strokes painted beside folds |
| Ground | dark stone hall, window, tracery, iron bars; or leaded quarry lattice | flat warm parchment `#e7d3af` (or one flat matte colour field / hand-painted diaper), no lattice or architecture frame |
| Light | backlight as clock; lit/unlit panes; tone mapping; bloom; shafts; colour patches on floor; cast light | **none** — evenly lit scanned-page presentation; only painted brown shading |
| Motion | cracked and re-leaded glass, light-swept reveals | rigid painted cut-out pose swaps, page-like wipes, no morphing, no glow |
| Sound | organ, bells, glass tinkles, cathedral reverb | secular medieval instruments (recorder, harp, lute, psaltery, hurdy-gurdy, tabor), dry small-room mix |
| Engine | WebGL2 glass compositor + window/light scene | Canvas 2D matte `Pass` (`starter/medieval-core.js`); original window/glass scene code not used |

## Removed entirely

- `comp.js` glass surface/transmittance/lighting compositor and all WebGL glass shading.
- `window.js`, window frames, lancets, rose window, stone wall, iron saddle bars, tracery.
- Luminous effects: backlight, transmitted glow, bloom, light shafts, dust motes, floor projection, bright/dark day cycle.
- Lead network as material (grey flange/highlight, solder, planar lattice), glass streaks/bubbles/edge aging, leaded lozenge quarry background.
- Story, characters, shots, music, voices and sound of the original demo film. Only the reusable drawing helpers and rig geometry are retained (MIT code; see credits).

## Code-level deltas in `starter/`

- `medieval-core.js`: copied/adapted from `styles/stained-glass/demo/glass.js`; exports the same helper names (`COL`, `INK`, `MAT`, `smooth`, `poly`, `circle`, `ellipse`, `brush`, `line`) and a `Pass` class with the same `piece(path, colour, options)` / `lead` / `solder` / `setTransform` call surface.
  - Removed `makeTex` glass-streak texture, edge aging, lead flange highlight, WebGL `mode` logic.
  - Added warm umber `CONTOUR`, opaque fill variation, and painting of `o.paint` directly on the single Canvas 2D context.
  - `solder()` is a small dark umber dot, not a metallic solder blob.
- `knight.js`, `dragon.js`: verbatim geometry and FK code from the original demo except the import path now points to `medieval-core.js`.
- `main.js`: new model-sheet layout on warm parchment. It is a technical style sample, not a copy of the original film's compositions.

## Attribution & licences

- Upstream style text and docs: Lemo-Opuscar, CC BY-NC 4.0. This adaptation keeps attribution and shares the style documentation under CC BY-NC 4.0.
- Upstream demo code (`glass.js`, `knight.js`, `dragon.js`): MIT. Original MIT licence text is preserved at `lemo-library/LICENSES/MIT.txt` and `lemo-library/LICENSE`.
- Upstream reference stills/poster: CC BY 4.0. See `references/REFERENCE-NOTES.md` and `lemo-library/LICENSES/CC-BY-4.0.txt`.
- Our new model-sheet render (`references/expected-model-sheet.jpg`) was produced with the adapted code and is a style sample only.

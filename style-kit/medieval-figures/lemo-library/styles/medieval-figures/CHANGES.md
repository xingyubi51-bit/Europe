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
| Medium | translucent coloured glass in lead cames | opaque matte tempera / gouache on warm vellum, gessoed panel, or a normal painted scene |
| Contour | near-black lead came, planar network, grey flange, solder blobs | warm dark-umber painted contour (`#2a1910`) around each figure part; no metal |
| Fill | glass body texture, streaks, edge aging, bubbles, specular glints | flat opaque pigment with slight hand-mixed variation (±5–8 %) |
| Highlights | scraped-through highlights from the mat | thin opaque lighter-tint strokes painted beside folds |
| Picture structure | the whole picture is a wall of leaded stained-glass panes | a normal painting: figures in a room, hall, street, field or on a plain ground. No window/mirror framing of the whole image, no lead grid across the canvas |
| Ground / background | dark stone hall with tracery and iron bars; or leaded quarry lattice | plain warm parchment (`#e7d3af`) only for cards/model sheets; **narrative scenes use a fully painted, detailed medieval environment** — masonry, timber beams, plank floor, wainscot, curtains, tapestry, rug, shelves, tableware, furniture and props, all in matte tempera with umber contour and brown grisaille, one value-step quieter than the figures. Ordinary window/goblet/glass props are allowed when the scene calls for them |
| Background density | every inch of the picture is glass texture, lead lattice and light | structured, layered detail across the whole setting (architecture → furnishings → furniture → tableware → small props); no blank walls, single colour blocks or blurred backdrops in story scenes; background still lower-contrast than figures |
| Light | backlight as clock; lit/unlit panes; tone mapping; bloom; shafts; colour patches on floor; cast light | no transmitted-light show, no day-to-night light sweep, no bloom/shafts/colour patches; simple matte painted shading and simple ground marks are fine |
| Motion | cracked and re-leaded glass, light-swept reveals | rigid painted cut-out pose swaps, page-like wipes, no morphing, no glow |
| Sound | organ, bells, glass tinkles, cathedral reverb | secular medieval instruments (recorder, harp, lute, psaltery, hurdy-gurdy, tabor), dry small-room mix |
| Engine | WebGL2 glass compositor + window/light scene | Canvas 2D matte `Pass` (`starter/medieval-core.js`) for figures, props, rooms and ordinary glass objects; original glass compositor/light scene code not used |

## Removed entirely

- `comp.js` glass surface/transmittance/lighting compositor and all WebGL glass shading.
- The "whole picture is a leaded stained-glass window" device: window-as-frame composition, `window.js` tracery/lancet/rose gallery, stone-hall light diorama, iron saddle bars across the picture.
- Luminous effects: backlight, transmitted glow, bloom, light shafts, dust motes, floor colour projection, bright/dark day cycle.
- Lead network as material (grey flange/highlight, solder, planar lattice), glass streaks/bubbles/edge aging, leaded lozenge quarry background.
- Story, characters, shots, music, voices and sound of the original demo film. Only the reusable drawing helpers and rig geometry are retained (MIT code; see credits).

## Code-level deltas in `starter/`

- `medieval-core.js`: copied/adapted from `styles/stained-glass/demo/glass.js`; exports the same helper names (`COL`, `INK`, `MAT`, `smooth`, `poly`, `circle`, `ellipse`, `brush`, `line`) and a `Pass` class with the same `piece(path, colour, options)` / `lead` / `solder` / `setTransform` call surface.
  - Removed `makeTex` glass-streak texture, edge aging, lead flange highlight, WebGL `mode` logic.
  - Added warm umber `CONTOUR`, opaque fill variation, and painting of `o.paint` directly on the single Canvas 2D context.
  - `solder()` is a small dark umber dot, not a metallic solder blob.
- `knight.js`, `dragon.js`: verbatim geometry and FK code from the original demo except the import path now points to `medieval-core.js`.
- `room.js`: new detailed sample interior painted in the matte tempera language — stone-block back wall, timber ceiling, perspective plank floor, wainscot, patterned rug, ordinary wooden-framed window with flat panes and red curtains, millefleurs tapestry, heraldic wall shield, dresser shelves with crockery/bottles, table with cloth/jug/glass goblet/bread/cheese/apples/unlit candlestick, barrel, bread basket, carved oak cupboard and two figures. It is the background-detail benchmark and proves ordinary glass props are allowed inside the room.
- `main.js`: model sheet layout on warm parchment, the detailed painted room scene (`?view=room`), the world-element sheet (`?view=world`) and the scene-prop sheet (`?view=props`). All are technical style samples, not copies of the original film's compositions. The room sample demonstrates that ordinary glass objects inside a scene are allowed — what is banned is the whole image being a glass window/mirror panel — and that backgrounds must be painted in full detail, not left blank.
- `references/expected-room-scene.jpg`: locally rendered still of the `room.js` sample (1920×1080) used as the background-detail / ordinary-glass-prop reference.

## World-element kit added

The starter now also ships reusable world elements in the same matte tempera / dark-umber contour / brown grisaille language, so later storyboards can pull flags, medieval buildings, farm animals and ordinary folk without switching style.

- `starter/world.js`: single entry point re-exporting `drawBanner`, `drawEmblem`, `drawBuilding`, `drawAnimal`, `drawCommoner`, `COMMONER_ROLES`, `COMMONER_POSE`, plus the scene-prop functions (`drawThrone`, `drawCoffin`, `drawWell`, `drawCart`, `drawMarketStall`, `drawTree`, `drawHaystack`, `drawCrown`).
- `starter/banners.js`: `drawBanner(g, x, y, w, h, opts)` — hanging banners (`style: 'hanging'`), pole flags (`'pole'`) and triangular pennants (`'pennant'`), with wooden rods/finials, cord loops, fringe tassels, static fold modelling, woven-thread texture and flat secular heraldic charges (`tower / sun / crown / key / lozenge`) and patterns (`lozenge / bars / chevron / split / roundels`). `drawEmblem` paints a standalone charge. No glass, metal sheen or glow.
- `starter/buildings.js`: `drawBuilding(g, kind, cx, groundY, scale, opts)` — `timberHouse`, `cottage`, `stoneTower`, `townGate`, `marketHall`, built from masonry courses, plaster, oak beams, plank doors, shuttered windows, tile/thatch roofs, chimneys, shields/flags and grass tufts. `townGate` paints a dirt road extending ~38 local units below its baseline.
- `starter/animals.js`: `drawAnimal(g, kind, cx, groundY, scale, opts)` — `chicken` (`hen / rooster`), `duck` (`duck / drake`), `goose`, `cow`, `sheep` (`cream / dark`), `pig` (`pink / spotted`); side profile, `opts.flip` mirrors; brown grisaille feathers, wool curls, hide patches and bristles.
- `starter/commoners.js`: `drawCommoner(g, cx, groundY, scale, opts)` — roles `peasant / farmer / housewife / artisan / merchant`; poses `stand / walkA / walkB / carry / work / kneel`; hats `hood / straw / scarf / cap / feather`; tools `pitchfork / hoe / staff / mallet / basket / jug / none`. Reuses `fk`, `EXPR` and the newly exported `faceGrisaille` from `knight.js`, so commoners share the same 7.5-head skeleton and face grammar as the knights. Pixel-coordinate API; `scale = 1` is about 370–400 px tall including headwear.
- `starter/knight.js`: no drawing change; `faceGrisaille` is now exported so the commoner rig can reuse the same almond-eye / heavy-lid face painting. `main.js` adds `drawWorldSheet()` behind `?view=world`.
- `references/expected-world-props.jpg`: locally rendered 1920×1080 world sheet (6 banners, 5 buildings, 6 animals, 5 commoners) — the visual reference for these elements. Render with:
  `node core/render/still.mjs ../starter 0 --q "view=world" --out ../references --prefix world_` (from `lemo-library/`).
- Documentation marks: `STYLE.md` §2 & §10, `PROMPTS.md` §4b, `README.md`, `references/REFERENCE-NOTES.md`, `lemo-library/styles/medieval-figures/DEMO.md` and `style.json` all updated to point at these modules and the reference sheet.

## Scene-prop kit added

A second reusable kit covers the furniture and village props that recur in storyboards, in the same matte tempera / dark-umber contour / brown grisaille language.

- `starter/props.js`: `drawThrone(g, cx, groundY, scale, opts)` (stone steps + crimson runner, carved back, tufted cushions, gold trim and spear finials), `drawCoffin(g, cx, groundY, scale, opts)` (`lid: 'closed' | 'open'`), `drawWell`, `drawCart` (`load: 'sacks' | 'hay' | 'none'`), `drawMarketStall` (striped awning, scalloped valance, fruit/cabbage/bread/jug), `drawTree` (`variant: 'oak' | 'autumn' | 'bare'`), `drawHaystack` (with leaning pitchfork) and `drawCrown(g, cx, cy, r, opts)`. All obey the flat opaque fill + brown grisaille linework + umber contour rule; no glass, gloss or modern objects.
- `starter/world.js`: now also re-exports all eight prop functions alongside the banners/buildings/animals/commoners.
- `starter/main.js`: adds `drawPropsSheet()` behind `?view=props`; the sheet has two rows and all item labels are kept clear of the border.
- `references/expected-props-sheet.jpg`: locally rendered 1920×1080 prop sheet (throne, closed/open coffin, well, sack cart, hay cart, market stall, oak, haystack, crown). Render with:
  `node core/render/still.mjs ../starter 0 --q "view=props" --out ../references --prefix props_` (from `lemo-library/`).
- Demo copies in `lemo-library/styles/medieval-figures/demo/` (`props.js`, `world.js`, `main.js`) and docs (`README.md`, `STYLE.md`, `PROMPTS.md`, `REFERENCE-NOTES.md`, `CHANGES.md`, `DEMO.md`, `style.json`, root `README.md`, `lemo-library/AGENTS.md`, `lemo-library/README.md`, `lemo-library/styles/README.md`) updated to match.

## Attribution & licences

- Upstream style text and docs: Lemo-Opuscar, CC BY-NC 4.0. This adaptation keeps attribution and shares the style documentation under CC BY-NC 4.0.
- Upstream demo code (`glass.js`, `knight.js`, `dragon.js`): MIT. Original MIT licence text is preserved at `lemo-library/LICENSES/MIT.txt` and `lemo-library/LICENSE`.
- Upstream reference stills/poster: CC BY 4.0. See `references/REFERENCE-NOTES.md` and `lemo-library/LICENSES/CC-BY-4.0.txt`.
- Our new model-sheet render (`references/expected-model-sheet.jpg`) was produced with the adapted code and is a style sample only.

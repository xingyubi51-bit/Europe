# Medieval Figures — Demo note

This style folder ships a **model sheet**, a **detailed room-scene sample** and a **world-element sheet** (`demo/index.html`) rather than a narrative demo film. All are technical style samples rendered with the matte Canvas 2D engine (`demo/main.js`, `demo/room.js`, `demo/world.js`, `demo/medieval-core.js`) using the rigid cut-out knight rig (`demo/knight.js`) adapted from Lemo-Opuscar's Stained Glass demo.

Read `STYLE.md` first. The model sheet demonstrates:

- warm vellum ground (`#e7d3af`) with static paper fibre and a hand-ruled umber border;
- flat matte jewel fills, warm dark-umber contour (`#2a1910`), brown grisaille matting, stipple, fold strokes and mail arcs;
- six held poses (`stand`, `walk·A`, `walk·B`, `guard`, `strike`, `kneel`);
- four swappable expressions (`resolute`, `fierce`, `wonder`, `gentle`);
- the twelve-colour palette.

The room scene (`?view=room`) demonstrates the required background density and ordinary glass props:

- a complete medieval stone-and-timber interior — coursed stone walls, timber ceiling beams, perspective plank floor, carved wainscot, woven geometric rug, patterned millefleurs tapestry, mounted heraldic shield, shelving with plates/jugs/bottles, draped table with cloth/jug/bread/cheese/apples/unlit candlestick, barrel, bread basket and carved oak cupboard;
- an ordinary wooden-framed window with matte grey-blue panes, a small flat painted landscape, red curtains with gold tiebacks — a scene prop, not a whole-image stained-glass treatment;
- a glass goblet on the table drawn as an opaque grey-blue prop with pale brush strokes;
- two figures staged in front of the detailed room.

The world-element sheet (`?view=world`) demonstrates the reusable world kit (`demo/world.js`, `demo/banners.js`, `demo/buildings.js`, `demo/animals.js`, `demo/commoners.js`):

- 6 cloth banners and heraldic charges — hanging banners, pole flags and a triangular pennant, with tower / crown / sun / key / lozenge charges and lozenge, bars, chevron, split and roundel fields;
- 5 medieval buildings — timber-framed house, thatched cottage, crenellated stone tower, twin-towered town gate and open-arched market hall;
- 6 farmyard animals — hen, green-headed drake, goose, cow, sheep and pig (all with `variant` and `flip` options);
- 5 commoners — farmer, housewife, artisan, merchant and walking peasant, sharing the knights' 7.5-head skeleton, almond eyes and brown grisaille faces;
- all painted in the same flat matte tempera, warm dark-umber contour and brown grisaille as the figures — no glass sheen, glow or 3D.

Render all three views from the `lemo-library` root:

```bash
node core/render/still.mjs styles/medieval-figures/demo 0
node core/render/still.mjs styles/medieval-figures/demo 0 --q "view=room" --out styles/medieval-figures/demo/stills-room --prefix room_
node core/render/still.mjs styles/medieval-figures/demo 0 --q "view=world" --out styles/medieval-figures/demo/stills-world --prefix world_
node core/render/video.mjs styles/medieval-figures/demo --fps 24 --workers 2
```

The original Stained Glass demo (`../stained-glass/demo/`) is kept only as reference source for the rig code and licence records. Do not reuse its window, glass compositor, lighting, story, shots, voices or music. Full credit and licence notes are in `../stained-glass/demo/CREDITS` and `lemo-library/LICENSES/`.

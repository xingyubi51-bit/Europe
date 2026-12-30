# Medieval Figures — Demo note

This style folder ships a **model sheet** and a **detailed room-scene sample** (`demo/index.html`) rather than a narrative demo film. Both are technical style samples rendered with the matte Canvas 2D engine (`demo/main.js`, `demo/room.js`, `demo/medieval-core.js`) using the rigid cut-out knight rig (`demo/knight.js`) adapted from Lemo-Opuscar's Stained Glass demo.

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

Render both from the `lemo-library` root:

```bash
node core/render/still.mjs styles/medieval-figures/demo 0
node core/render/still.mjs styles/medieval-figures/demo 0 --q "view=room" --out styles/medieval-figures/demo/stills-room --prefix room_
node core/render/video.mjs styles/medieval-figures/demo --fps 24 --workers 2
```

The original Stained Glass demo (`../stained-glass/demo/`) is kept only as reference source for the rig code and licence records. Do not reuse its window, glass compositor, lighting, story, shots, voices or music. Full credit and licence notes are in `../stained-glass/demo/CREDITS` and `lemo-library/LICENSES/`.

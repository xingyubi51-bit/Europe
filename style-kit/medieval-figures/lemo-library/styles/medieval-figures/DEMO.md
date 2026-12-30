# Medieval Figures — Demo note

This style folder ships a **model sheet** (`demo/index.html`) rather than a narrative demo film. It is a technical style sample rendered with the matte Canvas 2D engine (`demo/main.js` + `demo/medieval-core.js`) using the rigid cut-out knight rig (`demo/knight.js`) adapted from Lemo-Opuscar's Stained Glass demo.

Read `STYLE.md` first. The sample sheet demonstrates:

- warm vellum ground (`#e7d3af`) with static paper fibre and a hand-ruled umber border;
- flat matte jewel fills, warm dark-umber contour (`#2a1910`), brown grisaille matting, stipple, fold strokes and mail arcs;
- six held poses (`stand`, `walk·A`, `walk·B`, `guard`, `strike`, `kneel`);
- four swappable expressions (`resolute`, `fierce`, `wonder`, `gentle`);
- the twelve-colour palette.

Render it from the `lemo-library` root:

```bash
node core/render/still.mjs styles/medieval-figures/demo 0
node core/render/video.mjs styles/medieval-figures/demo --fps 24 --workers 2
```

The original Stained Glass demo (`../stained-glass/demo/`) is kept only as reference source for the rig code and licence records. Do not reuse its window, glass compositor, lighting, story, shots, voices or music. Full credit and licence notes are in `../stained-glass/demo/CREDITS` and `lemo-library/LICENSES/`.

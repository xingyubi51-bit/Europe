# Starter credits & licences

This starter is a matte-tempera adaptation of parts of **Lemo-Opuscar**, https://github.com/lemomo-ai/lemo-opuscar (baseline commit `439b98a`).

- `medieval-core.js` — adapted from `styles/stained-glass/demo/glass.js` (MIT). Drawing helpers (`smooth`, `poly`, `circle`, `ellipse`, `sampleCurve`, `brush`, `line`, palette colours) are retained; glass textures, lead highlights, WebGL compositing and all lighting/glass logic are removed. A Canvas 2D opaque `Pass` replaces the glass `Pass`.
- `knight.js`, `dragon.js` — geometry, FK rigs, poses and expression/feature definitions are taken verbatim from the Lemo-Opuscar Stained Glass demo (MIT); only the import path was changed to `./medieval-core.js`.
- `main.js`, `index.html` — new model-sheet page written for this kit, drawing the adapted rigs on a warm vellum ground.

Lemo-Opuscar's original MIT licence and third-party licence texts are preserved in `../lemo-library/LICENSE` and `../lemo-library/LICENSES/` (see `MIT.txt` for the demo code, `CC-BY-4.0.txt` for original stills/posters, `CC-BY-NC-4.0.txt` for style documentation).

The adapted sample image `../references/expected-model-sheet.jpg` is a style reference for this kit; it is not a frame, character design or story from the original Lemo-Opuscar demo film.

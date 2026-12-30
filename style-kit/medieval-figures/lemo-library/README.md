# Lemo-Opuscar runtime (trimmed for the Medieval Figures style)

This folder is a **trimmed copy** of [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) at commit `439b98a`, kept so the Medieval Figures style can be rendered to stills/video and scored/sounded without cloning the full 99-style library.

What is kept:

- `core/` — shared rendering, page, audio, TTS and helper tools (upstream MIT / per-file licences).
- `plugin/` — upstream setup script / skill note.
- `tools/` — asset fetch and helper scripts.
- `LICENSES/`, `LICENSE`, `REUSE.toml` — upstream licence records.
- `styles/_template/`, `styles/stained-glass/` — original reference source for the knight/dragon rigs; do not copy its glass scene or light effects.
- `styles/medieval-figures/` — **the style to use** (`STYLE.md`, `CHANGES.md`, `DEMO.md`, `style.json`, `demo/` model sheet + `?view=room` detailed room + `?view=world` banners/buildings/animals/commoners sheet + `?view=props` throne/coffin/well/cart/stall/tree/haystack/crown sheet).
- `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md`, `MY-STYLES.md`, `MAINTAINING.md` — upstream guides, with the style index trimmed to the two installed styles.
- `styles/README.md` — short index for this trimmed copy.

Quick start for the style:

```bash
cd style-kit/medieval-figures/lemo-library
npm install
# optional: point to an installed Chromium browser instead of downloading one
#   export PLAYWRIGHT_CHROME=/path/to/chrome   (Windows: $env:PLAYWRIGHT_CHROME="C:/.../msedge.exe")
node core/render/still.mjs styles/medieval-figures/demo 0
```

For Chinese guidance and the full style workflow, read `../README.md` and `../STYLE.md` first. Do not run `sh plugin/skills/lemo-opuscar/scripts/setup.sh` without `LEMO_OPUSCAR_HOME` set to this folder: otherwise it looks for `~/lemo-opuscar` or a git top-level named as the library. If you prefer the upstream setup script, run `LEMO_OPUSCAR_HOME="$PWD" sh plugin/skills/lemo-opuscar/scripts/setup.sh deps`.

Upstream project: https://github.com/lemomo-ai/lemo-opuscar

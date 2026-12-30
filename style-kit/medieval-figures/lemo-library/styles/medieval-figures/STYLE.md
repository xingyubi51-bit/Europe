# Medieval Figures — Style Prompt

Based on Stained Glass from Lemo-Opuscar (`styles/stained-glass`). Adapted for opaque matte tempera: keep the medieval figure drawing grammar, remove the glass, lead lattice, window and every trace of transmitted light.

> A flat hand-painted medieval world of stiff little people: jewel-coloured opaque tempera on warm vellum, enclosed in warm dark-umber contours and modelled only in brown grisaille. The page is evenly lit like a manuscript leaf — there is no glass, no window, no backlight and no glow.

> References (grammar only): the 12th–13th-century figure drawing distilled in Lemo-Opuscar's Stained Glass knight rig (long-limbed silhouette, oversized hands, mail arcs, grisaille faces); Romanesque mural and illuminated-manuscript figure style. Copy none of their characters, compositions, stories or music. The original Stained Glass style, demo film, rigs and images remain the work of Lemo-Opuscar.

## 1. Essence, and what it is not

- **Opaque painted figures on a flat page**, not translucent pieces. Each shape is a flat, matte jewel-coloured tempera fill bounded by a warm dark-umber brush contour; the contour replaces the lead came as a drawing line, never as a material.
- **Medieval little people**: roughly 7.5-head elongated figures, long limbs, small feet, oversized hands (~1.15×), calm profile faces with almond eyes and heavy upper lids, framed by mail coifs, hoods, crowns or wimples.
- **Brown grisaille does all the modelling**: tapered brown lines, soft stipple washes, fold strokes, hatched shadows, staggered mail arcs, opaque lighter-tint highlight strokes painted beside folds. No light model is used anywhere.
- **Rigid cut-out acting**: figures move by swapping held poses and expression pieces, like painted paper puppets on a flat board. One silhouette at a time, read clearly against the ground.
- **Secular**: no crosses, saints, halos or other devotional imagery; borrow the craft, not church subjects.
- **Not** stained glass, a leaded window, a mosaic, a lantern slide, a glass-texture filter, a 3D render, smooth vector clip-art, anime/cartoon, or a realistic historical illustration.

## 2. Materials & rendering

```
figure = opaque pigment fill (flat jewel colour, ±7 % hand-mixed unevenness)
       + brown grisaille (graded mat wash + stippled matting + fold / mail / hatch linework
                          + opaque lighter-tint fold highlights)
       + warm dark-umber contour (round joins, slightly organic width)
```

- **Ground**: warm vellum or gessoed wooden panel, `#e7d3af` ± a little static fibre/speckle/uneven wash. Flat, evenly lit as a scanned page. No vignette, no directional light, no depth of field, no glow.
- **Fills**: fully opaque, matte tempera / gouache. Flat local colour, never transparent and never glossy. No glass streaks, bubbles, refractive edge darkening, specular glints, bloom or halo. Pigment unevenness per shape stays subtle (±5–8 %).
- **Contour**: warm near-black umber (`#2a1910`), 5–6.5 px at a figure about 190 px high (scale with the figure; thinner on small details). Round joins/caps, slightly brush-drawn, not a mechanical vector stroke. It is a painted outline: no grey metal flange, no solder blobs, no lead network running across the background.
- **Grisaille**: translucent dark brown `rgba(44,26,12,.88)`.
  - *Mat*: soft graded brown wash inside the contour (edge matting `matW`) and a graded wash across a piece where a side is in painted shade (`shade`).
  - *Stipple*: fine mottled brown pattern over a garment/area (`wash`) for a matte tempera surface.
  - *Linework*: tapered `brush()` strokes for drapery folds (with hooked ends), `line()` for seams/stitches, `hatch()` for shadow hatching, repeated small staggered arcs for mail.
  - *Highlights*: thin strokes beside folds in a lighter opaque tint of the local colour (the matte replacement for scraped glass highlights). No white sheen, no rim light.
- **Mail**: staggered small arc rows in translucent brown (`sp ≈ 4.6–5.2`, line ~1.25), on steel-green `#a9b7b2` / `#8d9e9c`. Read as drawing, not metal shine.
- **Faces**: flesh `#d2a288`; darker flesh than seems natural. Almond eyes, heavy upper lid, thin lower lid, large dark pupil; brows flow into the nose line; small mouth; simple jaw and cheek lines. Four swappable expressions: `resolute`, `fierce`, `wonder`, `gentle`. Expression lives in brows and mouth; swap a face piece, never morph one face into another.
- **Hands**: deliberately large, simple mitten-like mass with three finger strokes and a thumb; hands carry gesture and are never hidden behind props.
- **Backgrounds**: plain parchment, a flat muted painted field, or a hand-painted heraldic / floral / star diaper pattern drawn with the same matte fills and umber contour. A flat painted wall or hanging cloth is allowed if a scene needs a place; keep it a flat mural panel with no perspective depth. No window frames, tracery, lancets, rose windows, glass-pane lattices or iron bars.
- **Shadows**: no cast light, no projected colour, no floor light patches, no beams. If a grounded figure needs an anchor, a small flat ochre mat mark or a ruled baseline is enough.

## 3. Colour logic

- **Two jewel hues carry the picture** (one deep, one hot), with three or four accents only as small touches. Start from the Lemo-Opuscar Stained Glass palette, unchanged in hue but always matte:
  `cobalt #1d3a9c`, `ruby #a8101c`, `gold #dc9a22`, `green #2f7f36`, `purple #632a63`, `olive #6b7a22`, `flesh #d2a288`, `white #cfdac6`, `steel #a9b7b2`, `sky #7fa2cf`, `brown #7a4e24`, `amber #ff9a2a`.
- **Warm vellum ground** (`#e7d3af`) is the default. A flat painted colour field (cobalt, deep ruby, olive, warm grey) may replace it when a chapter needs a stronger card; keep it one flat matte tone, never a glassy field or a patterned lead lattice.
- Flesh is darker than natural, greenish white used sparingly. Gold is opaque ochre-gold, not metallic; no specular highlight.
- **No light-driven colour**: do not tint the picture by time of day, do not multiply by sun colour, do not add warm/cool beams. If time passes, show it with a change of figure, prop, banner or flat background colour between panels, not with lighting.

## 4. Type & subtitles

- **Subtitles**: a simple parchment banderole or flat lower-third strip in warm ink, one or two lines, clear serif / humanist face at ≥ 30 px. Slight hand-cut edge allowed, but keep it flat and matte. Hold ≥ max(1.8 s, speech + 0.6 s). No glow, no emboss, no glass overlay.
- **Titles**: painted or hand-lettered Roman capitals in dark umber, or blackletter / humanist serif; flat gold-ochre allowed as a second ink. Slightly uneven baseline and width is fine. Never carved with light sweeping across it, never a glowing or gilded glass title.
- Chinese text: Songti / Noto Serif SC / ZCOOL XiaoWei at ≥ 30–32 px; pair with the same flat ink rules.

## 5. Motion quality

- **Poses hold and swap at 8–12 fps** like rigid painted cut-outs; no shape morphing, no skeletal smoothing between holds, no squash-and-stretch. Small stepped changes (2–3 poses) are enough for an idle or walk cycle.
- **Expression swaps piecewise** on a hold: face piece replaced in one step.
- **Camera and paper are steady on 24 fps**; pans, pushes and trucks move smoothly over the matte sheet. Nothing pulses or flickers like transmitted light.
- **Transitions**: hard cut, page-like wipe, sliding painted panel, or a prop crossing frame. No dissolve, no glow-fade, no light sweep, no crack/re-lead animation.
- **Holds are long**: a tableau can sit still for 2–4 s while the narrator speaks; let the audience read the silhouettes.

## 6. Camera grammar

A vocabulary, not a route. Opening and ending come from the topic.

| Move | Expresses | Can serve |
|---|---|---|
| Locked tableau on 2–6 figures | This is "now"; let the drawing carry it | a line being spoken; a decision; a comic stand-off |
| Slow lateral truck along a frieze of poses | A sequence or procession | a journey; a list of deeds; chapters |
| Slow push-in on a face medallion | Attention narrowing to one person | a reaction; a secret; a realization |
| Pull back from a single figure to the full painted page | The individual inside the larger story | a summary; aftermath; a twist |
| Vertical strip / stacked registers | A manuscript page read top to bottom | a timeline; cause and effect; a process |
| Cut between two flat panels (same composition, new pose or flat ground colour) | Before/after or two sides of an argument | rivalry; contrast; an accusation |
| Emblem / heraldic close-up | An idea made as a flat sign | a title; a faction; a theme |
| Map-tableau with little figures walking on a painted map | Travel or campaigns | a route; a siege; a journey |
| Repeated silhouette in ranks | A crowd or an institution | a court; an army; the peasants arrive |

Framing: figures large and fully readable; keep a clean silhouette against the ground. If a shot needs a crowd, use ranks at slightly varied scales rather than deep perspective. No lighting-driven transitions.

## 7. Sound palette

- **Instruments**: secular medieval colours — recorder, flute, harp, psaltery, lute, vielle, hurdy-gurdy drone, tabor / hand drum, frame drum, small bells. No church organ, no choir, no glass tinkles or shimmering light chimes.
- **Mode families**: medieval modes (Dorian, Mixolydian, Lydian), drones, open fifths, simple plucked and bowed lines; a bright pipe melody for comedy, a low hurdy-gurdy drone for menace.
- **Options**: a tabor pattern per step; a harp note per pose swap; one repeated pipe motif for a character; a drum hit on a punchline.
- **Foley**: dry and material-first — parchment rustle, quill scratch, cloth, wooden knock, footsteps on rushes or stone (soft, no reverb cave), sword ring dry, small crowd murmur. Nothing made of glass.
- **Silence**: a hard cut after a punchline, or one held harp note to close.
- **Mix**: warm and dry, small-room rather than cathedral reverb; music ducked ~9 dB under voice; −14 LUFS. **Voice**: an even, amused storyteller with a light comic timing.

## 8. Native moves

A menu; use the ones your story needs.

- **Pose-swap tableau.** One figure changes silhouette between held drawings while the camera stays fixed. *Fits:* a ruler's absurd decision; a knight's fall; a repeated routine.
- **Frieze progression.** A long horizontal line of poses read left to right like a mural strip. *Fits:* a journey; a battle sequence; a list of misdeeds.
- **Register page.** Two or three stacked flat panels on one parchment sheet, each one beat. *Fits:* a folk tale; a trial; a process.
- **Emblem reveal.** A flat shield, seal, coin or sun-device fills the frame as a heraldic title card. *Fits:* a title; a dynasty; a legal claim.
- **Painted map.** A flat medieval map with little figures planted on it and a dotted route. *Fits:* campaigns; wanderings; claims.
- **Crowd ranks.** Rows of similar little people with slight scale and colour variation; one figure out of line carries the joke. *Fits:* a court; an army; the mob.
- **Parchment cut-in.** A painted note, scroll or banner slides over the tableau with flat lettering. *Fits:* a quote; a law; a fake receipt.

## 9. Pitfalls of the medium

- **Glass residue leaking back in**: no transparency, no lead came with metallic flange, no diamond quarry lattice, no bubbles/streaks, no glow or bloom. The contour is a painted line, not a material object.
- **No light model**: no backlight, rim light, light shafts, floor colour patches, specular highlights or time-of-day tinting. Even illumination like a scanned manuscript page.
- **Not vector clip-art**: vary pigment slightly and keep tapered grisaille strokes, fold hooks, mail arcs and hand-contoured edges. Pure flat fills with uniform black strokes look like modern icon packs.
- **Not cute or anime**: keep the elongated medieval proportions, small mouth, heavy eyelid and brow-nose line. Do not enlarge eyes, shorten legs or round the face into a modern cartoon.
- **Not 3D/realistic**: no perspective floor, no cast shadows with soft gradients, no fabric sheen, no anatomical shading. Overlap flat pieces for depth.
- **No religious symbol drift**: keep it secular. No halos, crosses or saint iconography unless the topic itself explicitly depicts a church figure as a historical character — and even then, no devotional halo.
- **Do not over-fill**: large quiet parchment areas are part of the look. Avoid noisy textures or stippling everywhere.
- **Motion**: no smooth skeletal tweening or facial morphing. Swap held drawings; let the flat cut-out stiffness be the charm.

## 10. Engine

In this kit (`starter/`, also copied here as `demo/`):

- `medieval-core.js` — opaque matte Canvas 2D Pass adapted from Lemo-Opuscar's `styles/stained-glass/demo/glass.js` (MIT). It keeps `smooth`, `brush`, `line`, palette, grisaille wash and the `piece(path, colour, options)` signature; it removes glass textures, lead highlights, WebGL compositing and light.
- `knight.js`, `dragon.js` — the original rigid-piece FK rigs, re-pointed to `medieval-core.js`. Use them as the template for new characters/props: build parts as flat silhouettes, paint each part's mail/folds/face in brown grisaille, then animate by swapping held poses.
- `main.js` — model sheet demonstrating poses, four expressions and palette; render with Lemo-Opuscar's `core/render/still.mjs` or `video.mjs` (see kit `README.md`).
- `lemo-library/` — trimmed runtime copied from Lemo-Opuscar for rendering pages to stills/video and building soundtracks. Its original `styles/stained-glass/` demo is kept only as the reference source for the rig code; never copy its window scene, glass compositor, light shafts, story, shots or music.

If you build your own renderer instead, keep the formula in §2: flat opaque fill → brown grisaille → umber contour, on a flat parchment ground.

## 11. Variation space

You decide characters, props, panel structure, order, opening, ending, camera path and pacing. All far from the Lemo-Opuscar demo:

- Structures: **single portrait tableau** (one figure, one pose, long hold); **two-column debate** (two flat panels trade poses while a narrator referees); **frieze chronicle** (six poses across one page read left to right); **stacked register page** (three painted strips, one per beat); **heraldic card** (a shield/blazon reveals the theme, then opens onto figures).
- Openings: **a flat emblem fills the frame** then pulls back to the figure holding it; **a frieze already mid-action** with the narrator catching up; **a quiet parchment ground** where one small figure walks in from the edge pose by pose.
- Endings: **freeze on the most ridiculous pose** and hold; **pull back to the full painted sheet** with all characters in their final places; **a closing emblem or banner** stamped flat over the ground.

---

Style text adapted from Lemo-Opuscar's Stained Glass (`styles/stained-glass/STYLE.md`, CC BY-NC 4.0); see `CHANGES.md` for the exact deltas. Starter rigs and drawing helpers: Lemo-Opuscar demo code (MIT); reference stills: CC BY 4.0. See `lemo-library/LICENSE` and `lemo-library/LICENSES/`.
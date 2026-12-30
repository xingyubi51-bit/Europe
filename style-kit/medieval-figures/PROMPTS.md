# Medieval Figures — Image & Video Prompts

Use these prompts with any image generator (or hand them to a human illustrator). `STYLE.md` is the full rulebook; these are ready-to-paste prompts distilled from it.

**First attach `references/expected-model-sheet.jpg` as style reference** if your generator supports image references. Attach `references/original-knight-detail.jpg` only as secondary figure detail if needed — and keep the ban list in the prompt strong, because that crop contains lead, a window and light streaks.

---

## 1. Universal English prompt (single figure / tableau)

```
A flat hand-painted medieval illustration in opaque matte tempera on warm cream vellum (#e7d3af).

STYLE: Faithful to 12th–13th-century medieval European figure drawing — stiff, elongated little people, about 7.5 heads tall, long limbs, small feet, oversized hands, shown in clear side-profile or three-quarter silhouette like painted cut-outs on a flat page. Every figure part is a flat, fully opaque jewel-coloured tempera fill (cobalt blue, ruby red, ochre gold, emerald green, murrey purple, olive, warm flesh #d2a288) enclosed by a thick, slightly hand-drawn warm dark-umber contour (#2a1910) with round joins. Interior modelling is ONLY brown grisaille linework on top of the flat colour: tapered brown strokes for drapery folds with small hooked ends, fine stippled matte wash, diagonal hatching, staggered tiny arcs for chainmail, soft brown edge shading. Highlights are thin opaque lighter-tint strokes painted beside folds, never glossy. Faces are calm and simple: almond eyes with a heavy upper lid, large dark pupil, brow line flowing into the nose, small mouth, faint cheek and jaw lines. Clothes and props are real medieval European (12th–13th century) shapes: mail coif, hood or simple crown, tunic/surcoat, cloak, mantle, belt, boots, heater shield with a flat heraldic device, plain sword.

SCENE: {{SUBJECT AND ACTION IN ONE OR TWO SENTENCES}}. {{BACKGROUND: plain warm parchment left open around the figure / one flat matte painted field of [colour] / a small flat hand-painted heraldic diaper}}. Evenly lit like a scanned manuscript page. Flat picture plane, no perspective depth; overlap flat shapes for depth.

Secular medieval story, no religious imagery.
```

## 2. 中文提示词（单人物 / 小场景，可直接粘贴）

```
一幅仿中世纪欧洲人物手绘插画，画在温暖奶油色羊皮纸（#e7d3af）上的不透明哑光蛋彩画 / 水粉画。

画风：严格采用12–13世纪中世纪欧洲人物画法——人物呆板、修长，约7.5头身，长手脚、小脚、大手大脚；正面或侧面清晰剪影，像平面纸偶一样摆在画面上。每一块人物/衣物都是完全不透明的平涂宝石色块（钴蓝、朱红、赭金、翠绿、紫红、橄榄绿、暖肉色#d2a288），外面包一圈略带手绘感的深棕近黑粗轮廓线（#2a1910），线端圆润。色块内部的明暗只用棕褐色细线（grisaille）：由粗变细的衣褶弧线、褶尾小钩、细密点染、斜排线、锁子甲上一圈圈错位小圆弧、边缘淡棕晕染；高光只在衣褶旁用同色系更亮的不透明薄笔画出，不反光、不油亮。脸是憨直的中世纪画法：杏仁眼、上眼睑线重、大黑瞳孔、眉线连着鼻梁、小嘴、简单的面颊和下颌线。服饰道具是真实的中世纪欧洲样式（锁子甲头巾、兜帽、简易王冠、外袍、披风、腰带、皮鞋、鸢形盾牌上的平涂纹章、朴素长剑）。

内容：{{人物、动作、情绪，1–2句}}。背景：{{大面积留白的暖羊皮纸底色 / 一整块平涂的[颜色]色场 / 少量平涂手绘纹章小花纹}}。整张画像扫描的中世纪手抄本页面一样均匀受光，平面构图，不追求透视纵深，靠前后叠放的平面色块表现层次。世俗题材，无宗教符号。
```

## 3. Mandatory negative prompt / 必须避开

Use as the negative prompt if supported; otherwise append the sentence “Do NOT include: …” to the prompt.

```
stained glass, leaded glass, lead cames, lead lattice, glass panes, glass texture, translucent, transparency, light passing through, window frame, lancet window, rose window, gothic tracery, iron bars, brick wall, dark stone hall, backlight, backlit, glowing, glow, bloom, halo, light rays, light shafts, dust motes, colored light patches on floor, projected light, cast shadow, directional lighting, specular highlight, glossy, metallic shine, 3D render, CGI, realistic, photo, anime, chibi, cute modern cartoon, big anime eyes, smooth airbrush gradient, neon, HDR, lens flare, watermark, text, religious cross, saint halo
```

中文（如工具不支持负面提示词，可加在正文末尾）：

```
禁止出现：彩色玻璃、教堂花窗、尖拱窗、圆窗、铅条、铅条网格、玻璃反光、玻璃半透明、透光、逆光、发光、光晕、光束、光斑、地上的彩色投影、教堂暗厅、铁栏杆、玻璃气泡、3D渲染、写实照片、现代卡通、日系萌系、大眼睛、网面渐变、金属高光、霓虹、HDR、水印、十字架、圣像光环。
```

## 4. Character / expression / pose sheet (optional)

```
A model sheet on a plain warm parchment background (#e7d3af), flat evenly lit. Same medieval character repeated:
ROW 1 — six held poses at the same scale standing on a ruled baseline: standing with sword lowered, walking stride A, walking stride B, shield raised in guard, overhead strike, kneeling with sword on the ground.
ROW 2 — four framed head close-ups of the same character showing four expressions: resolute, fierce, wonder, gentle.
ROW 3 — twelve small flat painted colour swatches with hand-lettered labels in brown ink: cobalt, ruby, gold, green, purple, olive, flesh, white, steel, sky, umber, amber.
Opaque matte tempera on vellum, flat jewel fills, thick warm dark-umber contour with round joins, brown grisaille folds and mail arcs, almond eyes with heavy upper lid, brow flowing into the nose. No glass, no lead lattice, no window, no light effects, no gradients, no 3D.
```

## 5. If the generator allows image-to-image / reference

1. Reference image: `references/expected-model-sheet.jpg` (primary style). If the model follows layout too literally, crop or lower reference weight, and keep the written prompt strong.
2. Ask for **one figure or 2–3 figures on plain parchment** first; judge style correctness before making complex scenes.
3. For multiple beats with the same character, reuse the first accepted image as a character reference and only change the pose/action line in the prompt. Expect to generate 2–4 candidates per beat.
4. Keep all frames 16:9 (1920×1080 or proportional) if they will be cut into a video; keep feet/silhouette inside frame with ~8 % margin.

## 6. Image-to-video / animation prompt

Use only if you animate generated stills with an image-to-video tool. Prefer animating existing stills over text-to-video, and prefer **very restrained** motion matching the cut-out grammar.

English:

```
Rigid medieval painted cut-out animation on a flat parchment page. Figures hold their poses and swap between two or three held drawings with a slight stepped rhythm (8–12 fps feel); no smooth morphing, no squash-and-stretch. Slow, steady 2D camera push or lateral pan at 24 fps across the flat illustration. Keep the matte tempera texture, warm umber contours and brown grisaille exactly as drawn. Even flat illumination the whole time: no flicker, no glow, no bloom, no light sweep, no firelight, no shadows moving, no glass effects, no 3D parallax, no background change. Preserve every shape and colour.
```

中文：

```
平面羊皮纸上的中世纪手绘人物定格动画：人物保持姿势，像纸偶一样在2–3个固定姿势之间生硬切换（8–12帧的顿挫感），不要平滑变形、不要挤压拉伸。镜头以24帧平稳地缓慢推近或横向平移，画面保持哑光蛋彩、深棕轮廓和棕色细线不变。全程均匀平光：不要闪烁、不要发光、不要光晕、不要光影扫过、不要火光、不要移动的阴影、不要玻璃效果、不要3D视差、不要背景变化。
```

Negative for video: `morphing, smooth skeletal animation, facial morph, 3D turn, camera orbit, light ray, glow pulse, flicker, firelight, reflections, glass, dissolve, glitch, extra fingers`.

## 7. Consistency checks before accepting an image

- [ ] Does a glassy / transparent / backlit look sneak in? Regenerate or increase negative prompt weight.
- [ ] Is there any diamond lattice, lead line across the background, or window frame? Remove.
- [ ] Are the fills flat matte jewel colours, with brown grisaille folds/mail — not soft airbrush shading?
- [ ] Are the eyes almond-shaped with heavy upper lids (not big round anime eyes)? Is the body elongated with big hands and small feet?
- [ ] Is the ground flat warm parchment or one flat matte field, evenly lit, with no cast light?
- [ ] Does the costume read as 12th–13th c. medieval Europe, secular (no halo/cross)?

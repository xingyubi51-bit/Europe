# Medieval Figures · 中世纪人物画风格工具包

从 [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) 的 `stained-glass`（彩色玻璃窗）风格里，**只抽取“中世纪小人”的人物画法**，改成不透明哑光蛋彩画：保留修长比例、粗深色轮廓、平涂宝石色、棕色细线衣褶、锁子甲小圆弧、杏仁眼和四套可替换表情；**彻底去掉彩色玻璃、花窗、铅条网格、教堂暗厅、逆光、光斑、光束、明暗变化**。

目标：让另一个 AI 看完这份资料，就能直接按统一画风生成插图、角色设定或视频画面。

---

## 先看这两张图

| 图 | 用途 |
| --- | --- |
| `references/expected-model-sheet.jpg` | **目标效果样张**：羊皮纸底、6 个姿势、4 个表情、配色板。直接拿它当风格参考。 |
| `references/original-knight-detail.jpg` | 原版人物细节参考。**只看骑士的画法**：锁甲、大手掌、轮廓、脸、衣褶；不要学画面里的铁条、铅条、玻璃纹理和亮光。 |

另外两张 `original-stained-glass-styleframe.jpg` / `original-stained-glass-poster.jpg` 是原玻璃窗风格存档，`references/REFERENCE-NOTES.md` 里明确写了哪些要忽略。

---

## 给另一个 AI 的一键启动语（可直接复制）

> 请先读 `style-kit/medieval-figures/STYLE.md` 和 `PROMPTS.md`，再看 `references/expected-model-sheet.jpg`（目标画风）和 `references/REFERENCE-NOTES.md`（哪些不能学）。只保留其中世纪欧洲小人画法（修长7.5头身、大手小脚、深棕粗轮廓、平涂哑光宝石色、棕色细线衣褶/锁甲、杏仁眼重上睑、四套表情），**不要任何玻璃、花窗、铅条、窗框、背光、光束、光斑、发光、明暗变化**。然后按下面的选题出图 / 出片：……

---

## 目录内容

```
style-kit/medieval-figures/
├── README.md                 ← 本文件（中文使用说明）
├── STYLE.md                  ← 风格规范全文（11 节，另一 AI 的规则源头）
├── CHANGES.md                ← 相对原始 stained-glass 改了/删了什么
├── PROMPTS.md                ← 可直接粘贴的中英文生图提示词 + 负面词 + 图生视频提示词
├── style.json                ← 风格元数据（based_on: stained-glass）
├── references/
│   ├── expected-model-sheet.jpg              ← 本地新渲染的目标样张
│   ├── original-knight-detail.jpg            ← 原版骑士特写（只学画法）
│   ├── original-stained-glass-styleframe.jpg ← 原版花窗剧照（仅存档）
│   ├── original-stained-glass-poster.jpg     ← 原版暗厅+花窗海报（反面提醒：不要学）
│   └── REFERENCE-NOTES.md                    ← 每张图看什么、忽略什么
├── starter/                  ← 可直接运行的 Canvas2D 哑光渲染 starter（模型样张）
│   ├── index.html
│   ├── main.js               ← 6 姿势 + 4 表情 + 色板；可照抄成自己的画面
│   ├── medieval-core.js      ← 哑光蛋彩 Pass（从 glass.js 改造）
│   ├── knight.js / dragon.js ← 原版刚性纸偶骨架（只换了 import）
│   └── CREDITS.md
└── lemo-library/             ← 从 Lemo-Opuscar 精简出来的出片工具链（含 core/、plugin/、stained-glass 参考、许可证）
    └── styles/medieval-figures/  ← 把上面的规范与 starter 复制进来，方便 lemo 命令直接调用
```

---

## 给另一个 AI 的两种用法

### 用法 A：直接生图（最简单，推荐先试）

1. 读 `STYLE.md` + `PROMPTS.md`。
2. 把 `references/expected-model-sheet.jpg` 作为风格参考图传给生图模型（有图生图 / reference 能力时）。
3. 用 `PROMPTS.md` 第 1 节（英文）或第 2 节（中文）模板，把 `{{人物、动作、情绪}}` 和 `{{背景}}` 换掉。
4. 把第 3 节的负面词整段带上（尤其在参考图里带了原版花窗图时）。
5. 按 `PROMPTS.md` 第 7 节和 `STYLE.md` 第 9 节验收：
   - 无玻璃/花窗/铅条/窗框
   - 无逆光/发光/光晕/光束/地面光斑/玻璃透视
   - 平涂哑光宝石色块 + 深棕粗轮廓 + 棕色细线衣褶与锁甲
   - 修长比例、大手、杏仁眼、重上眼睑、小嘴；不是日系大眼或写实 3D
6. 多做两个候选，择优；同一角色连续画面复用第一张通过验收的图作为角色参考。

**分镜批次建议**：先出 1 张单人站姿测试风格 → 通过后再出 6–8 个关键动作/表情 → 同一角色保持背景为纯羊皮纸色方便后期抠像/叠层。

### 用法 B：用代码稳定出图 / 出视频（Lemo-Opuscar 精简运行时）

本工具包内置了精简后的 `lemo-library/`，并已把 `starter/` 复制为 **`lemo-library/styles/medieval-figures/demo/`**，可以直接渲染样张并改造成自己的片子。

依赖：Node 20+、ffmpeg 7+、Python 3.11+（仅非核心工具需要）。首次安装（在 `style-kit/medieval-figures/lemo-library` 目录里）：

```bash
npm install
# 如果机器已装有 Chrome / Edge，可直接指定它，省去下载浏览器：
#   Windows PowerShell: $env:PLAYWRIGHT_CHROME="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
# 否则用：
node node_modules/playwright-core/cli.js install chromium-headless-shell

# 渲染样张：
node core/render/still.mjs styles/medieval-figures/demo 0
# 默认输出 styles/medieval-figures/demo/stills/t_0.jpg

# 渲染成短视频（静态样张 3 秒）：
node core/render/video.mjs styles/medieval-figures/demo --fps 24 --workers 2
```

**改造成自己的片子**：

- 复制 `starter/` 到自己的项目目录（如 `films/我的选题/`），修改 `main.js` / `index.html`。
- 页面约定：`window.READY = true`、`window.render(t)`、`window.DUR`（秒）。用 Lemo 的 `core/render/still.mjs` / `video.mjs` 渲染。
- 人物用 `drawKnight(P, base, pose, options)`；`pose` 来自 `knight.js` 的 `POSE`（`stand / walkA / walkB / guard / strike / blow / kneel / raise`），通过 `{ ...POSE.walkA, face:'fierce', ... }` 改表情和局部角度。新角色可以照 `knight.js` 的结构另写：用 `smooth()` 画各部件剪影，`P.piece(path, COL.xxx, { paint: g => ... })` 里用 `brush / line / folds / mail` 画棕色细线。
- 表情只做整块替换（`face: 'resolute' | 'fierce' | 'wonder' | 'gentle'`），不要做五官形变。
- 动画：保持 8–12fps 的“换姿势”节奏，不要把肢体做平滑补间；镜头可 24fps 慢推/慢横移。
- 需要更完整的出片流程（音乐、录音、字幕、合成）时，按 `lemo-library/AGENTS.md`、`DIRECTOR.md`、`TECHNIQUE.md`、`core/README.md` 操作；但**只使用 `medieval-figures` 风格，不要照搬 `stained-glass` 的窗、玻璃合成器和光照场景**。

---

## 风格核心速查

**保留（必须像）**
- 约 7.5 头身，身形修长，大手（~1.15×），小脚，侧面/三分之二身，像纸偶剪影。
- 每个色块：不透明平涂宝石色 → 棕色细线衣褶/排线/锁甲小圆弧/点染 → 深棕粗轮廓线（圆转连接，手绘感）。
- 脸：杏仁眼、重上眼线、大黑瞳孔、眉线连鼻梁、小嘴、淡腮线和下颌线；四套表情：`resolute` 坚毅 / `fierce` 凶悍 / `wonder` 惊奇 / `gentle` 温和。
- 主色：`cobalt #1d3a9c`、`ruby #a8101c`、`gold #dc9a22`、`green #2f7f36`、`purple #632a63`、`olive #6b7a22`、`flesh #d2a288`、`white #cfdac6`、`steel #a9b7b2`、`sky #7fa2cf`、`brown #7a4e24`、`amber #ff9a2a`。
- 背景默认：暖羊皮纸 `#e7d3af`，平涂、均匀受光、可有很淡的纸纤维/斑点。

**必须去掉（出现即打回）**
- 彩色玻璃材质、半透明、透光、玻璃气泡/条纹/反光、铅条网格、铅条金属亮边、焊点、玻璃碎裂纹。
- 尖拱窗、圆花窗、窗框、石墙、铁栏杆、教堂暗厅。
- 逆光、辉光/bloom、光晕、光束、灰尘光柱、地面彩色光斑投影、聚光灯、随时间变化的日光/火光、金属高光。
- 3D 透视、写实光影、柔滑渐变阴影、日系大眼、现代简笔卡通风、细黑矢量描边。
- 动画里：平滑补间、五官融化变形、镜头旋转 3D、发光闪烁。

---

## 许可与署名

- 风格规范与文档来源：Lemo-Opuscar `styles/stained-glass`（Markdown 文档 CC BY-NC 4.0），本工具包已保留署名和改动说明（`CHANGES.md`），规范文本继续按 CC BY-NC 4.0 共享。
- demo 代码（`glass.js` / `knight.js` / `dragon.js`）为 MIT；许可证文本保留在 `lemo-library/LICENSE` 与 `lemo-library/LICENSES/`。
- 原版参考剧照/海报为 CC BY 4.0；出处与许可说明见 `references/REFERENCE-NOTES.md`。
- 自己用本风格新创作的作品无需署名 Lemo-Opuscar，也不含其 demo 角色/剧情/音乐；但请勿把原版 demo 的角色、故事镜头当原创成果。

上游仓库：https://github.com/lemomo-ai/lemo-opuscar （克隆基线 commit `439b98a`）。

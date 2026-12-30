# Medieval Figures · 中世纪人物画风格工具包

从 [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) 的 `stained-glass`（彩色玻璃窗）风格里，**只抽取“中世纪小人”的人物画法**，改成普通的不透明哑光蛋彩插画：保留修长比例、粗深色轮廓、平涂宝石色、棕色细线衣褶、锁子甲小圆弧、杏仁眼和四套可替换表情。

**不禁止普通场景和有玻璃物件的房间**：不要的是“整幅画都做成彩色玻璃花窗 / 铅条拼板 / 镜子里的画”这种样式，以及逆光、发光、光斑、光束、明暗扫动这些玻璃光效。人物可以正常待在一间屋子、城堡、街道或野外；房间里画一扇普通玻璃窗、桌上画一只玻璃杯，都可以，只要它们只是用同一种哑光蛋彩画法画出来的普通道具。

**背景也要精细，不是只精画人物**：正式叙事画面必须把整间屋子或整片环境画完整、画细——墙面石缝、木梁、地板木纹、护墙板、窗帘褶皱、挂毯纹样、地毯边饰、家具、架子上的瓶罐、桌上的陶壶面包奶酪、木桶篮子等，都用同一套哑光蛋彩、深棕轮廓和棕色细线逐层画出来；背景颜色略灰、略低对比，细节丰富但不抢人物。纯羊皮纸留白只用于人物设定页、单人肖像或纹章章节卡，不能拿来做故事场景的懒人背景。

**世界元素和场景道具也已备齐并放进仓库（旗子 / 建筑 / 家禽家畜 / 平民 / 王座 / 石棺 / 水井 / 推车 / 摊位 / 树 / 草垛 / 王冠）**：`starter/world.js` 统一导出 `drawBanner`（含 `drawEmblem`）、`drawBuilding`、`drawAnimal`、`drawCommoner` 以及 `drawThrone / drawCoffin / drawWell / drawCart / drawMarketStall / drawTree / drawHaystack / drawCrown`，样张见 `references/expected-world-props.jpg` 与 `references/expected-props-sheet.jpg`。所有元素和人物共用同一套哑光蛋彩平涂、深棕粗轮廓（`#2a1910`）与棕色细线 grisaille：旗子是**哑光布面 + 木杆 + 流苏 + 平涂纹章**（不是玻璃、不是金属反光），建筑是木筋房 / 茅草农舍 / 石塔 / 城门 / 集市厅，动物是母鸡、绿头鸭、鹅、奶牛、绵羊、猪，平民是同一套 7.5 头身骨架的农夫 / 农妇 / 工匠 / 商人 / 步行平民。道具沿用同一套平涂哑光蛋彩、深棕轮廓与棕色细线：王座是雕花木架 + 红垫 + 金边，石棺是灰石雕拱 + 可开盖，水井是石砌井圈 + 红瓦小顶 + 木桶，推车可装麻袋或干草，集市摊有红白条纹布篷和蔬果面包，树有橡树/秋色/枯树变体，草垛带草叉，王冠是平涂金冠。做扩写、写分镜或出图时，可直接取用这些模块，或把样张当作世界元素与道具的画风参考。

目标：让另一个 AI 看完这份资料，就能直接按统一画风生成插图、角色设定或视频画面。

---

## 先看这四张图

| 图 | 用途 |
| --- | --- |
| `references/expected-model-sheet.jpg` | **人物画法目标样张**：羊皮纸底、6 个姿势、4 个表情、配色板。主要参考人物的画法；羊皮纸底只是设定页的底板，正式画面可以放到房间/街道/野外。 |
| `references/expected-room-scene.jpg` | **精细室内场景示例**：两个中世纪人物在石木结构屋子里，整间房画满细节——石砌墙面与灰缝、粗木天花梁、透视木地板、护墙板、编织地毯、带花纹挂毯、摆满瓶罐盘子的木架、铺桌布的餐桌（陶壶、玻璃杯、面包、奶酪、苹果）、木桶、面包篮、橡木柜、窗帘和普通木框玻璃窗。用来对照“背景要多细、房间里的普通窗户/杯子怎么画”，整幅画仍是普通哑光蛋彩插画，不是把整张画做成花窗。 |
| `references/expected-world-props.jpg` | **世界元素样张（旗子 / 建筑 / 动物 / 平民）**：6 面旗与纹章（挂旗、杆旗、三角旗；塔 / 王冠 / 太阳 / 钥匙 / 菱形纹）、5 栋中世纪建筑（木筋房、茅草农舍、石塔、城门、集市厅）、6 只家禽家畜（母鸡、绿头鸭、鹅、奶牛、绵羊、猪）、5 个平民（农夫、农妇、工匠、商人、步行平民）。用来对照“这些配角元素也要和人物同画风、同精细度”：哑光平涂、深棕粗轮廓、棕色细线，不要玻璃感或反光。 |
| `references/expected-props-sheet.jpg` | **场景道具样张**：王座、合盖/开盖石棺、水井、装袋/装草手推车、集市摊、橡树、干草堆、王冠。用来对照“道具也要和人物同画风、同精细度”：哑光平涂、深棕粗轮廓、棕色细线，不要玻璃感、反光或现代物件。 |
| `references/original-knight-detail.jpg` | 原版人物细节参考。**只看骑士的画法**：锁甲、大手掌、轮廓、脸、衣褶；不要学画面里的整幅花窗结构、铁条、铅条玻璃纹理和亮光。 |

另外两张 `original-stained-glass-styleframe.jpg` / `original-stained-glass-poster.jpg` 是原玻璃窗风格存档，`references/REFERENCE-NOTES.md` 里明确写了哪些要忽略。

---

## 给另一个 AI 的一键启动语（可直接复制）

> 请先读 `style-kit/medieval-figures/STYLE.md` 和 `PROMPTS.md`，再看 `references/expected-model-sheet.jpg`（人物画法）、`references/expected-room-scene.jpg`（精细室内背景与普通玻璃道具示例）、`references/expected-world-props.jpg`（旗子 / 建筑 / 家禽家畜 / 平民样张）、`references/expected-props-sheet.jpg`（王座 / 石棺 / 水井 / 推车 / 集市摊 / 树 / 草垛 / 王冠样张）和 `references/REFERENCE-NOTES.md`。只保留其中世纪欧洲小人画法（修长7.5头身、大手小脚、深棕粗轮廓、平涂哑光宝石色、棕色细线衣褶/锁甲、杏仁眼重上睑、四套表情）。**不要**把整幅画做成彩色玻璃花窗、铅条拼板、镜中画或整面玻璃材质，也**不要**逆光、发光、光束、光斑、明暗扫动；但人物可以正常在房间/城堡/街道/野外活动，屋里画普通木框玻璃窗、桌上画玻璃杯等普通道具是可以的，按同样的哑光蛋彩平涂画成道具即可。**背景必须和人物一样精细完整**：墙面石缝、木梁、地板、护墙板、窗帘、挂毯、地毯、家具、架子、桌布餐具、小道具都要用同一套画法层层画出，不要只精画人物而把背景留成空白墙或模糊色块；背景整体比人物略灰、略低对比，不抢主体。**旗子、中世纪建筑、鸡鸭鹅牛羊猪等家禽家畜、穿粗布衣的平民农夫农妇**也要按 `expected-world-props.jpg` 的同一套画法来画：哑光平涂、深棕粗轮廓、棕色细线，不要玻璃感、不要反光、不要现代建筑或现代服装。**王座、石棺、水井、手推车、集市摊、树、草垛、王冠等场景道具**按 `expected-props-sheet.jpg` 的同一套画法来画，木纹、石缝、编织、草秆都用棕色细线画实。然后按下面的选题出图 / 出片：……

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
│   ├── expected-model-sheet.jpg              ← 本地新渲染的人物设定页样张
│   ├── expected-room-scene.jpg               ← 本地新渲染的精细室内场景样张
│   ├── expected-world-props.jpg              ← 本地新渲染的世界元素样张（旗子/建筑/动物/平民）
│   ├── expected-props-sheet.jpg              ← 本地新渲染的场景道具样张（王座/石棺/水井/推车/集市摊/树/草垛/王冠）
│   ├── original-knight-detail.jpg            ← 原版骑士特写（只学画法）
│   ├── original-stained-glass-styleframe.jpg ← 原版花窗剧照（仅存档）
│   ├── original-stained-glass-poster.jpg     ← 原版暗厅+花窗海报（反面提醒：不要学）
│   └── REFERENCE-NOTES.md                    ← 每张图看什么、忽略什么
├── starter/                  ← 可直接运行的 Canvas2D 哑光渲染 starter（人物设定页 + 精细室内场景 + 世界元素样张）
│   ├── index.html
│   ├── main.js               ← 默认渲染 6 姿势 + 4 表情 + 色板；?view=room 精细室内场景；?view=world 世界元素样张；?view=props 场景道具样张
│   ├── room.js               ← 精细中世纪室内场景：石墙/木梁/地板/地毯/挂毯/窗帘/窗户/壁架/餐桌/木桶/柜子
│   ├── world.js              ← 世界元素统一入口：导出 drawBanner / drawEmblem / drawBuilding / drawAnimal / drawCommoner / drawThrone / drawCoffin / drawWell / drawCart / drawMarketStall / drawTree / drawHaystack / drawCrown
│   ├── banners.js            ← 旗子与纹章：挂旗、杆旗、三角旗 + 平涂纹章（塔/太阳/王冠/钥匙/菱形）
│   ├── buildings.js          ← 中世纪建筑：木筋房、茅草农舍、石塔、城门、集市厅
│   ├── animals.js            ← 家禽家畜：鸡、鸭、鹅、牛、羊、猪（可 variant / flip）
│   ├── commoners.js          ← 平民：农夫、农妇、工匠、商人、步行平民（同 7.5 头身骨架，换装与工具）
│   ├── props.js              ← 场景道具：王座、石棺、水井、手推车、集市摊、树、干草堆、王冠
│   ├── medieval-core.js      ← 哑光蛋彩 Pass（从 glass.js 改造）
│   ├── knight.js / dragon.js ← 原版刚性纸偶骨架（只换了 import；knight.js 额外导出 faceGrisaille 供平民复用）
│   └── CREDITS.md
└── lemo-library/             ← 从 Lemo-Opuscar 精简出来的出片工具链（含 core/、plugin/、stained-glass 参考、许可证）
    └── styles/medieval-figures/  ← 把上面的规范与 starter 复制进来，方便 lemo 命令直接调用
```

---

## 给另一个 AI 的两种用法

### 用法 A：直接生图（最简单，推荐先试）

1. 读 `STYLE.md` + `PROMPTS.md`。
2. 把 `references/expected-model-sheet.jpg` 作为**人物画法**参考图传给生图模型（有图生图 / reference 能力时）；需要室内场景感觉时可同时看 `expected-room-scene.jpg`；要画旗子、中世纪建筑、家禽家畜或平民时，再加 `expected-world-props.jpg` 作为这些世界元素的画风参考。
3. 用 `PROMPTS.md` 第 1 节（英文）或第 2 节（中文）模板，把 `{{人物、动作、情绪}}` 和 `{{场景}}` 换掉。故事场景要写成一间/一片**细节完整**的中世纪环境（建筑、墙面地面、家具、软装、餐具、小道具都点到），并把模板里的“背景（必须精细完整）”整段保留；如果要画普通窗户/杯子，直接在场景里写清楚。只有人物设定页、单人肖像或纹章卡才用纯羊皮纸底。
4. 把第 3 节的负面词整段带上；**如果场景里确实需要普通窗户或玻璃杯**，改用“室内场景版”负面词（避免把 `window/glass` 这种单独词放进负面词，把正常道具也删掉）。
5. 按 `PROMPTS.md` 第 7 节和 `STYLE.md` 第 9 节验收：
   - 整幅画不是彩色玻璃花窗/铅条拼板/镜中画；没有铅条网格铺满画面、没有整面玻璃材质或透光画法
   - 无逆光/发光/光晕/光束/地面彩色光斑/一天到晚上下扫的光线变化
   - 允许房间里出现普通玻璃窗、玻璃杯等道具：只要它是同画法的哑光平涂道具，不是整幅画的载体
   - 平涂哑光宝石色块 + 深棕粗轮廓 + 棕色细线衣褶与锁甲
   - **背景精细完整**：墙面/地板/梁柱/护墙板/窗帘/挂毯/地毯/家具/架子/桌上器物/小道具都用同一套画法画出，不是空白墙、纯色块或虚化背景；背景比人物略灰、不抢人物
   - 修长比例、大手、杏仁眼、重上眼睑、小嘴；不是日系大眼或写实 3D
6. 多做两个候选，择优；同一角色连续画面复用第一张通过验收的图作为角色参考。

**分镜批次建议**：先出 1 张单人站姿测试人物画法 → 通过后再出 6–8 个关键动作/表情 → 需要抠像叠层时才让背景留纯羊皮纸色；正常叙事镜头直接画成细节完整的房间/街道/野外场景，并保持同一场景的家具、配色和细节连续。

### 用法 B：用代码稳定出图 / 出视频（Lemo-Opuscar 精简运行时）

本工具包内置了精简后的 `lemo-library/`，并已把 `starter/` 复制为 **`lemo-library/styles/medieval-figures/demo/`**，可以直接渲染样张并改造成自己的片子。

依赖：Node 20+、ffmpeg 7+、Python 3.11+（仅非核心工具需要）。首次安装（在 `style-kit/medieval-figures/lemo-library` 目录里）：

```bash
npm install
# 如果机器已装有 Chrome / Edge，可直接指定它，省去下载浏览器：
#   Windows PowerShell: $env:PLAYWRIGHT_CHROME="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
# 否则用：
node node_modules/playwright-core/cli.js install chromium-headless-shell

# 渲染样张（人物设定页）：
node core/render/still.mjs styles/medieval-figures/demo 0
# 默认输出 styles/medieval-figures/demo/stills/t_0.jpg

# 渲染室内场景示例（精细石木房间：两个人物 + 普通木框玻璃窗 + 满屋家具器物）：
node core/render/still.mjs styles/medieval-figures/demo 0 --q "view=room" --out styles/medieval-figures/demo/stills-room --prefix room_

# 渲染世界元素样张（旗子 / 建筑 / 家禽家畜 / 平民）：
node core/render/still.mjs styles/medieval-figures/demo 0 --q "view=world" --out styles/medieval-figures/demo/stills-world --prefix world_

# 渲染场景道具样张（王座 / 石棺 / 水井 / 推车 / 集市摊 / 树 / 草垛 / 王冠）：
node core/render/still.mjs styles/medieval-figures/demo 0 --q "view=props" --out styles/medieval-figures/demo/stills-props --prefix props_

# 渲染成短视频（静态样张 3 秒）：
node core/render/video.mjs styles/medieval-figures/demo --fps 24 --workers 2
```

**世界元素模块速查（`starter/world.js`）**：

| 函数 | 说明 |
| --- | --- |
| `drawBanner(g, x, y, w, h, opts)` | 旗子。`(x, y)` 为布面左上角；`style: 'hanging' \| 'pole' \| 'pennant'`；`pattern: 'lozenge' \| 'bars' \| 'chevron' \| 'split' \| 'roundels'`；`emblem: 'tower' \| 'sun' \| 'crown' \| 'key' \| 'lozenge'`；可覆盖 `base / second / trim / emblemColor`，可选 `emblemRoundel`。布面 + 木杆 + 流苏 + 平涂纹章，无玻璃反光。 |
| `drawEmblem(g, type, cx, cy, r, opts)` | 单独画一个平涂纹章（塔 / 太阳 / 王冠 / 钥匙 / 菱形），可放在盾牌、旗帜、章节卡上。世俗纹样，无十字/圣像。 |
| `drawBuilding(g, kind, cx, groundY, scale, opts)` | 中世纪建筑。`kind: 'timberHouse' \| 'cottage' \| 'stoneTower' \| 'townGate' \| 'marketHall'`；`(cx, groundY)` 为底部中心；`opts.flip / opts.seed`。`townGate` 的土路会向地面线以下延伸约 38 局部单位，摆放时基线比其他建筑略高。 |
| `drawAnimal(g, kind, cx, groundY, scale, opts)` | 家禽家畜，默认朝右，`opts.flip: true` 镜像。`kind: 'chicken' \| 'duck' \| 'goose' \| 'cow' \| 'sheep' \| 'pig'`；`opts.variant`：鸡 `'hen' \| 'rooster'`、鸭 `'duck' \| 'drake'`、羊 `'cream' \| 'dark'`、猪 `'pink' \| 'spotted'`。 |
| `drawThrone(g, cx, groundY, scale, opts)` | 王座：三层石阶 + 红毯、雕花木靠背、金边红垫、带金球和矛尖的立柱、扶手卷头。`opts.cushion / wood / trim / flip / seed`。 |
| `drawCoffin(g, cx, groundY, scale, opts)` | 石棺：底座 + 三拱雕花石箱 + 顶盖。`opts.lid: 'closed' \| 'open'`（开盖时画出深色内腔和斜靠的棺盖）；`opts.stone / light / dark / trim / flip / seed`。 |
| `drawWell(g, cx, groundY, scale, opts)` | 村口水井：石砌井圈与井沿、木柱、横梁与摇把、吊桶、红瓦小顶、草丛。`opts.flip / seed`。 |
| `drawCart(g, cx, groundY, scale, opts)` | 双轮木推车，带辐条轮和铁箍。`opts.load: 'sacks' \| 'hay' \| 'none'`；`opts.flip / seed`。 |
| `drawMarketStall(g, cx, groundY, scale, opts)` | 集市摊：红白条纹布篷 + 扇贝垂边、木桌与桌布、苹果篮、卷心菜、面包、陶壶、木箱和太阳小挂旗。`opts.stripe / cream / wood / flip / seed`。 |
| `drawTree(g, cx, groundY, scale, opts)` | 树：`opts.variant: 'oak' \| 'autumn' \| 'bare'`（橡树 / 秋色 / 枯树）；树干根部、枝杈、平涂叶团与棕色叶簇纹。`opts.flip / seed`。 |
| `drawHaystack(g, cx, groundY, scale, opts)` | 干草堆：堆体、捆绳、散草、斜靠的草叉。`opts.flip / seed`。 |
| `drawCrown(g, cx, cy, r, opts)` | 单独的王冠平面纹章（用于章节卡、特写或图标），`(cx, cy)` 为中心、`r` 为半径；`opts.color / ink / lw`。 |
| `drawCommoner(g, cx, groundY, scale, opts)` | 平民纸偶。`role: 'peasant' \| 'farmer' \| 'housewife' \| 'artisan' \| 'merchant'`；`pose: 'stand' \| 'walkA' \| 'walkB' \| 'carry' \| 'work' \| 'kneel'`；`hat: 'hood' \| 'straw' \| 'scarf' \| 'cap' \| 'feather'`；`tool: 'pitchfork' \| 'hoe' \| 'staff' \| 'mallet' \| 'basket' \| 'jug' \| 'none'`；支持 `flip`、`face` 和颜色覆盖。像素坐标接口，内部自行建 `Pass` 和矩阵；`scale=1` 约 370–400 px 高（含帽），样张用 `0.50–0.51`。 |

```js
import { drawBanner, drawBuilding, drawAnimal, drawCommoner, drawThrone, drawCoffin, drawWell, drawCart, drawMarketStall, drawTree, drawHaystack, drawCrown } from './world.js';

// g 为 CanvasRenderingContext2D；坐标单位均为像素
drawBanner(g, 120, 210, 190, 190, { style: 'pole', pattern: 'split', emblem: 'sun', base: '#2f7f36', second: '#dc9a22' });
drawBuilding(g, 'townGate', 960, 760, 0.90, { flip: false });
drawAnimal(g, 'sheep', 620, 1000, 0.85, { variant: 'cream', flip: false });
drawCommoner(g, 1100, 1000, 0.51, { role: 'farmer', pose: 'stand', face: 'resolute' });
drawThrone(g, 240, 560, 1.0, { cushion: '#a8101c' });
drawCoffin(g, 640, 560, 0.95, { lid: 'open' });
drawMarketStall(g, 1120, 1000, 0.9, { stripe: '#a8101c' });
drawTree(g, 1560, 1000, 1.05, { variant: 'autumn' });
```

`knight.js` 额外导出 `fk`、`EXPR`、`faceGrisaille`，`commoners.js` 就是靠它们复用同一套脸部和骨骼比例；新加村民/职业时照 `commoners.js` 的 `PRESETS` 结构加一份换装预设即可。

**改造成自己的片子**：

- 复制 `starter/` 到自己的项目目录（如 `films/我的选题/`），修改 `main.js` / `index.html`。
- 页面约定：`window.READY = true`、`window.render(t)`、`window.DUR`（秒）。用 Lemo 的 `core/render/still.mjs` / `video.mjs` 渲染。
- 人物用 `drawKnight(P, base, pose, options)`；`pose` 来自 `knight.js` 的 `POSE`（`stand / walkA / walkB / guard / strike / blow / kneel / raise`），通过 `{ ...POSE.walkA, face:'fierce', ... }` 改表情和局部角度。新角色可以照 `knight.js` 的结构另写：用 `smooth()` 画各部件剪影，`P.piece(path, COL.xxx, { paint: g => ... })` 里用 `brush / line / folds / mail` 画棕色细线。
- 表情只做整块替换（`face: 'resolute' | 'fierce' | 'wonder' | 'gentle'`），不要做五官形变。
- 动画：保持 8–12fps 的“换姿势”节奏，不要把肢体做平滑补间；镜头可 24fps 慢推/慢横移。
- 需要更完整的出片流程（音乐、录音、字幕、合成）时，按 `lemo-library/AGENTS.md`、`DIRECTOR.md`、`TECHNIQUE.md`、`core/README.md` 操作；但**只使用 `medieval-figures` 风格，不要照搬 `stained-glass` 的“整幅画就是花窗+光照场景”的做法**。房间、家具、普通窗户/杯子都可以画，用 `medieval-core.js` 里同一套 `Pass` 平涂+深棕轮廓即可。

---

## 风格核心速查

**保留（必须像）**
- 约 7.5 头身，身形修长，大手（~1.15×），小脚，侧面/三分之二身，像纸偶剪影。
- 每个色块：不透明平涂宝石色 → 棕色细线衣褶/排线/锁甲小圆弧/点染 → 深棕粗轮廓线（圆转连接，手绘感）。
- 脸：杏仁眼、重上眼线、大黑瞳孔、眉线连鼻梁、小嘴、淡腮线和下颌线；四套表情：`resolute` 坚毅 / `fierce` 凶悍 / `wonder` 惊奇 / `gentle` 温和。
- 主色：`cobalt #1d3a9c`、`ruby #a8101c`、`gold #dc9a22`、`green #2f7f36`、`purple #632a63`、`olive #6b7a22`、`flesh #d2a288`、`white #cfdac6`、`steel #a9b7b2`、`sky #7fa2cf`、`brown #7a4e24`、`amber #ff9a2a`。
- 背景默认：人物设定页可用暖羊皮纸 `#e7d3af` 平涂；**正式叙事画面必须画成细节完整的中世纪房间、城堡、街道或野外**——墙面石缝、木梁、地板、护墙板、窗帘、挂毯、地毯、家具、架子、桌布餐具、小道具都用同一种哑光蛋彩和深棕轮廓画细，背景整体比人物略灰、略低对比。`room.js` / `expected-room-scene.jpg` 就是精细度与分层标准。

**必须去掉（出现即打回）**
- **整幅画做成彩色玻璃窗 / 铅条拼板 / 玻璃马赛克 / 镜中画**：铅条网格铺满画面、整面半透明玻璃材质、玻璃气泡/条纹/整图反光、铅条金属亮边、焊点、玻璃碎裂纹。
- 用尖拱花窗/圆花窗/镜框当整幅画的边框；把人物和背景都塞进一个花窗里。（注意：普通房间里的木框玻璃窗、桌上玻璃杯是允许画的，只要它们是场景道具，不是整幅画的样式。）
- 逆光、辉光/bloom、光晕、光束、灰尘光柱、地面彩色光斑投影、聚光灯、随时间扫动的日光/火光、金属高光。
- 3D 透视、写实光影、柔滑渐变阴影、日系大眼、现代简笔卡通风、细黑矢量描边。
- **背景偷懒**：故事场景只精画人物、背景留成空白墙、单一纯色块、模糊虚化或未完成的草图底；背景细节和人物一样必须画全画细（只是对比度略低）。
- 动画里：平滑补间、五官融化变形、镜头旋转 3D、发光闪烁。

---

## 许可与署名

- 风格规范与文档来源：Lemo-Opuscar `styles/stained-glass`（Markdown 文档 CC BY-NC 4.0），本工具包已保留署名和改动说明（`CHANGES.md`），规范文本继续按 CC BY-NC 4.0 共享。
- demo 代码（`glass.js` / `knight.js` / `dragon.js`）为 MIT；许可证文本保留在 `lemo-library/LICENSE` 与 `lemo-library/LICENSES/`。
- 原版参考剧照/海报为 CC BY 4.0；出处与许可说明见 `references/REFERENCE-NOTES.md`。
- 自己用本风格新创作的作品无需署名 Lemo-Opuscar，也不含其 demo 角色/剧情/音乐；但请勿把原版 demo 的角色、故事镜头当原创成果。

上游仓库：https://github.com/lemomo-ai/lemo-opuscar （克隆基线 commit `439b98a`）。

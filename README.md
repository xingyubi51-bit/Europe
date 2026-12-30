# Europe · 欧洲中世纪离谱秘史选题库

100 个欧洲中世纪（以神圣罗马帝国为主）冷门贵族、荒诞事件与领主互撕选题，每一条都包含**爆点标题、摘要、30 分钟四段式脚本大纲、研究关键词**。内容已从原始选题库应用整理成可直接阅读、扩写和制作视频的 Markdown 题库。

- **选题总数**：100（编号 001–100）
- **地区分布**：神圣罗马帝国 46 ｜ 意大利城邦 18 ｜ 法兰西地方 13 ｜ 东欧与伊比利亚 9 ｜ 低地与勃艮第 8 ｜ 不列颠与北欧 6
- **基调分布**：残暴暗黑 41 ｜ 荒诞搞笑 31 ｜ 奇葩传奇 16 ｜ 魔幻法理 12
- **类型分布**：人物传记 46 ｜ 离谱事件 35 ｜ 领主互撕 19
- **平均爆点值**：94.4 / 100

## 从这里开始

1. **找题目**：打开 [catalog.md](catalog.md)，按编号、地区、基调、类型、爆点值挑一集（点击编号进入选题卡，也可以直接看 [data/topics.csv](data/topics.csv)）。
2. **看选题卡**：例如 [topics/神圣罗马帝国/001_埃尔福特掉粪坑事件.md](topics/神圣罗马帝国/001_埃尔福特掉粪坑事件.md)，里面有完整摘要、四段时间轴和研究关键词。
3. **扩写逐字稿**：运行 `node tools/new-script.mjs 1`，会在 `scripts/` 下生成 `001_埃尔福特掉粪坑事件.md`，已预填原始提纲和逐字稿骨架，按 [templates/扩写模板.md](templates/扩写模板.md) 与 [docs/扩写与制作指南.md](docs/扩写与制作指南.md) 往里写即可。
4. **更新总表**：写完后再运行 `node tools/build.mjs`，[catalog.md](catalog.md) 的「逐字稿」列会自动打 ✅。
5. **做视频**：按指南完成分镜、配音、字幕和剪辑，成片归档到 `videos/<编号>/`。

> 内容工具只依赖 Node.js（内置模块，无需 `npm install`），在仓库根目录运行即可。

## 画风工具包（给另一个 AI 出图 / 做视频用）

[`style-kit/medieval-figures/`](style-kit/medieval-figures/) 是从 Lemo-Opuscar 的彩色玻璃窗风格里只抽出「中世纪小人画法」后整理出的工具包：保留修长比例、深棕粗轮廓、平涂宝石色、棕色细线衣褶与锁甲、杏仁眼和四套表情；**人物和背景都用同一套哑光蛋彩画法精细描绘**。不要的是“整幅画变成彩色玻璃花窗 / 铅条拼板 / 镜中画”以及逆光、发光、光斑、光束等玻璃光效；普通房间里的木框玻璃窗、桌上玻璃杯等场景道具是允许的，按哑光平涂道具来画即可。工具包里同时备好了**旗子、中世纪建筑、家禽家畜、平民，以及王座、石棺、水井、手推车、集市摊、树、草垛、王冠等场景道具**的可复用绘制模块与样张（`starter/world.js`：`drawBanner` / `drawBuilding` / `drawAnimal` / `drawCommoner` / `drawThrone` / `drawCoffin` / `drawWell` / `drawCart` / `drawMarketStall` / `drawTree` / `drawHaystack` / `drawCrown`），供以后扩写选题和分镜取景直接调用。

- 入口说明：[`style-kit/medieval-figures/README.md`](style-kit/medieval-figures/README.md)
- 风格规范：[`STYLE.md`](style-kit/medieval-figures/STYLE.md)；生图 / 图生视频提示词：[`PROMPTS.md`](style-kit/medieval-figures/PROMPTS.md)
- 参考图：[`references/expected-model-sheet.jpg`](style-kit/medieval-figures/references/expected-model-sheet.jpg)（人物画法目标）、[`references/expected-room-scene.jpg`](style-kit/medieval-figures/references/expected-room-scene.jpg)（精细室内背景与普通玻璃道具示例）、[`references/expected-world-props.jpg`](style-kit/medieval-figures/references/expected-world-props.jpg)（旗子 / 建筑 / 动物 / 平民世界元素样张）、[`references/expected-props-sheet.jpg`](style-kit/medieval-figures/references/expected-props-sheet.jpg)（王座 / 石棺 / 水井 / 推车 / 集市摊 / 树 / 草垛 / 王冠场景道具样张）与 [`references/REFERENCE-NOTES.md`](style-kit/medieval-figures/references/REFERENCE-NOTES.md)（每张图看什么、忽略什么）
- 可直接运行的 Canvas2D 样张与骨架：[`starter/`](style-kit/medieval-figures/starter/)（默认人物设定页、`?view=room` 精细室内、`?view=world` 世界元素样张、`?view=props` 场景道具样张）；精简出片运行时：[`lemo-library/`](style-kit/medieval-figures/lemo-library/)

**给另一个 AI 的启动语**：请先读 `style-kit/medieval-figures/STYLE.md` 和 `PROMPTS.md`，再看 `references/expected-model-sheet.jpg`（人物）、`references/expected-room-scene.jpg`（背景精细度与普通玻璃道具）、`references/expected-world-props.jpg`（旗子 / 建筑 / 动物 / 平民）、`references/expected-props-sheet.jpg`（王座 / 石棺 / 水井 / 推车 / 集市摊 / 树 / 草垛 / 王冠）和 `references/REFERENCE-NOTES.md`。保留中世纪小人画法；不要把整幅画做成彩色玻璃花窗、铅条拼板、镜中画或整面玻璃材质，不要逆光、发光、光束、光斑、明暗扫动；但人物可以正常在房间/城堡/街道/野外活动，屋里画普通木框玻璃窗、桌上画玻璃杯等普通道具是可以的。**背景必须和人物一样精细完整**：墙面、木梁、地板、护墙板、窗帘、挂毯、地毯、家具、架子、桌布餐具和小道具都要用同一套画法层层画出，不要只精画人物而把背景留成空白墙或模糊色块。旗子、中世纪建筑、鸡鸭鹅牛羊猪和平民也要按同一套哑光蛋彩、深棕粗轮廓、棕色细线来画；王座、石棺、水井、推车、集市摊、树、草垛、王冠等道具按 `expected-props-sheet.jpg` 的画法画实木纹、石缝、编织和草秆。然后按指定选题出图或出片。

## 仓库结构

```
Europe/
├── README.md                    # 本文件：项目说明与入口
├── catalog.md                   # 100 题总目录（自动生成）
├── topics/                      # 100 张选题卡（自动生成，按地区分文件夹）
│   ├── 神圣罗马帝国/             # 46 张
│   ├── 意大利城邦/               # 18 张
│   ├── 法兰西地方/               # 13 张
│   ├── 东欧与伊比利亚/           # 9 张
│   ├── 低地与勃艮第/             # 8 张
│   └── 不列颠与北欧/             # 6 张
├── scripts/                     # 扩写后的逐字稿（001_名称.md，按需生成）
├── videos/                      # 已制作的配音/字幕等成片素材（按编号归档）
├── templates/
│   └── 扩写模板.md               # 单集逐字稿结构与写作提示
├── docs/
│   └── 扩写与制作指南.md         # 选题 → 扩写 → 核查 → 分镜 → 配音 → 剪辑全流程
├── data/
│   ├── topics.json              # 结构化源数据（唯一内容源，100 条）
│   └── topics.csv               # 同上的 CSV 版本（带 BOM，可直接用 Excel 打开）
├── tools/
│   ├── build.mjs                # 由 topics.json 重建 topics/、catalog.md、topics.csv
│   ├── new-script.mjs           # 生成逐字稿骨架
│   └── import-seed.mjs          # 从 vault-app 原始种子数据重新导出 topics.json
├── style-kit/
│   └── medieval-figures/        # 「中世纪人物画」画风工具包（规范/提示词/参考图/starter/lemo 精简运行时）
└── vault-app/                   # 原始选题库应用（Next.js + Drizzle + PostgreSQL）
```

## 选题卡字段说明

| 字段 | JSON 键 | 含义 |
| --- | --- | --- |
| 编号 | `code` | 001–100，稳定编号，逐字稿/成片/字幕都沿用 |
| 爆点标题 | `hookTitle` | 适合直接当视频标题的强钩子，可另起更短的标题 |
| 主角 / 事件 | `subjectName` | 选题主体名称 |
| 原名 | `originalName` | 外文原名，检索史料和标注字幕用 |
| 年代 | `era` | 事件发生或人物活跃年代 |
| 地区 | `region` | 六大地区分类之一 |
| 身份 | `nobilityRank` | 主角的爵位 / 身份 / 对立双方 |
| 类型 | `entityType` | 人物传记 / 离谱事件 / 领主互撕 |
| 基调 | `tone` | 荒诞搞笑 / 残暴暗黑 / 魔幻法理 / 奇葩传奇 |
| 摘要 | `summary` | 一段话讲清整件事的起承转合 |
| 脚本大纲 | `scriptOutline.openingHook` 等 | 四段 30 分钟大纲，另含 `researchKeywords` 检索词 |
| 爆点值 | `explosionScore` | 0–100，标题和事件的吸睛程度 |
| 深度值 | `depthScore` | 1–5，史料与制度背景的延展空间（目前为 4 或 5） |

## 维护与扩库

- **只改内容源**：所有选题内容都在 `data/topics.json`。修改或新增条目后运行 `node tools/build.mjs`，选题卡、总目录和 CSV 会一起重建（`topics/` 是生成目录，直接改里面的文件会在下次重建时被覆盖）。
- **新增选题**：在 `data/topics.json` 末尾追加一条同结构对象，`code` 取当前最大编号 + 1，`region` 可沿用现有地区或新建（会自动生成新文件夹）。
- **不要改编号**：编号是选题卡、逐字稿文件名、成片目录之间的关联键。
- **原始应用数据**：`vault-app/src/db/seed-data-*.ts` 是导入来源，保留原样；如需从它重新导出，运行 `node tools/import-seed.mjs`（会覆盖 `data/topics.json`，运行前确认没有手改内容）。

## 原始选择题库应用（vault-app）

压缩包里的原始项目是一个 Next.js 16 + Drizzle ORM + PostgreSQL 的网页工作台「帝国乱纪 · 中世纪欧洲100件冷门离谱秘史选题库」，支持按地区/基调/类型筛选、打分排序、收藏、状态流转（待审阅 → 选题池 → 写稿中 → 已完稿）、自定义选题和备注。它需要 PostgreSQL 和 `DATABASE_URL` 环境变量才能运行，详见 [vault-app/README.md](vault-app/README.md)。做扩写和视频不需要启动它。

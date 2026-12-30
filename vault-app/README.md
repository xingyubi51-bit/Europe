# vault-app · 原始选题库应用

这是压缩包里的原始项目「帝国乱纪 · 中世纪欧洲100件冷门离谱秘史选题库」，保留原样放在这里作为来源参考；日常扩写和做视频不需要启动它。

- **技术栈**：Next.js 16（App Router）+ React 19 + Tailwind CSS 4 + Drizzle ORM + PostgreSQL
- **功能**：100 条选题的浏览、筛选（地区 / 基调 / 类型 / 状态）、打分排序、收藏、状态流转（待审阅 / 选题池 / 写稿中 / 已完稿）、自定义选题和备注
- **数据**：种子数据在 `src/db/seed-data-1.ts`、`src/db/seed-data-2.ts`，首次启动自动建表并写入 100 条；已导出为仓库根目录的 `data/topics.json`
- **API**：`/api/health`、`/api/topics`、`/api/topics/[id]`

如需本地运行（需已安装 Node.js 和 PostgreSQL）：

```bash
cd vault-app
npm install
# 设置环境变量 DATABASE_URL，例如：postgresql://postgres:postgres@127.0.0.1:5432/app_db
npm run dev
```

`drizzle.config.json` 里的默认连接串为本地开发用示例，正式使用请通过环境变量 `DATABASE_URL` 覆盖。

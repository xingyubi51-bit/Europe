"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Shuffle,
  Download,
  Plus,
  Bookmark,
  Flame,
  LayoutGrid,
  List,
  Crown,
  ScrollText,
  Sparkles,
  Filter,
} from "lucide-react";
import type { MedievalTopic, TopicStats, TopicStatus } from "@/types/topic";
import TopicWorkbenchModal from "./TopicWorkbenchModal";
import NewTopicModal from "./NewTopicModal";

interface ChronicleVaultProps {
  initialTopics: MedievalTopic[];
  initialStats: TopicStats;
}

const REGIONS = [
  "all",
  "神圣罗马帝国",
  "意大利城邦",
  "低地与勃艮第",
  "法兰西地方",
  "不列颠与北欧",
  "东欧与伊比利亚",
] as const;

const TONES = [
  "all",
  "荒诞搞笑",
  "残暴暗黑",
  "魔幻法理",
  "奇葩传奇",
] as const;

const STATUS_LABELS: Record<TopicStatus, string> = {
  unread: "待审阅",
  shortlisted: "选题池",
  drafting: "写稿中",
  completed: "已完稿",
};

const TONE_BADGE_CLASS: Record<string, string> = {
  荒诞搞笑: "bg-amber-50 text-amber-900 border-amber-300",
  残暴暗黑: "bg-red-50 text-[#8B1E24] border-red-300",
  魔幻法理: "bg-indigo-50 text-indigo-900 border-indigo-300",
  奇葩传奇: "bg-emerald-50 text-[#2F5D50] border-emerald-300",
};

function computeClientStats(rows: MedievalTopic[]): TopicStats {
  const byRegion: Record<string, number> = {};
  const byTone: Record<string, number> = {};
  let bookmarked = 0;
  let shortlisted = 0;
  let drafting = 0;
  let completed = 0;

  for (const r of rows) {
    byRegion[r.region] = (byRegion[r.region] || 0) + 1;
    byTone[r.tone] = (byTone[r.tone] || 0) + 1;
    if (r.isBookmarked) bookmarked++;
    if (r.status === "shortlisted") shortlisted++;
    if (r.status === "drafting") drafting++;
    if (r.status === "completed") completed++;
  }

  return {
    total: rows.length,
    bookmarked,
    shortlisted,
    drafting,
    completed,
    byRegion,
    byTone,
  };
}

export default function ChronicleVault({
  initialTopics,
  initialStats,
}: ChronicleVaultProps) {
  const [topics, setTopics] = useState<MedievalTopic[]>(initialTopics);
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [toneFilter, setToneFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"code" | "score" | "hre_first">("code");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);

  const stats = useMemo(
    () => (topics === initialTopics ? initialStats : computeClientStats(topics)),
    [topics, initialTopics, initialStats]
  );

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = topics.filter((item) => {
      if (regionFilter !== "all" && item.region !== regionFilter) return false;
      if (toneFilter !== "all" && item.tone !== toneFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (bookmarkedOnly && !item.isBookmarked) return false;
      if (q) {
        const hay = [
          String(item.code),
          item.hookTitle,
          item.customTitle || "",
          item.subjectName,
          item.originalName,
          item.era,
          item.region,
          item.nobilityRank,
          item.summary,
          item.customNotes,
          ...(item.scriptOutline?.researchKeywords || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "score") {
      return [...list].sort(
        (a, b) => b.explosionScore - a.explosionScore || a.code - b.code
      );
    }
    if (sortBy === "hre_first") {
      return [...list].sort((a, b) => {
        const aHre = a.region === "神圣罗马帝国" ? 0 : 1;
        const bHre = b.region === "神圣罗马帝国" ? 0 : 1;
        if (aHre !== bHre) return aHre - bHre;
        return a.code - b.code;
      });
    }
    return [...list].sort((a, b) => a.code - b.code);
  }, [
    topics,
    query,
    regionFilter,
    toneFilter,
    statusFilter,
    bookmarkedOnly,
    sortBy,
  ]);

  const selectedTopic = useMemo(
    () => topics.find((t) => t.id === selectedId) || null,
    [topics, selectedId]
  );

  const handleUpdateTopic = async (
    id: number,
    patch: Partial<
      Pick<
        MedievalTopic,
        "status" | "isBookmarked" | "customNotes" | "customTitle"
      >
    >
  ) => {
    // Optimistic update
    setTopics((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );

    try {
      const res = await fetch(`/api/topics/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = await res.json();
        setTopics((prev) =>
          prev.map((item) => (item.id === id ? data.topic : item))
        );
      }
    } catch (err) {
      console.error("Failed to update topic:", err);
    }
  };

  const handleDeleteTopic = async (id: number) => {
    const res = await fetch(`/api/topics/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTopics((prev) => prev.filter((t) => t.id !== id));
      if (selectedId === id) setSelectedId(null);
    }
  };

  const handleRandomPick = () => {
    const pool = filteredTopics.length > 0 ? filteredTopics : topics;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSelectedId(pick.id);
  };

  const handleNavigateSelected = (direction: "prev" | "next") => {
    if (!selectedId || filteredTopics.length === 0) return;
    const idx = filteredTopics.findIndex((t) => t.id === selectedId);
    if (idx === -1) {
      setSelectedId(filteredTopics[0].id);
      return;
    }
    const nextIdx =
      direction === "next"
        ? (idx + 1) % filteredTopics.length
        : (idx - 1 + filteredTopics.length) % filteredTopics.length;
    setSelectedId(filteredTopics[nextIdx].id);
  };

  const handleExportMarkdown = () => {
    const exportList = filteredTopics.length > 0 ? filteredTopics : topics;
    const lines = [
      `# 帝国乱纪：中世纪欧洲奇葩秘史选题库（共 ${exportList.length} 篇）\n`,
      `> 导出范围：区域=${regionFilter === "all" ? "全部" : regionFilter} | 风格=${toneFilter === "all" ? "全部" : toneFilter}\n`,
    ];

    for (const t of exportList) {
      const codeStr = String(t.code).padStart(3, "0");
      lines.push(`## #${codeStr} ${t.customTitle || t.hookTitle}`);
      lines.push(
        `- **史料主体**：${t.subjectName} (${t.originalName}) | **年代**：${t.era} | **区域/爵位**：${t.region} · ${t.nobilityRank}`
      );
      lines.push(
        `- **风格**：${t.tone} | **爆款指数**：${t.explosionScore}/100 | **状态**：${STATUS_LABELS[t.status]}`
      );
      lines.push(`\n**核心看点**：${t.summary}\n`);
      lines.push(`**30分钟四幕扩写大纲**：`);
      lines.push(`1. **引子钩子 (0-3min)**：${t.scriptOutline.openingHook}`);
      lines.push(`2. **背景铺垫 (3-10min)**：${t.scriptOutline.historicalSetup}`);
      lines.push(`3. **冲突升级 (10-22min)**：${t.scriptOutline.climaxActs}`);
      lines.push(`4. **结局反转 (22-30min)**：${t.scriptOutline.twistAndAftermath}`);
      lines.push(
        `- **考据关键词**：${t.scriptOutline.researchKeywords.join(" / ")}\n`
      );
      if (t.customNotes) {
        lines.push(`- **创作备注**：${t.customNotes}\n`);
      }
      lines.push(`---\n`);
    }

    const blob = new Blob([lines.join("\n")], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `中世纪秘史选题库_${exportList.length}篇.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F6F1E7] text-[#1C1917]">
      {/* Top Studio Header */}
      <header className="border-b border-stone-300/90 bg-[#EFE8D7]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#8B1E24]/30 bg-[#8B1E24]/10 px-3 py-1 text-xs font-bold tracking-wide text-[#8B1E24]">
                <Crown className="h-3.5 w-3.5" />
                中世纪硬核讲书选题库 · 非大众烂大街冷门秘史
              </div>
              <h1 className="font-editorial text-2xl font-bold tracking-tight text-[#1C1917] sm:text-3xl lg:text-4xl">
                帝国乱纪：100件欧洲小爵位与领主离谱实录
              </h1>
              <p className="max-w-3xl text-sm leading-relaxed text-stone-700">
                重点深挖<strong>神圣罗马帝国</strong>（公爵、采邑主教、边境伯爵、帝国骑士、自由市）及欧陆各国非主流奇闻。
                每一条均附带<strong>高好奇心视频标题钩子</strong>与可直接扩写成
                <strong>30分钟长视频（约7,000字）</strong>的四幕剧本架构。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleRandomPick}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#B5822D] bg-[#B5822D] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#9D6F22] transition"
              >
                <Shuffle className="h-4 w-4" />
                灵感盲盒 (随机抽题)
              </button>

              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-sm hover:bg-stone-50 transition"
              >
                <Download className="h-4 w-4" />
                导出大纲 (.md)
              </button>

              <button
                type="button"
                onClick={() => setNewModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E24] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#73161B] transition"
              >
                <Plus className="h-4 w-4" />
                录入新选题
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-lg border border-stone-300/80 bg-[#FAF7F0] px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-stone-500">
                总收录选题
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-stone-900">
                {stats.total}
              </div>
            </div>
            <div className="rounded-lg border border-stone-300/80 bg-[#FAF7F0] px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-stone-500">
                神圣罗马帝国专属
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-[#8B1E24]">
                {stats.byRegion["神圣罗马帝国"] || 0}
              </div>
            </div>
            <div className="rounded-lg border border-stone-300/80 bg-[#FAF7F0] px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-stone-500">
                我的收藏夹
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-[#B5822D]">
                {stats.bookmarked}
              </div>
            </div>
            <div className="rounded-lg border border-stone-300/80 bg-[#FAF7F0] px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-stone-500">
                已入选题池
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-amber-800">
                {stats.shortlisted}
              </div>
            </div>
            <div className="rounded-lg border border-stone-300/80 bg-[#FAF7F0] px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-stone-500">
                撰写稿件中
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-blue-800">
                {stats.drafting}
              </div>
            </div>
            <div className="rounded-lg border border-stone-300/80 bg-[#FAF7F0] px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-stone-500">
                已完稿发布
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-[#2F5D50]">
                {stats.completed}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <div className="sticky top-0 z-30 border-b border-stone-300/90 bg-[#F6F1E7]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xl">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜编号、人名、爵位、年代、奇葩关键词（如：粪坑、水桶、草莓、反教宗、咬脸...）"
                className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#8B1E24] focus:outline-none"
              />
            </div>

            {/* Right controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBookmarkedOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  bookmarkedOnly
                    ? "border-[#B5822D] bg-[#B5822D] text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    bookmarkedOnly ? "fill-current" : ""
                  }`}
                />
                只看收藏
              </button>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 focus:border-[#8B1E24] focus:outline-none"
              >
                <option value="all">全部制作状态</option>
                <option value="unread">待审阅</option>
                <option value="shortlisted">已入选题池</option>
                <option value="drafting">撰写稿件中</option>
                <option value="completed">已完稿发布</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "code" | "score" | "hre_first")
                }
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 focus:border-[#8B1E24] focus:outline-none"
              >
                <option value="code">按编号 001 → 100</option>
                <option value="score">按爆款指数降序</option>
                <option value="hre_first">神圣罗马帝国优先</option>
              </select>

              <div className="inline-flex rounded-lg border border-stone-300 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="卡片网格视图"
                  className={`rounded-md p-1.5 transition ${
                    viewMode === "grid"
                      ? "bg-[#1C1917] text-white"
                      : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  title="目录表格视图（适合速览全部100件）"
                  className={`rounded-md p-1.5 transition ${
                    viewMode === "list"
                      ? "bg-[#1C1917] text-white"
                      : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Region & Tone Pills */}
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-stone-500">
                <Filter className="h-3 w-3" />
                区域:
              </span>
              {REGIONS.map((reg) => {
                const count =
                  reg === "all" ? stats.total : stats.byRegion[reg] || 0;
                const active = regionFilter === reg;
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegionFilter(reg)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-[#8B1E24] bg-[#8B1E24] text-white"
                        : "border-stone-300 bg-white/80 text-stone-700 hover:bg-white"
                    }`}
                  >
                    {reg === "all" ? "全部区域" : reg} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-stone-500">
                调性:
              </span>
              {TONES.map((t) => {
                const count =
                  t === "all" ? stats.total : stats.byTone[t] || 0;
                const active = toneFilter === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setToneFilter(t)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-stone-300 bg-white/80 text-stone-700 hover:bg-white"
                    }`}
                  >
                    {t === "all" ? "全部风格" : t} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between text-xs text-stone-600">
          <span>
            当前展示 <strong className="text-stone-900">{filteredTopics.length}</strong> 条选题
            {filteredTopics.length !== stats.total && `（共 ${stats.total} 条）`}
          </span>
          <span>点击任意卡片查看「30分钟四幕剧本大纲 + 史料关键词 + 个人改稿笔记」</span>
        </div>

        {filteredTopics.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-[#FAF7F0] py-16 text-center">
            <ScrollText className="mx-auto h-10 w-10 text-stone-400" />
            <p className="mt-3 text-sm font-medium text-stone-700">
              当前筛选条件下没有找到匹配的选题
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setRegionFilter("all");
                setToneFilter("all");
                setStatusFilter("all");
                setBookmarkedOnly(false);
              }}
              className="mt-3 rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              重置所有筛选条件
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredTopics.map((topic) => {
              const formattedCode = String(topic.code).padStart(3, "0");
              const displayTitle = topic.customTitle || topic.hookTitle;
              return (
                <article
                  key={topic.id}
                  onClick={() => setSelectedId(topic.id)}
                  className="group flex cursor-pointer flex-col justify-between rounded-xl border border-stone-300/90 bg-[#FAF7F0] p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#8B1E24]/60 hover:shadow-md"
                >
                  <div>
                    {/* Top Row */}
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#1C1917] px-2 py-0.5 font-mono text-[11px] font-bold text-[#F6F1E7]">
                          #{formattedCode}
                        </span>
                        <span className="rounded border border-stone-300 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-700">
                          {topic.region}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                            TONE_BADGE_CLASS[topic.tone] ||
                            "bg-stone-100 text-stone-700 border-stone-300"
                          }`}
                        >
                          {topic.tone}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateTopic(topic.id, {
                            isBookmarked: !topic.isBookmarked,
                          });
                        }}
                        title="收藏"
                        className={`rounded-md p-1 transition ${
                          topic.isBookmarked
                            ? "text-[#B5822D]"
                            : "text-stone-400 hover:text-stone-700"
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${
                            topic.isBookmarked ? "fill-current" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {/* Hook Title */}
                    <h2 className="font-editorial text-[16px] font-bold leading-snug text-[#1C1917] group-hover:text-[#8B1E24] transition-colors">
                      {displayTitle}
                    </h2>

                    {/* Subject Metadata */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600">
                      <span className="font-semibold text-stone-800">
                        {topic.subjectName}
                      </span>
                      <span>·</span>
                      <span>{topic.era}</span>
                      <span>·</span>
                      <span className="text-amber-900/90">
                        {topic.nobilityRank}
                      </span>
                    </div>

                    {/* Summary */}
                    <p className="mt-3 line-clamp-4 text-[13px] leading-relaxed text-stone-700">
                      {topic.summary}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="mt-4 flex items-center justify-between border-t border-stone-200/90 pt-3 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#8B1E24]">
                        <Flame className="h-3.5 w-3.5" />
                        {topic.explosionScore}
                      </span>
                      <span className="inline-flex items-center gap-1 text-stone-500">
                        <Sparkles className="h-3.5 w-3.5 text-[#B5822D]" />
                        30min扩写
                      </span>
                    </div>

                    <select
                      value={topic.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        handleUpdateTopic(topic.id, {
                          status: e.target.value as TopicStatus,
                        })
                      }
                      className="rounded border border-stone-300 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-700 focus:outline-none"
                    >
                      <option value="unread">待审阅</option>
                      <option value="shortlisted">已入选题池</option>
                      <option value="drafting">写稿中</option>
                      <option value="completed">已完稿</option>
                    </select>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Compact Table / Directory View */
          <div className="overflow-hidden rounded-xl border border-stone-300 bg-[#FAF7F0] shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-300 bg-[#EFE8D7] text-xs font-semibold text-stone-700">
                  <tr>
                    <th className="px-4 py-3 w-16">编号</th>
                    <th className="px-4 py-3 min-w-[320px]">爆款标题钩子</th>
                    <th className="px-4 py-3 min-w-[180px]">史料主体 & 爵位</th>
                    <th className="px-4 py-3 w-28">区域</th>
                    <th className="px-4 py-3 w-24">风格</th>
                    <th className="px-4 py-3 w-20 text-center">爆款</th>
                    <th className="px-4 py-3 w-28">状态</th>
                    <th className="px-4 py-3 w-14 text-center">收藏</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/80">
                  {filteredTopics.map((topic) => (
                    <tr
                      key={topic.id}
                      onClick={() => setSelectedId(topic.id)}
                      className="cursor-pointer hover:bg-white/90 transition"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-bold text-stone-800">
                        #{String(topic.code).padStart(3, "0")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-editorial font-bold text-stone-900 hover:text-[#8B1E24]">
                          {topic.customTitle || topic.hookTitle}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-xs text-stone-500">
                          {topic.summary}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="font-semibold text-stone-800">
                          {topic.subjectName}
                        </div>
                        <div className="text-stone-500">
                          {topic.era} · {topic.nobilityRank}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-700">
                        {topic.region}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${
                            TONE_BADGE_CLASS[topic.tone] || ""
                          }`}
                        >
                          {topic.tone}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs font-bold text-[#8B1E24]">
                        {topic.explosionScore}
                      </td>
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={topic.status}
                          onChange={(e) =>
                            handleUpdateTopic(topic.id, {
                              status: e.target.value as TopicStatus,
                            })
                          }
                          className="rounded border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700"
                        >
                          <option value="unread">待审阅</option>
                          <option value="shortlisted">选题池</option>
                          <option value="drafting">写稿中</option>
                          <option value="completed">已完稿</option>
                        </select>
                      </td>
                      <td
                        className="px-4 py-3 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateTopic(topic.id, {
                              isBookmarked: !topic.isBookmarked,
                            })
                          }
                          className={
                            topic.isBookmarked
                              ? "text-[#B5822D]"
                              : "text-stone-400 hover:text-stone-700"
                          }
                        >
                          <Bookmark
                            className={`h-4 w-4 ${
                              topic.isBookmarked ? "fill-current" : ""
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Script Workbench Modal */}
      <TopicWorkbenchModal
        topic={selectedTopic}
        onClose={() => setSelectedId(null)}
        onUpdate={handleUpdateTopic}
        onDelete={handleDeleteTopic}
        onNavigate={handleNavigateSelected}
      />

      {/* New Custom Topic Modal */}
      <NewTopicModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreated={(created) => {
          setTopics((prev) => [...prev, created]);
          setSelectedId(created.id);
        }}
      />
    </div>
  );
}

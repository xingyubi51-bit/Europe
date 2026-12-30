"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Bookmark,
  Copy,
  Check,
  Sparkles,
  Clock,
  BookOpen,
  Flame,
  Scale,
  Trash2,
  Save,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { MedievalTopic, TopicStatus } from "@/types/topic";

interface TopicWorkbenchModalProps {
  topic: MedievalTopic | null;
  onClose: () => void;
  onUpdate: (
    id: number,
    patch: Partial<
      Pick<
        MedievalTopic,
        "status" | "isBookmarked" | "customNotes" | "customTitle"
      >
    >
  ) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
  onNavigate?: (direction: "prev" | "next") => void;
}

const STATUS_OPTIONS: { value: TopicStatus; label: string; color: string }[] = [
  { value: "unread", label: "待审阅", color: "bg-stone-100 text-stone-700 border-stone-300" },
  { value: "shortlisted", label: "已入选题池", color: "bg-amber-50 text-amber-800 border-amber-300" },
  { value: "drafting", label: "撰写稿件中", color: "bg-blue-50 text-blue-800 border-blue-300" },
  { value: "completed", label: "已完稿发布", color: "bg-emerald-50 text-emerald-800 border-emerald-300" },
];

export default function TopicWorkbenchModal({
  topic,
  onClose,
  onUpdate,
  onDelete,
  onNavigate,
}: TopicWorkbenchModalProps) {
  const [customTitle, setCustomTitle] = useState("");
  const [customNotes, setCustomNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);

  useEffect(() => {
    if (topic) {
      setCustomTitle(topic.customTitle || "");
      setCustomNotes(topic.customNotes || "");
      setSavedToast(false);
      setCopiedMd(false);
    }
  }, [topic]);

  useEffect(() => {
    if (!topic) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && onNavigate && document.activeElement?.tagName !== "TEXTAREA" && document.activeElement?.tagName !== "INPUT") {
        onNavigate("prev");
      }
      if (e.key === "ArrowRight" && onNavigate && document.activeElement?.tagName !== "TEXTAREA" && document.activeElement?.tagName !== "INPUT") {
        onNavigate("next");
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [topic, onClose, onNavigate]);

  if (!topic) return null;

  const formattedCode = String(topic.code).padStart(3, "0");

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      await onUpdate(topic.id, {
        customTitle: customTitle.trim() ? customTitle.trim() : null,
        customNotes,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyMarkdown = async () => {
    const title = topic.customTitle || topic.hookTitle;
    const md = `# #${formattedCode} ${title}

- **真实历史人物/事件**：${topic.subjectName} (${topic.originalName})
- **年代**：${topic.era}
- **区域 / 爵位**：${topic.region} · ${topic.nobilityRank}
- **风格**：${topic.tone} | **爆款指数**：${topic.explosionScore}/100

## 核心离谱看点
${topic.summary}

## 30分钟长视频扩写四幕结构
1. **第一幕（引子钩子）**：${topic.scriptOutline.openingHook}
2. **第二幕（历史与法理铺垫）**：${topic.scriptOutline.historicalSetup}
3. **第三幕（核心冲突与高潮名场面）**：${topic.scriptOutline.climaxActs}
4. **第四幕（结局反转与余波）**：${topic.scriptOutline.twistAndAftermath}

## 考据关键词
${topic.scriptOutline.researchKeywords.map((k) => `- ${k}`).join("\n")}

${customNotes ? `## 个人分镜与改稿笔记\n${customNotes}\n` : ""}`;

    await navigator.clipboard.writeText(md);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2200);
  };

  const handleCopyKeyword = async (kw: string) => {
    await navigator.clipboard.writeText(kw);
    setCopiedKeyword(kw);
    setTimeout(() => setCopiedKeyword(null), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-stone-300 bg-[#FAF7F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300/80 bg-[#F1EBD9] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded bg-[#8B1E24] px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-white">
              NO.{formattedCode}
            </span>
            <span className="rounded border border-stone-300 bg-white/80 px-2.5 py-0.5 text-xs font-medium text-stone-800">
              {topic.region}
            </span>
            <span className="rounded border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
              {topic.nobilityRank}
            </span>
            <span className="text-xs font-medium text-stone-600">
              {topic.era}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {onNavigate && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate("prev")}
                  title="上一条 (←)"
                  className="rounded-lg border border-stone-300 bg-white/80 p-1.5 text-stone-700 hover:bg-white transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("next")}
                  title="下一条 (→)"
                  className="rounded-lg border border-stone-300 bg-white/80 p-1.5 text-stone-700 hover:bg-white transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() =>
                onUpdate(topic.id, { isBookmarked: !topic.isBookmarked })
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                topic.isBookmarked
                  ? "border-[#B5822D] bg-[#B5822D] text-white"
                  : "border-stone-300 bg-white/80 text-stone-700 hover:bg-white"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${
                  topic.isBookmarked ? "fill-current" : ""
                }`}
              />
              {topic.isBookmarked ? "已收藏" : "收藏"}
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white/80 px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-white transition"
            >
              {copiedMd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  已复制大纲
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  复制MD大纲
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-200/70 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-8">
          {/* Title & Subject */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1 font-semibold text-[#8B1E24]">
                <Flame className="h-3.5 w-3.5" />
                爆款指数 {topic.explosionScore}/100
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#B5822D]" />
                30分钟长视频潜力：{"★".repeat(topic.depthScore)}
              </span>
              <span>·</span>
              <span className="rounded bg-stone-200/70 px-2 py-0.5 font-medium text-stone-800">
                {topic.tone} · {topic.entityType}
              </span>
            </div>

            <h2 className="font-editorial text-xl font-bold leading-snug text-[#1C1917] sm:text-2xl">
              {topic.hookTitle}
            </h2>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg border border-stone-200 bg-white/70 px-4 py-2.5 text-sm">
              <span className="font-semibold text-stone-900">
                真实史料主体：{topic.subjectName}
              </span>
              <span className="font-mono text-xs text-stone-500">
                [{topic.originalName}]
              </span>
            </div>
          </div>

          {/* Core Summary */}
          <div className="rounded-xl border border-stone-300/70 bg-white/90 p-4 sm:p-5">
            <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B1E24]">
              <BookOpen className="h-4 w-4" />
              核心离谱事实摘要
            </h3>
            <p className="text-sm leading-relaxed text-stone-800 sm:text-[15px]">
              {topic.summary}
            </p>
          </div>

          {/* 30-Minute Script Expansion Outline */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#1C1917]">
                <Sparkles className="h-4 w-4 text-[#B5822D]" />
                30分钟深度讲书 / 长视频四幕扩写架构
              </h3>
              <span className="text-xs text-stone-500">
                约 6,500–8,500 字口播体量
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-stone-300/70 bg-white p-4">
                <div className="mb-1.5 text-xs font-bold text-[#8B1E24]">
                  第一幕 · 悬念钩子 (00:00–03:00)
                </div>
                <p className="text-sm leading-relaxed text-stone-700">
                  {topic.scriptOutline.openingHook}
                </p>
              </div>

              <div className="rounded-xl border border-stone-300/70 bg-white p-4">
                <div className="mb-1.5 text-xs font-bold text-[#B5822D]">
                  第二幕 · 制度与背景铺垫 (03:00–10:00)
                </div>
                <p className="text-sm leading-relaxed text-stone-700">
                  {topic.scriptOutline.historicalSetup}
                </p>
              </div>

              <div className="rounded-xl border border-stone-300/70 bg-white p-4">
                <div className="mb-1.5 text-xs font-bold text-[#2F5D50]">
                  第三幕 · 离谱升级与名场面 (10:00–22:00)
                </div>
                <p className="text-sm leading-relaxed text-stone-700">
                  {topic.scriptOutline.climaxActs}
                </p>
              </div>

              <div className="rounded-xl border border-stone-300/70 bg-white p-4">
                <div className="mb-1.5 text-xs font-bold text-stone-700">
                  第四幕 · 反转收尾与讽刺余波 (22:00–30:00)
                </div>
                <p className="text-sm leading-relaxed text-stone-700">
                  {topic.scriptOutline.twistAndAftermath}
                </p>
              </div>
            </div>
          </div>

          {/* Research Keywords */}
          <div className="space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600">
              <Scale className="h-3.5 w-3.5" />
              一手史料检索关键词（点击复制）
            </h4>
            <div className="flex flex-wrap gap-2">
              {topic.scriptOutline.researchKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => handleCopyKeyword(kw)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1 font-mono text-xs text-stone-700 hover:border-[#8B1E24] hover:text-[#8B1E24] transition"
                >
                  {copiedKeyword === kw ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-60" />
                  )}
                  {kw}
                </button>
              ))}
            </div>
          </div>

          {/* Creator Workspace Controls */}
          <div className="space-y-4 rounded-xl border border-stone-300 bg-[#F4EFE4] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-stone-900">
                创作者选题工作台（自动存入 PostgreSQL）
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdate(topic.id, { status: opt.value })}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      topic.status === opt.value
                        ? `${opt.color} ring-2 ring-stone-900/15`
                        : "border-stone-300 bg-white/70 text-stone-600 hover:bg-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                二创自拟视频标题（可选，覆盖默认标题方便自己测试AB标题）
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="例如：硬核中世纪#12：这个德国公爵把教皇的特使堵在桥上..."
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#8B1E24] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                分镜灵感 / 参考文献 / 口播段子备忘录
              </label>
              <textarea
                rows={3}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="记录准备引用的历史地图、B站片头切入点、玩梗吐槽笔记..."
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#8B1E24] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                {topic.isCustom && onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(topic.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    删除自建选题
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E24] px-4 py-2 text-xs font-semibold text-white hover:bg-[#73161B] disabled:opacity-60 transition"
              >
                {savedToast ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    已保存到数据库
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "保存中..." : "保存标题与笔记"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

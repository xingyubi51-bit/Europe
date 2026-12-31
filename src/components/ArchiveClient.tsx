"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Download,
  Eye,
  FileText,
  Filter,
  Flame,
  Layers,
  MessageSquarePlus,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";

export interface DossierSummary {
  id: number;
  caseCode: string;
  title: string;
  subtitle: string;
  originalTitle: string;
  year: string;
  eraLabel: string;
  location: string;
  categoryLabel: string;
  atmosphereTag: string;
  coverImage: string;
  hookText: string;
  hookDurationSec: number;
  selectionReason: string;
  factBoundaryNote: string;
  cjkCharCount: number;
  totalCharCount: number;
  readMinutes: number;
  sortOrder: number;
  chapterCount: number;
  progress: {
    lastChapterOrder: number;
    completedChapters: number[];
  };
}

export interface DossierChapter {
  id: number;
  dossierId: number;
  chapterOrder: number;
  actLabel: string;
  title: string;
  leadSummary: string;
  content: string;
  cjkCharCount: number;
}

export interface EvidenceNode {
  id: number;
  dossierId: number;
  nodeOrder: number;
  timeMarker: string;
  title: string;
  detail: string;
  nodeType: string;
}

export interface ReaderNote {
  id: number;
  dossierId: number;
  authorName: string;
  hypothesisTag: string;
  content: string;
  createdAt: string;
}

export interface DossierDetailPayload {
  dossier: DossierSummary;
  chapters: DossierChapter[];
  evidence: EvidenceNode[];
  notes: ReaderNote[];
  progress: {
    lastChapterOrder: number;
    completedChapters: number[];
  };
}

export interface CatalogItem {
  id: number;
  externalId: number;
  code: string;
  title: string;
  originalTitle: string;
  year: string;
  era: string;
  location: string;
  region: string;
  category: string;
  statusTag: string;
  complexity: number;
  summary: string;
  isFeatured: number;
}

interface ArchiveClientProps {
  initialDossiers: DossierSummary[];
  initialDetail: DossierDetailPayload;
  initialTotalCatalog: number;
}

const CATEGORY_LABELS: Record<string, string> = {
  all: "全部类型",
  "serial-homicide": "连环与灭门惨案",
  disappearance: "人间蒸发与失踪",
  "locked-room": "密室与反常死亡",
  "political-conspiracy": "政治暗杀与权谋",
  "maritime-aviation": "海空幽灵迷航",
  "cipher-art": "密码与奇书失窃",
  "espionage-coldwar": "冷战谍战与间谍",
  "mass-enigma": "群体异象与自然谜团",
};

const ERA_LABELS: Record<string, string> = {
  all: "全部年代",
  ancient: "古代与中世纪",
  "early-modern": "近代 (1500–1899)",
  "early-20c": "20世纪前半叶",
  "cold-war": "冷战时代 (1950–1989)",
  contemporary: "当代 (1990–至今)",
};

export default function ArchiveClient({
  initialDossiers,
  initialDetail,
  initialTotalCatalog,
}: ArchiveClientProps) {
  const [viewMode, setViewMode] = useState<"studio" | "catalog">("studio");
  const [dossierList, setDossierList] = useState<DossierSummary[]>(initialDossiers);
  const [activeCode, setActiveCode] = useState<string>(
    initialDetail.dossier.caseCode
  );
  const [detail, setDetail] = useState<DossierDetailPayload>(initialDetail);
  const [loadingDossier, setLoadingDossier] = useState(false);

  // Reading controls
  const [readLayout, setReadLayout] = useState<"layer" | "full">("layer");
  const [activeChapterOrder, setActiveChapterOrder] = useState<number>(
    initialDetail.progress?.lastChapterOrder || 1
  );
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg">("md");
  const [copiedFull, setCopiedFull] = useState(false);

  // 5-10s Cold-Open Hook timer & optional speech
  const [hookRunning, setHookRunning] = useState(false);
  const [hookElapsedMs, setHookElapsedMs] = useState(0);
  const hookTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [speakingHook, setSpeakingHook] = useState(false);

  // Right / bottom panel tab
  const [sideTab, setSideTab] = useState<"evidence" | "notes">("evidence");
  const [evidenceFilter, setEvidenceFilter] = useState<
    "all" | "fact" | "anomaly" | "hypothesis"
  >("all");

  // Notes form
  const [noteAuthor, setNoteAuthor] = useState("");
  const [noteTag, setNoteTag] = useState("现场疑点");
  const [noteContent, setNoteContent] = useState("");
  const [submittingNote, setSubmittingNote] = useState(false);

  // 200-Case Catalog
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogQuery, setCatalogQuery] = useState("");
  const [catalogCategory, setCatalogCategory] = useState("all");
  const [catalogEra, setCatalogEra] = useState("all");

  const readerTopRef = useRef<HTMLDivElement | null>(null);

  const totalCjkAll = useMemo(
    () => dossierList.reduce((sum, d) => sum + d.cjkCharCount, 0),
    [dossierList]
  );

  // Switch dossier
  async function selectDossier(code: string) {
    stopHookDemo();
    setViewMode("studio");
    if (code === activeCode && detail.dossier.caseCode === code) {
      readerTopRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setLoadingDossier(true);
    setActiveCode(code);
    try {
      const res = await fetch(`/api/dossiers/${encodeURIComponent(code)}`);
      if (res.ok) {
        const data: DossierDetailPayload = await res.json();
        setDetail(data);
        setActiveChapterOrder(data.progress?.lastChapterOrder || 1);
        setEvidenceFilter("all");
        setTimeout(() => {
          readerTopRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 60);
      }
    } finally {
      setLoadingDossier(false);
    }
  }

  // Hook 9-sec teleprompter
  function startHookDemo(withSpeech: boolean) {
    stopHookDemo();
    setHookRunning(true);
    setHookElapsedMs(0);
    const totalMs = (detail.dossier.hookDurationSec || 9) * 1000;
    const startedAt = Date.now();
    hookTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed >= totalMs) {
        setHookElapsedMs(totalMs);
        setHookRunning(false);
        if (hookTimerRef.current) clearInterval(hookTimerRef.current);
      } else {
        setHookElapsedMs(elapsed);
      }
    }, 50);

    if (
      withSpeech &&
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(detail.dossier.hookText);
      utter.lang = "zh-CN";
      utter.rate = 1.05;
      utter.pitch = 0.85;
      utter.onend = () => setSpeakingHook(false);
      utter.onerror = () => setSpeakingHook(false);
      setSpeakingHook(true);
      window.speechSynthesis.speak(utter);
    }
  }

  function stopHookDemo() {
    if (hookTimerRef.current) {
      clearInterval(hookTimerRef.current);
      hookTimerRef.current = null;
    }
    setHookRunning(false);
    setHookElapsedMs(0);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingHook(false);
  }

  useEffect(() => {
    return () => {
      if (hookTimerRef.current) clearInterval(hookTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Save reading progress to PostgreSQL
  async function updateProgress(
    nextChapterOrder: number,
    markCompletedOrder?: number
  ) {
    const existingSet = new Set(detail.progress?.completedChapters || []);
    if (markCompletedOrder) existingSet.add(markCompletedOrder);
    const nextCompleted = Array.from(existingSet).sort((a, b) => a - b);

    setActiveChapterOrder(nextChapterOrder);
    setDetail((prev) => ({
      ...prev,
      progress: {
        lastChapterOrder: nextChapterOrder,
        completedChapters: nextCompleted,
      },
    }));
    setDossierList((prev) =>
      prev.map((d) =>
        d.caseCode === detail.dossier.caseCode
          ? {
              ...d,
              progress: {
                lastChapterOrder: nextChapterOrder,
                completedChapters: nextCompleted,
              },
            }
          : d
      )
    );

    try {
      await fetch(
        `/api/dossiers/${encodeURIComponent(detail.dossier.caseCode)}/progress`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lastChapterOrder: nextChapterOrder,
            completedChapters: nextCompleted,
          }),
        }
      );
    } catch {
      // ignore network jitter
    }
  }

  async function handleCopyFullText() {
    const compiled = [
      `【${detail.dossier.caseCode}】${detail.dossier.title}`,
      detail.dossier.subtitle,
      "",
      `[开篇 ${detail.dossier.hookDurationSec} 秒悬疑钩子]`,
      detail.dossier.hookText,
      "",
      ...detail.chapters.flatMap((ch) => [
        `## ${ch.actLabel}：${ch.title}`,
        ch.leadSummary,
        "",
        ch.content,
        "",
      ]),
    ].join("\n");

    await navigator.clipboard.writeText(compiled);
    setCopiedFull(true);
    setTimeout(() => setCopiedFull(false), 2200);
  }

  // Investigator Notes CRUD
  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteContent.trim() || submittingNote) return;
    setSubmittingNote(true);
    try {
      const res = await fetch(
        `/api/dossiers/${encodeURIComponent(detail.dossier.caseCode)}/notes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName: noteAuthor.trim() || "深夜档案员",
            hypothesisTag: noteTag,
            content: noteContent.trim(),
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        setDetail((prev) => ({ ...prev, notes: data.notes }));
        setNoteContent("");
      }
    } finally {
      setSubmittingNote(false);
    }
  }

  async function handleDeleteNote(noteId: number) {
    const res = await fetch(
      `/api/dossiers/${encodeURIComponent(detail.dossier.caseCode)}/notes?id=${noteId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      const data = await res.json();
      setDetail((prev) => ({ ...prev, notes: data.notes }));
    }
  }

  // Load 200-case archive catalog when tab opens or filters change
  useEffect(() => {
    if (viewMode !== "catalog") return;
    const timer = setTimeout(async () => {
      setCatalogLoading(true);
      try {
        const params = new URLSearchParams();
        if (catalogQuery.trim()) params.set("q", catalogQuery.trim());
        if (catalogCategory !== "all") params.set("category", catalogCategory);
        if (catalogEra !== "all") params.set("era", catalogEra);
        const res = await fetch(`/api/catalog?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setCatalogItems(data.cases || []);
        }
      } finally {
        setCatalogLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [viewMode, catalogQuery, catalogCategory, catalogEra]);

  const currentChapter =
    detail.chapters.find((c) => c.chapterOrder === activeChapterOrder) ||
    detail.chapters[0];

  const hookDurationMs = (detail.dossier.hookDurationSec || 9) * 1000;
  const hookProgressPct = Math.min(100, (hookElapsedMs / hookDurationMs) * 100);
  const hookRevealChars = hookRunning
    ? Math.max(
        6,
        Math.ceil((hookElapsedMs / hookDurationMs) * detail.dossier.hookText.length)
      )
    : detail.dossier.hookText.length;

  const filteredEvidence = detail.evidence.filter(
    (ev) => evidenceFilter === "all" || ev.nodeType === evidenceFilter
  );

  const proseSizeClass =
    fontScale === "sm"
      ? "text-[15.5px] leading-[1.85]"
      : fontScale === "lg"
      ? "text-[18.5px] leading-[1.95]"
      : "text-[17px] leading-[1.9]";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Top Archive Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#08090c]/90 backdrop-blur-md font-ui">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-900/60 bg-red-950/40 text-red-400 shadow-[0_0_20px_rgba(185,28,28,0.2)]">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-wider text-zinc-100">
                  深夜档案局 · 悬疑实录精编
                </span>
                <span className="hidden rounded border border-amber-700/40 bg-amber-950/40 px-2 py-0.5 text-[11px] text-amber-300 sm:inline-block">
                  Europe.git 精选深挖版
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                已实录 {dossierList.length} 宗万字级悬案（合计{" "}
                {totalCjkAll.toLocaleString()} 纯汉字） · 绝不编造 · 区分铁证与推演
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("studio")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                viewMode === "studio"
                  ? "border border-red-800/70 bg-red-950/60 text-red-200 shadow-inner"
                  : "border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              精选万字卷宗 ({dossierList.length})
            </button>
            <button
              onClick={() => setViewMode("catalog")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                viewMode === "catalog"
                  ? "border border-amber-700/70 bg-amber-950/50 text-amber-200"
                  : "border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              原始二百案总库 ({initialTotalCatalog})
            </button>
          </nav>
        </div>
      </header>

      {viewMode === "catalog" ? (
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 font-ui">
          <div className="mb-8 rounded-2xl border border-zinc-800/90 bg-[#101218] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-amber-400/90">
                  SOURCE REPOSITORY · XINGYUBI51-BIT/EUROPE.GIT
                </p>
                <h1 className="mt-2 font-editorial text-2xl font-bold text-zinc-100 sm:text-3xl">
                  二百宗未解悬案原始总库索引
                </h1>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">
                  原库按时间线从公元前1323年的图坦卡蒙排到当代中本聪。由于按顺序开篇的前几宗古代谜案史料残缺严重、难以展开细节密度，本工作室刻意绕开顺序，从中筛选出最具画面压迫感、法医档案最扎实的{" "}
                  <span className="text-red-300 font-medium">
                    FILE-034、FILE-170、FILE-072
                  </span>{" "}
                  三宗悬案，逐一扩写为超过一万纯汉字的层层剥茧长文。
                </p>
              </div>
              <button
                onClick={() => setViewMode("studio")}
                className="rounded-lg border border-red-800/60 bg-red-950/50 px-4 py-2 text-xs font-medium text-red-200 hover:bg-red-900/60 transition"
              >
                返回万字精读室
              </button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  value={catalogQuery}
                  onChange={(e) => setCatalogQuery(e.target.value)}
                  placeholder="搜索编号、案名、地点或关键词..."
                  className="w-full rounded-lg border border-zinc-800 bg-[#090a0e] py-2 pl-9 pr-3 text-sm text-zinc-200 placeholder:text-zinc-500 focus:border-amber-700 focus:outline-none"
                />
              </div>
              <div className="relative">
                <Filter className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <select
                  value={catalogCategory}
                  onChange={(e) => setCatalogCategory(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#090a0e] py-2 pl-9 pr-3 text-sm text-zinc-200 focus:border-amber-700 focus:outline-none"
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <select
                  value={catalogEra}
                  onChange={(e) => setCatalogEra(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#090a0e] px-3 py-2 text-sm text-zinc-200 focus:border-amber-700 focus:outline-none"
                >
                  {Object.entries(ERA_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {catalogLoading ? (
            <div className="py-16 text-center text-sm text-zinc-500">
              正在从 PostgreSQL 档案库检索卷宗...
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {catalogItems.map((item) => {
                const isFeatured = item.isFeatured === 1;
                return (
                  <article
                    key={item.id}
                    className={`flex flex-col justify-between rounded-xl border p-5 transition ${
                      isFeatured
                        ? "border-red-800/70 bg-gradient-to-b from-red-950/30 to-[#101218] shadow-[0_0_24px_rgba(127,29,29,0.18)]"
                        : "border-zinc-800/80 bg-[#0f1116] hover:border-zinc-700"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-amber-400/90">
                          {item.code} · {item.year}
                        </span>
                        {isFeatured ? (
                          <span className="rounded-full border border-red-700/60 bg-red-950/80 px-2.5 py-0.5 text-[11px] font-medium text-red-200">
                            万字精编已上线
                          </span>
                        ) : (
                          <span className="rounded bg-zinc-800/80 px-2 py-0.5 text-[11px] text-zinc-400">
                            {CATEGORY_LABELS[item.category] || item.category}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2.5 font-editorial text-base font-bold text-zinc-100 leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-500">
                        {item.location} · 复杂度 {item.complexity}/5
                      </p>
                      <p className="mt-3 text-xs leading-relaxed text-zinc-400 line-clamp-4">
                        {item.summary}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-zinc-800/70 flex items-center justify-between">
                      <span className="text-[11px] text-zinc-500">
                        {item.statusTag}
                      </span>
                      {isFeatured && (
                        <button
                          onClick={() => selectDossier(item.code)}
                          className="rounded-md bg-red-800/80 px-3 py-1 text-xs font-medium text-red-50 hover:bg-red-700 transition"
                        >
                          阅读万字全稿
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      ) : (
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">
          {/* Curated 3 Flagship Selector */}
          <section aria-label="精选悬疑卷宗">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4 font-ui">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-red-400/90">
                  CURATED SUSPENSE DOSSIERS · NON-CHRONOLOGICAL SELECTION
                </p>
                <h1 className="mt-1.5 font-editorial text-2xl font-bold text-zinc-100 sm:text-3xl">
                  从二百宗悬案中挑出的三把暗夜手术刀
                </h1>
              </div>
              <p className="max-w-xl text-xs leading-relaxed text-zinc-400">
                跳过顺序排在前面的古代传说，精选民俗恐怖、数字雨林惊悚与冷战谍报三类高张力实案。每一部均附带{" "}
                <span className="text-amber-300">5–10秒开场钩子</span>、
                <span className="text-zinc-200">七层抽丝剥茧叙事</span>与{" "}
                <span className="text-red-300">一万一千字以上无注水全稿</span>。
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {dossierList.map((item) => {
                const isSelected = item.caseCode === activeCode;
                const completedCount = item.progress?.completedChapters?.length || 0;
                return (
                  <button
                    key={item.caseCode}
                    type="button"
                    onClick={() => selectDossier(item.caseCode)}
                    className={`group text-left rounded-2xl border overflow-hidden transition-all duration-200 flex flex-col ${
                      isSelected
                        ? "border-red-700/80 bg-[#141115] shadow-[0_0_35px_rgba(153,27,27,0.28)] ring-1 ring-red-700/40"
                        : "border-zinc-800/85 bg-[#101217] hover:border-zinc-700 hover:bg-[#13161d]"
                    }`}
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-zinc-950">
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-95"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101217] via-black/40 to-transparent" />
                      <div className="absolute left-3.5 top-3.5 flex items-center gap-2 font-ui">
                        <span className="rounded bg-black/75 border border-zinc-700/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                          {item.caseCode}
                        </span>
                        <span className="rounded bg-red-950/85 border border-red-800/60 px-2 py-0.5 text-[11px] text-red-200">
                          {item.atmosphereTag}
                        </span>
                      </div>
                      <div className="absolute right-3.5 top-3.5 rounded bg-black/75 border border-zinc-700/80 px-2 py-0.5 font-ui text-[11px] font-medium text-emerald-300">
                        {item.cjkCharCount.toLocaleString()} 纯汉字
                      </div>
                      <div className="absolute bottom-3 left-3.5 right-3.5">
                        <p className="font-ui text-[11px] text-zinc-300/90">
                          {item.year} · {item.location}
                        </p>
                        <h2 className="mt-0.5 font-editorial text-lg font-bold text-zinc-50 leading-snug">
                          {item.title}
                        </h2>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4 font-ui">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-amber-400/90 mb-1">
                          前 {item.hookDurationSec} 秒冰点开场
                        </p>
                        <p className="text-xs leading-relaxed text-zinc-300/90 line-clamp-3">
                          “{item.hookText}”
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px]">
                        <span className="text-zinc-400">
                          {item.chapterCount} 层剥茧 · 已读 {completedCount}/
                          {item.chapterCount}
                        </span>
                        <span
                          className={`font-medium ${
                            isSelected ? "text-red-300" : "text-amber-300"
                          }`}
                        >
                          {isSelected ? "当前正在研读 →" : "调阅全卷 →"}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Dossier Workspace */}
          <div ref={readerTopRef} className="mt-10 scroll-mt-20">
            {loadingDossier ? (
              <div className="rounded-2xl border border-zinc-800 bg-[#101217] py-20 text-center font-ui text-sm text-zinc-400">
                正在调取加密卷宗档案...
              </div>
            ) : (
              <div className="space-y-6">
                {/* Cold-Open 5-10s Hook Stage + Selection & Fact Boundary */}
                <section className="rounded-2xl border border-red-900/50 bg-gradient-to-br from-[#161013] via-[#111319] to-[#0c0e13] p-5 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800/80 pb-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-ui text-xs">
                        <span className="rounded bg-red-950/90 border border-red-800/60 px-2.5 py-0.5 font-mono font-semibold text-red-200">
                          {detail.dossier.caseCode}
                        </span>
                        <span className="text-amber-300/90">
                          {detail.dossier.originalTitle}
                        </span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-300">
                          约 {detail.dossier.cjkCharCount.toLocaleString()} 纯汉字（总计{" "}
                          {detail.dossier.totalCharCount.toLocaleString()} 字符）
                        </span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-400">
                          深读约 {detail.dossier.readMinutes} 分钟
                        </span>
                      </div>
                      <h2 className="mt-2.5 font-editorial text-2xl font-bold text-zinc-50 sm:text-3xl">
                        {detail.dossier.title}
                      </h2>
                      <p className="mt-1.5 text-sm text-zinc-400 font-ui">
                        {detail.dossier.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 font-ui">
                      <button
                        type="button"
                        onClick={handleCopyFullText}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/80 px-3 py-2 text-xs font-medium text-zinc-200 hover:border-amber-600/70 hover:text-amber-200 transition"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {copiedFull ? "已复制万字全稿" : "复制万字全稿"}
                      </button>
                      <a
                        href={`/api/dossiers/${encodeURIComponent(
                          detail.dossier.caseCode
                        )}?format=markdown`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-700/60 bg-amber-950/40 px-3 py-2 text-xs font-medium text-amber-200 hover:bg-amber-900/50 transition"
                      >
                        <Download className="h-3.5 w-3.5" />
                        导出 Markdown
                      </a>
                    </div>
                  </div>

                  {/* 5-10s Hook Teleprompter Box */}
                  <div className="mt-5 rounded-xl border border-red-800/50 bg-[#09090d]/90 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 font-ui">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-red-300">
                          开篇黄金 {detail.dossier.hookDurationSec} 秒 · 冰点悬疑钩子（口播试演台）
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {!hookRunning ? (
                          <>
                            <button
                              type="button"
                              onClick={() => startHookDemo(false)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-red-800/70 bg-red-950/70 px-3 py-1.5 text-xs font-medium text-red-100 hover:bg-red-900/80 transition"
                            >
                              <Play className="h-3 w-3" />
                              开启 {detail.dossier.hookDurationSec} 秒节奏试读
                            </button>
                            <button
                              type="button"
                              onClick={() => startHookDemo(true)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 transition"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              语音试听
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={stopHookDemo}
                            className="inline-flex items-center gap-1.5 rounded-md border border-amber-700 bg-amber-950/70 px-3 py-1.5 text-xs font-medium text-amber-200"
                          >
                            <Square className="h-3 w-3" />
                            停止 ({(hookElapsedMs / 1000).toFixed(1)}s /{" "}
                            {detail.dossier.hookDurationSec}s)
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-4 font-editorial text-lg sm:text-xl leading-relaxed text-zinc-100">
                      <span className="text-amber-100">
                        {detail.dossier.hookText.slice(0, hookRevealChars)}
                      </span>
                      {hookRunning && (
                        <span className="text-zinc-600">
                          {detail.dossier.hookText.slice(hookRevealChars)}
                        </span>
                      )}
                    </p>

                    <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full bg-gradient-to-r from-red-700 via-red-500 to-amber-500 transition-all duration-75"
                        style={{
                          width: `${hookRunning || hookElapsedMs > 0 ? hookProgressPct : 0}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Selection Reason + Fact vs Speculation Rule */}
                  <div className="mt-4 grid gap-4 md:grid-cols-2 font-ui">
                    <div className="rounded-xl border border-zinc-800/80 bg-[#0d0f14] p-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        为什么越过前序档案挑出本案
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                        {detail.dossier.selectionReason}
                      </p>
                    </div>
                    <div className="rounded-xl border border-zinc-800/80 bg-[#0d0f14] p-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        史实零编造与推演边界声明
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                        {detail.dossier.factBoundaryNote}
                      </p>
                    </div>
                  </div>
                </section>

                {/* Main 2-Column Reading & Investigation Grid */}
                <div className="grid gap-6 lg:grid-cols-12 items-start">
                  {/* Left Chapter Stepper + Main Prose Column */}
                  <div className="lg:col-span-8 space-y-5">
                    {/* Reader Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800/90 bg-[#101218] px-4 py-3 font-ui">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReadLayout("layer")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                            readLayout === "layer"
                              ? "bg-red-900/70 text-red-100 border border-red-700/60"
                              : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200"
                          }`}
                        >
                          <Layers className="h-3.5 w-3.5" />
                          逐层抽丝剥茧
                        </button>
                        <button
                          type="button"
                          onClick={() => setReadLayout("full")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                            readLayout === "full"
                              ? "bg-amber-900/60 text-amber-100 border border-amber-700/60"
                              : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200"
                          }`}
                        >
                          <FileText className="h-3.5 w-3.5" />
                          万字全卷通读（展开 7 层）
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <span>字号：</span>
                        {(
                          [
                            ["sm", "紧凑"],
                            ["md", "舒适"],
                            ["lg", "大号"],
                          ] as const
                        ).map(([k, label]) => (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setFontScale(k)}
                            className={`rounded px-2 py-1 transition ${
                              fontScale === k
                                ? "bg-zinc-700 text-zinc-100 font-medium"
                                : "bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Layer Stepper Pills */}
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7 font-ui">
                      {detail.chapters.map((ch) => {
                        const isActive =
                          readLayout === "layer" &&
                          ch.chapterOrder === activeChapterOrder;
                        const isDone =
                          detail.progress?.completedChapters?.includes(
                            ch.chapterOrder
                          );
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => {
                              setReadLayout("layer");
                              updateProgress(ch.chapterOrder);
                            }}
                            className={`rounded-lg border px-2.5 py-2 text-left transition ${
                              isActive
                                ? "border-red-700 bg-red-950/60 text-red-100"
                                : isDone
                                ? "border-emerald-900/60 bg-emerald-950/20 text-emerald-200 hover:border-emerald-700/60"
                                : "border-zinc-800 bg-[#0e1015] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                              <span>第{ch.chapterOrder}层</span>
                              {isDone && (
                                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                              )}
                            </div>
                            <div className="mt-0.5 text-[10px] opacity-75">
                              {ch.cjkCharCount} 字
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Prose Body */}
                    <article className="rounded-2xl border border-zinc-800/90 bg-[#0d0f14] p-6 sm:p-10 shadow-xl">
                      {(readLayout === "full"
                        ? detail.chapters
                        : currentChapter
                        ? [currentChapter]
                        : []
                      ).map((ch, idx) => (
                        <section
                          key={ch.id}
                          className={
                            idx > 0
                              ? "mt-14 pt-12 border-t border-zinc-800/80"
                              : ""
                          }
                        >
                          <div className="mb-6">
                            <div className="flex flex-wrap items-center justify-between gap-2 font-ui">
                              <span className="text-xs font-semibold tracking-wider text-red-400">
                                {ch.actLabel}
                              </span>
                              <span className="text-xs text-zinc-500">
                                本层 {ch.cjkCharCount.toLocaleString()} 纯汉字
                              </span>
                            </div>
                            <h3 className="mt-2 font-editorial text-xl font-bold text-zinc-50 sm:text-2xl leading-snug">
                              {ch.title}
                            </h3>
                            <p className="mt-3 rounded-lg border-l-2 border-amber-600/80 bg-amber-950/15 px-4 py-2.5 font-ui text-xs sm:text-sm leading-relaxed text-amber-200/90">
                              {ch.leadSummary}
                            </p>
                          </div>

                          <div
                            className={`dossier-prose font-editorial text-[#e5e0d8] ${proseSizeClass}`}
                          >
                            {ch.content.split("\n\n").map((para, pIdx) => {
                              const isHypothesis =
                                para.includes("推测") ||
                                para.includes("假说") ||
                                para.includes("推演") ||
                                para.includes("剧本");
                              return (
                                <p
                                  key={pIdx}
                                  className={
                                    isHypothesis
                                      ? "border-l-2 border-amber-700/50 pl-4 text-zinc-200"
                                      : ""
                                  }
                                >
                                  {para}
                                </p>
                              );
                            })}
                          </div>
                        </section>
                      ))}

                      {/* Bottom Chapter Navigation */}
                      {readLayout === "layer" && currentChapter && (
                        <div className="mt-10 pt-6 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 font-ui">
                          <button
                            type="button"
                            disabled={currentChapter.chapterOrder <= 1}
                            onClick={() => {
                              updateProgress(currentChapter.chapterOrder - 1);
                              readerTopRef.current?.scrollIntoView({
                                behavior: "smooth",
                              });
                            }}
                            className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs text-zinc-300 disabled:opacity-35 hover:border-zinc-700"
                          >
                            ← 返回上一层
                          </button>

                          {currentChapter.chapterOrder < detail.chapters.length ? (
                            <button
                              type="button"
                              onClick={() => {
                                updateProgress(
                                  currentChapter.chapterOrder + 1,
                                  currentChapter.chapterOrder
                                );
                                readerTopRef.current?.scrollIntoView({
                                  behavior: "smooth",
                                });
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-700/70 bg-red-900/75 px-5 py-2.5 text-xs font-semibold text-red-50 hover:bg-red-800 transition"
                            >
                              标记本层已剥开 · 深入第{" "}
                              {currentChapter.chapterOrder + 1} 层 →
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                updateProgress(
                                  currentChapter.chapterOrder,
                                  currentChapter.chapterOrder
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/70 bg-emerald-900/60 px-5 py-2.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-800/70 transition"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              完成全卷七层剥茧（已存档至数据库）
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  </div>

                  {/* Right Investigation Sidebar: Evidence Timeline & PostgreSQL Reader Notes */}
                  <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20 font-ui">
                    <div className="rounded-2xl border border-zinc-800/90 bg-[#101218] overflow-hidden">
                      <div className="grid grid-cols-2 border-b border-zinc-800">
                        <button
                          type="button"
                          onClick={() => setSideTab("evidence")}
                          className={`flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition ${
                            sideTab === "evidence"
                              ? "bg-[#171922] text-amber-300 border-b-2 border-amber-500"
                              : "text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          证据与假说对照 ({detail.evidence.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSideTab("notes")}
                          className={`flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition ${
                            sideTab === "notes"
                              ? "bg-[#171922] text-red-300 border-b-2 border-red-500"
                              : "text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <MessageSquarePlus className="h-3.5 w-3.5" />
                          调查员批注 ({detail.notes.length})
                        </button>
                      </div>

                      {sideTab === "evidence" ? (
                        <div className="p-4">
                          <div className="mb-3 flex flex-wrap gap-1.5">
                            {(
                              [
                                ["all", "全部节点"],
                                ["fact", "铁证事实"],
                                ["anomaly", "现场异象"],
                                ["hypothesis", "刑事推演"],
                              ] as const
                            ).map(([k, label]) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => setEvidenceFilter(k)}
                                className={`rounded-md px-2.5 py-1 text-[11px] transition ${
                                  evidenceFilter === k
                                    ? "bg-zinc-700 text-zinc-100 font-medium"
                                    : "bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>

                          <div className="space-y-3 max-h-[62vh] overflow-y-auto pr-1">
                            {filteredEvidence.map((ev) => {
                              const badge =
                                ev.nodeType === "fact"
                                  ? {
                                      label: "档案事实",
                                      cls: "border-emerald-800/60 bg-emerald-950/50 text-emerald-300",
                                    }
                                  : ev.nodeType === "anomaly"
                                  ? {
                                      label: "反常疑点",
                                      cls: "border-red-800/60 bg-red-950/50 text-red-300",
                                    }
                                  : {
                                      label: "推演假说",
                                      cls: "border-amber-700/60 bg-amber-950/50 text-amber-300",
                                    };
                              return (
                                <div
                                  key={ev.id}
                                  className="rounded-xl border border-zinc-800/80 bg-[#0a0c10] p-3.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                                      <Clock className="h-3 w-3 text-zinc-500" />
                                      {ev.timeMarker}
                                    </span>
                                    <span
                                      className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${badge.cls}`}
                                    >
                                      {badge.label}
                                    </span>
                                  </div>
                                  <h4 className="mt-1.5 text-xs font-semibold text-zinc-100">
                                    {ev.title}
                                  </h4>
                                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                                    {ev.detail}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 space-y-4">
                          <form onSubmit={handleAddNote} className="space-y-2.5">
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                value={noteAuthor}
                                onChange={(e) => setNoteAuthor(e.target.value)}
                                placeholder="署名（如：深夜档案员）"
                                className="rounded-lg border border-zinc-800 bg-[#090a0e] px-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-red-700 focus:outline-none"
                              />
                              <select
                                value={noteTag}
                                onChange={(e) => setNoteTag(e.target.value)}
                                className="rounded-lg border border-zinc-800 bg-[#090a0e] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-red-700 focus:outline-none"
                              >
                                <option value="现场疑点">现场疑点</option>
                                <option value="动机推演">动机推演</option>
                                <option value="法医矛盾">法医矛盾</option>
                                <option value="第三方猜想">第三方猜想</option>
                              </select>
                            </div>
                            <textarea
                              rows={3}
                              value={noteContent}
                              onChange={(e) => setNoteContent(e.target.value)}
                              placeholder="写下你对本案的推理或疑点笔记（将持久化保存至 PostgreSQL）..."
                              className="w-full rounded-lg border border-zinc-800 bg-[#090a0e] p-3 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-red-700 focus:outline-none"
                            />
                            <button
                              type="submit"
                              disabled={submittingNote || !noteContent.trim()}
                              className="w-full rounded-lg bg-red-900/80 py-2 text-xs font-semibold text-red-50 hover:bg-red-800 disabled:opacity-40 transition"
                            >
                              {submittingNote ? "正在归档..." : "提交推理批注"}
                            </button>
                          </form>

                          <div className="space-y-2.5 max-h-[45vh] overflow-y-auto pr-1">
                            {detail.notes.map((n) => (
                              <div
                                key={n.id}
                                className="rounded-xl border border-zinc-800/80 bg-[#0a0c10] p-3"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-zinc-200">
                                      {n.authorName}
                                    </span>
                                    <span className="rounded bg-amber-950/60 border border-amber-800/50 px-1.5 py-0.5 text-[10px] text-amber-300">
                                      {n.hypothesisTag}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteNote(n.id)}
                                    title="删除批注"
                                    className="text-zinc-500 hover:text-red-400 transition"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                                  {n.content}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Quick Progress Reset */}
                    <div className="rounded-xl border border-zinc-800/70 bg-[#0d0f14] p-4 flex items-center justify-between text-xs text-zinc-400">
                      <span>
                        已剥开{" "}
                        <strong className="text-zinc-100">
                          {detail.progress?.completedChapters?.length || 0}
                        </strong>{" "}
                        / {detail.chapters.length} 层真相
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          setDetail((prev) => ({
                            ...prev,
                            progress: {
                              lastChapterOrder: 1,
                              completedChapters: [],
                            },
                          }));
                          setActiveChapterOrder(1);
                          await fetch(
                            `/api/dossiers/${encodeURIComponent(
                              detail.dossier.caseCode
                            )}/progress`,
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                lastChapterOrder: 1,
                                completedChapters: [],
                              }),
                            }
                          );
                        }}
                        className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200"
                      >
                        <RotateCcw className="h-3 w-3" />
                        重置进度
                      </button>
                    </div>
                  </aside>
                </div>
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}

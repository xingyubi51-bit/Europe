import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  Download,
  Shuffle,
  RotateCcw,
  FolderOpen,
  Star,
  BookOpen,
  SlidersHorizontal,
  Check,
  Copy,
} from 'lucide-react';
import { ALL_CASES } from './data/cases';
import {
  CATEGORY_LABELS,
  CategoryKey,
  ERA_LABELS,
  EraKey,
  REGION_LABELS,
  RegionKey,
  UnsolvedCase,
} from './types/case';
import { CaseCard } from './components/CaseCard';
import { CaseDrawer } from './components/CaseDrawer';
import {
  downloadMarkdownFile,
  formatBatchMarkdown,
} from './utils/exportMarkdown';

type ViewTab = 'all' | 'five-star' | 'bookmarked';
type PageMode = 'batch' | 'show-all';

const BOOKMARKS_KEY = 'unsolved_archive_200_bookmarks_v1';
const NOTES_KEY = 'unsolved_archive_200_notes_v1';
const PAGE_SIZE = 40;

export function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEra, setSelectedEra] = useState<EraKey | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | 'all'>('all');
  const [selectedRegion, setSelectedRegion] = useState<RegionKey | 'all'>('all');
  const [viewTab, setViewTab] = useState<ViewTab>('all');
  const [pageMode, setPageMode] = useState<PageMode>('batch');
  const [currentPage, setCurrentPage] = useState(1);

  const [bookmarks, setBookmarks] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notes, setNotes] = useState<Record<number, string>>(() => {
    try {
      const saved = localStorage.getItem(NOTES_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeCase, setActiveCase] = useState<UnsolvedCase | null>(null);
  const [copiedSummaryList, setCopiedSummaryList] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage quota errors
    }
  }, [notes]);

  const fiveStarCount = useMemo(
    () => ALL_CASES.filter((c) => c.complexity === 5).length,
    []
  );

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_CASES.filter((c) => {
      if (viewTab === 'five-star' && c.complexity !== 5) return false;
      if (viewTab === 'bookmarked' && !bookmarks.includes(c.id)) return false;
      if (selectedEra !== 'all' && c.era !== selectedEra) return false;
      if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
      if (selectedRegion !== 'all' && c.region !== selectedRegion) return false;

      if (!q) return true;
      const haystack = [
        c.code,
        c.title,
        c.originalTitle,
        c.year,
        c.location,
        c.statusTag,
        c.summary,
        c.expansionCore,
        ...c.angles,
        ...c.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    searchQuery,
    viewTab,
    bookmarks,
    selectedEra,
    selectedCategory,
    selectedRegion,
  ]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, viewTab, selectedEra, selectedCategory, selectedRegion]);

  const totalPages = Math.max(1, Math.ceil(filteredCases.length / PAGE_SIZE));

  const visibleCases = useMemo(() => {
    if (pageMode === 'show-all') return filteredCases;
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCases.slice(start, start + PAGE_SIZE);
  }, [filteredCases, pageMode, currentPage]);

  const toggleBookmark = (id: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveNote = (id: number, value: string) => {
    setNotes((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedEra('all');
    setSelectedCategory('all');
    setSelectedRegion('all');
    setViewTab('all');
    setCurrentPage(1);
  };

  const handlePickRandom = () => {
    const pool = filteredCases.length > 0 ? filteredCases : ALL_CASES;
    const randomItem = pool[Math.floor(Math.random() * pool.length)];
    setActiveCase(randomItem);
  };

  const handleExportFiltered = () => {
    const label =
      viewTab === 'bookmarked'
        ? '我的万字长文选题本'
        : viewTab === 'five-star'
        ? '5星史诗潜力悬案精选'
        : '全球未解悬案200宗长文企划全集';
    const md = formatBatchMarkdown(filteredCases, label, notes);
    const filename =
      filteredCases.length === ALL_CASES.length
        ? '全球未解悬案200宗万字企划全集.md'
        : `未解悬案筛选导出-${filteredCases.length}宗.md`;
    downloadMarkdownFile(filename, md);
  };

  const handleCopyFilteredTitles = async () => {
    const text = filteredCases
      .map(
        (c) =>
          `${c.code}｜${c.title}（${c.year} · ${c.location}）— 破局点：${c.expansionCore}`
      )
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopiedSummaryList(true);
    setTimeout(() => setCopiedSummaryList(false), 2000);
  };

  const activeIndex = activeCase
    ? filteredCases.findIndex((c) => c.id === activeCase.id)
    : -1;

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    selectedEra !== 'all' ||
    selectedCategory !== 'all' ||
    selectedRegion !== 'all' ||
    viewTab !== 'all';

  return (
    <div className="min-h-screen bg-[#0b0d10] text-[#e7e2d8]">
      {/* Subtle Top Accent Bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#b83b3b] via-[#c99a5b] to-[#2e3644]" />

      {/* Editorial Header */}
      <header className="border-b border-[#1c212a] bg-[#0f1217]/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#c99a5b]/35 bg-[#c99a5b]/10 px-3 py-1 text-xs font-medium text-[#e8c28a]">
                <FolderOpen className="h-3.5 w-3.5" />
                <span>INVESTIGATIVE ARCHIVE · 海外悬案万字长文选题库</span>
              </div>
              <h1 className="font-serif-editorial mt-3 text-3xl font-bold tracking-tight text-[#f5f0e6] sm:text-4xl">
                暗夜卷宗：全球未解悬案 200 宗
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#9ca5b4] sm:text-base">
                跨越古埃及帝王谷至当代加密货币迷局，精选{' '}
                <span className="font-semibold text-[#e8c28a]">200 宗</span>{' '}
                具备复杂社会学背景、法医物证矛盾或政治情报暗网的海外真实未破悬案。每一宗皆附带{' '}
                <span className="font-semibold text-[#ece6da]">
                  四幕万字扩写蓝图
                </span>{' '}
                与一手外文检索词，拒绝浅层奇闻，专为深度长文与播客脚本打造。
              </p>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handlePickRandom}
                className="inline-flex items-center gap-2 rounded-xl border border-[#c99a5b]/50 bg-[#c99a5b]/15 px-4 py-2.5 text-xs font-semibold text-[#f3d4a4] transition-all hover:bg-[#c99a5b]/25"
              >
                <Shuffle className="h-4 w-4" />
                随机抽取一宗开写
              </button>

              <button
                type="button"
                onClick={handleCopyFilteredTitles}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2a313d] bg-[#161a22] px-3.5 py-2.5 text-xs font-medium text-[#d3dae4] transition-colors hover:border-[#c99a5b]/50 hover:text-[#e8c28a]"
              >
                {copiedSummaryList ? (
                  <>
                    <Check className="h-4 w-4 text-[#4ea88a]" />
                    <span className="text-[#8fe0c5]">已复制目录 ({filteredCases.length})</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>复制当前目录 ({filteredCases.length})</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExportFiltered}
                disabled={filteredCases.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#c99a5b] px-4 py-2.5 text-xs font-bold text-[#0b0d10] transition-colors hover:bg-[#dcb072] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download className="h-4 w-4" />
                导出 Markdown 全案 ({filteredCases.length} 宗)
              </button>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#1d222c] bg-[#12161c] px-4 py-3">
              <div className="text-xs text-[#7e8796]">总卷宗库容量</div>
              <div className="font-mono-code mt-1 text-xl font-bold text-[#f3eee5]">
                {ALL_CASES.length}{' '}
                <span className="text-xs font-normal text-[#8e97a6]">宗海外深度悬案</span>
              </div>
            </div>
            <div className="rounded-xl border border-[#1d222c] bg-[#12161c] px-4 py-3">
              <div className="text-xs text-[#7e8796]">5★ 史诗级万字神作池</div>
              <div className="font-mono-code mt-1 text-xl font-bold text-[#e8c28a]">
                {fiveStarCount}{' '}
                <span className="text-xs font-normal text-[#8e97a6]">宗重磅长篇</span>
              </div>
            </div>
            <div className="rounded-xl border border-[#1d222c] bg-[#12161c] px-4 py-3">
              <div className="text-xs text-[#7e8796]">当前筛选匹配</div>
              <div className="font-mono-code mt-1 text-xl font-bold text-[#8fe0c5]">
                {filteredCases.length}{' '}
                <span className="text-xs font-normal text-[#8e97a6]">宗符合条件</span>
              </div>
            </div>
            <div className="rounded-xl border border-[#1d222c] bg-[#12161c] px-4 py-3">
              <div className="text-xs text-[#7e8796]">我的万字选题本</div>
              <div className="font-mono-code mt-1 text-xl font-bold text-[#f09b9b]">
                {bookmarks.length}{' '}
                <span className="text-xs font-normal text-[#8e97a6]">宗已收藏备稿</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Filter & Workbench Bar */}
      <div className="sticky top-0 z-30 border-b border-[#1c212a] bg-[#0b0d10]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 space-y-3">
          {/* Tabs + Search */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Quick Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#1e242e] bg-[#11151b] p-1">
              <button
                type="button"
                onClick={() => setViewTab('all')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewTab === 'all'
                    ? 'bg-[#c99a5b] text-[#0b0d10] font-semibold'
                    : 'text-[#9aa3b2] hover:text-[#ece6da]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                全部卷宗 ({ALL_CASES.length})
              </button>
              <button
                type="button"
                onClick={() => setViewTab('five-star')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewTab === 'five-star'
                    ? 'bg-[#c99a5b] text-[#0b0d10] font-semibold'
                    : 'text-[#9aa3b2] hover:text-[#ece6da]'
                }`}
              >
                <Star className="h-3.5 w-3.5" />
                5★ 史诗潜力 ({fiveStarCount})
              </button>
              <button
                type="button"
                onClick={() => setViewTab('bookmarked')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewTab === 'bookmarked'
                    ? 'bg-[#b83b3b] text-white font-semibold'
                    : 'text-[#9aa3b2] hover:text-[#ece6da]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                我的选题本 ({bookmarks.length})
              </button>
            </div>

            {/* Search Box */}
            <div className="relative flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f7887]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="检索案名、国家、年份、关键词（如：CIA、密室、DNA、FILE-056）"
                className="w-full rounded-xl border border-[#232934] bg-[#12161d] py-2 pl-10 pr-4 text-sm text-[#ece6da] placeholder-[#687180] focus:border-[#c99a5b] focus:outline-none"
              />
            </div>
          </div>

          {/* Multi-Dimensional Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 text-xs text-[#7f8897]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#c99a5b]" />
              筛选维度：
            </span>

            {/* Era */}
            <select
              value={selectedEra}
              onChange={(e) => setSelectedEra(e.target.value as EraKey | 'all')}
              aria-label="按时代筛选"
              className="rounded-lg border border-[#232934] bg-[#12161d] px-3 py-1.5 text-xs text-[#d6dce6] focus:border-[#c99a5b] focus:outline-none"
            >
              <option value="all">全部时代（从古至今）</option>
              {(Object.keys(ERA_LABELS) as EraKey[]).map((key) => (
                <option key={key} value={key}>
                  {ERA_LABELS[key]}
                </option>
              ))}
            </select>

            {/* Category */}
            <select
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as CategoryKey | 'all')
              }
              aria-label="按案件类型筛选"
              className="rounded-lg border border-[#232934] bg-[#12161d] px-3 py-1.5 text-xs text-[#d6dce6] focus:border-[#c99a5b] focus:outline-none"
            >
              <option value="all">全部案件类型 (8大类)</option>
              {(Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>

            {/* Region */}
            <select
              value={selectedRegion}
              onChange={(e) =>
                setSelectedRegion(e.target.value as RegionKey | 'all')
              }
              aria-label="按地域筛选"
              className="rounded-lg border border-[#232934] bg-[#12161d] px-3 py-1.5 text-xs text-[#d6dce6] focus:border-[#c99a5b] focus:outline-none"
            >
              <option value="all">全部海外地域</option>
              {(Object.keys(REGION_LABELS) as RegionKey[]).map((key) => (
                <option key={key} value={key}>
                  {REGION_LABELS[key]}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-[#2a303c] bg-[#171b22] px-2.5 py-1.5 text-xs text-[#b4bcc8] hover:border-[#b83b3b]/60 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                重置筛选
              </button>
            )}

            {/* Page Display Toggle */}
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPageMode('batch')}
                className={`rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                  pageMode === 'batch'
                    ? 'border-[#c99a5b]/60 bg-[#c99a5b]/15 text-[#e8c28a]'
                    : 'border-[#232934] bg-[#12161d] text-[#8d96a5]'
                }`}
              >
                分卷浏览 (40/卷)
              </button>
              <button
                type="button"
                onClick={() => setPageMode('show-all')}
                className={`rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                  pageMode === 'show-all'
                    ? 'border-[#c99a5b]/60 bg-[#c99a5b]/15 text-[#e8c28a]'
                    : 'border-[#232934] bg-[#12161d] text-[#8d96a5]'
                }`}
              >
                单页展开全部 ({filteredCases.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Pagination Top Bar when in batch mode */}
        {pageMode === 'batch' && filteredCases.length > PAGE_SIZE && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1d222c] bg-[#11141a] px-4 py-3">
            <span className="text-xs text-[#98a1b0]">
              当前显示第{' '}
              <span className="font-mono-code font-semibold text-[#e8c28a]">
                {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filteredCases.length)}
              </span>{' '}
              宗（共 {filteredCases.length} 宗）
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                const startNum = (page - 1) * PAGE_SIZE + 1;
                const endNum = Math.min(page * PAGE_SIZE, filteredCases.length);
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => {
                      setCurrentPage(page);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`font-mono-code rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                      currentPage === page
                        ? 'border-[#c99a5b] bg-[#c99a5b] font-bold text-[#0b0d10]'
                        : 'border-[#252b35] bg-[#161a22] text-[#a5aebc] hover:border-[#c99a5b]/50 hover:text-[#e8c28a]'
                    }`}
                  >
                    第{page}卷 ({startNum}-{endNum})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {visibleCases.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#262c36] bg-[#101318] py-20 text-center">
            <FolderOpen className="h-10 w-10 text-[#525b69]" />
            <h3 className="mt-3 text-base font-semibold text-[#d5dce6]">
              {viewTab === 'bookmarked'
                ? '你的万字选题本目前为空'
                : '没有匹配当前检索条件的卷宗'}
            </h3>
            <p className="mt-1 max-w-md text-xs text-[#7d8796]">
              {viewTab === 'bookmarked'
                ? '点击任意案件卡片右上角的书签图标，即可把高潜力选题收入此专栏并一键导出 Markdown。'
                : '可以尝试清空搜索词或重置时代、地域与案件类别筛选条件。'}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 rounded-xl bg-[#c99a5b] px-4 py-2 text-xs font-semibold text-[#0b0d10] hover:bg-[#dca968]"
            >
              返回全部 200 宗卷宗
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleCases.map((item) => (
              <CaseCard
                key={item.id}
                item={item}
                isBookmarked={bookmarks.includes(item.id)}
                hasNote={Boolean(notes[item.id]?.trim())}
                onToggleBookmark={toggleBookmark}
                onSelect={setActiveCase}
              />
            ))}
          </div>
        )}

        {/* Bottom Pagination */}
        {pageMode === 'batch' && filteredCases.length > PAGE_SIZE && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`font-mono-code rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                  currentPage === page
                    ? 'border-[#c99a5b] bg-[#c99a5b] font-bold text-[#0b0d10]'
                    : 'border-[#252b35] bg-[#12161c] text-[#a5aebc] hover:border-[#c99a5b]/50 hover:text-[#e8c28a]'
                }`}
              >
                卷 {page}
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1b2029] bg-[#0e1116] py-6 text-center text-xs text-[#6f7887]">
        <p>
          暗夜卷宗 · 全球海外未解悬案 200 宗长文企划库（涵盖古代、近代至2020年代 · 均具万字纵深扩写框架）
        </p>
      </footer>

      {/* Case Detail Drawer */}
      <CaseDrawer
        item={activeCase}
        isBookmarked={activeCase ? bookmarks.includes(activeCase.id) : false}
        note={activeCase ? notes[activeCase.id] || '' : ''}
        onSaveNote={handleSaveNote}
        onToggleBookmark={(id) => toggleBookmark(id)}
        onClose={() => setActiveCase(null)}
        onPrev={() => {
          if (activeIndex > 0) setActiveCase(filteredCases[activeIndex - 1]);
        }}
        onNext={() => {
          if (activeIndex >= 0 && activeIndex < filteredCases.length - 1) {
            setActiveCase(filteredCases[activeIndex + 1]);
          }
        }}
        hasPrev={activeIndex > 0}
        hasNext={activeIndex >= 0 && activeIndex < filteredCases.length - 1}
      />
    </div>
  );
}

export default App;

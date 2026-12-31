import React, { useEffect, useState } from 'react';
import {
  X,
  Bookmark,
  Copy,
  Check,
  Download,
  ChevronLeft,
  ChevronRight,
  Search,
  Layers,
  AlertCircle,
  Compass,
  PenTool,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  ERA_LABELS,
  REGION_LABELS,
  UnsolvedCase,
} from '../types/case';
import {
  downloadMarkdownFile,
  formatSingleCaseMarkdown,
} from '../utils/exportMarkdown';

interface CaseDrawerProps {
  item: UnsolvedCase | null;
  isBookmarked: boolean;
  note: string;
  onSaveNote: (id: number, note: string) => void;
  onToggleBookmark: (id: number) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const CaseDrawer: React.FC<CaseDrawerProps> = ({
  item,
  isBookmarked,
  note,
  onSaveNote,
  onToggleBookmark,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}) => {
  const [copiedOutline, setCopiedOutline] = useState(false);
  const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!item) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev && document.activeElement?.tagName !== 'TEXTAREA') {
        onPrev();
      }
      if (e.key === 'ArrowRight' && hasNext && document.activeElement?.tagName !== 'TEXTAREA') {
        onNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!item) return null;

  const handleCopyOutline = async () => {
    const md = formatSingleCaseMarkdown(item, note);
    await navigator.clipboard.writeText(md);
    setCopiedOutline(true);
    setTimeout(() => setCopiedOutline(false), 2000);
  };

  const handleDownloadSingle = () => {
    const md = formatSingleCaseMarkdown(item, note);
    downloadMarkdownFile(`${item.code}-${item.title}.md`, md);
  };

  const handleCopyKeyword = async (kw: string) => {
    await navigator.clipboard.writeText(kw);
    setCopiedKeyword(kw);
    setTimeout(() => setCopiedKeyword(null), 1600);
  };

  const actWordTargets = ['约 2,000 字', '约 2,800 字', '约 3,000 字', '约 2,200 字'];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-full w-full max-w-3xl flex-col border-l border-[#282e38] bg-[#0e1116] shadow-2xl"
      >
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202630] bg-[#12161d] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="font-mono-code rounded border border-[#c99a5b]/50 bg-[#c99a5b]/10 px-2.5 py-1 text-xs font-semibold text-[#e8c28a]">
              {item.code}
            </span>
            <span className="rounded bg-[#b83b3b]/20 px-2.5 py-1 text-xs font-medium text-[#f09b9b]">
              {item.statusTag}
            </span>
            <span className="font-mono-code text-xs text-[#c99a5b] hidden sm:inline">
              扩写潜力 {'★'.repeat(item.complexity)}{'☆'.repeat(5 - item.complexity)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleBookmark(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isBookmarked
                  ? 'border-[#c99a5b] bg-[#c99a5b]/20 text-[#f5d7a8]'
                  : 'border-[#2a303c] bg-[#171b22] text-[#b4bcc8] hover:border-[#c99a5b]/50 hover:text-[#e8c28a]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              {isBookmarked ? '已入选题本' : '加入选题本'}
            </button>

            <button
              type="button"
              onClick={handleCopyOutline}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a303c] bg-[#171b22] px-3 py-1.5 text-xs font-medium text-[#d5dce6] transition-colors hover:border-[#c99a5b]/60 hover:text-[#e8c28a]"
            >
              {copiedOutline ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#4ea88a]" />
                  <span className="text-[#8fe0c5]">已复制大纲</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>复制Markdown</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadSingle}
              title="下载本案大纲 (.md)"
              className="inline-flex items-center gap-1 rounded-lg border border-[#2a303c] bg-[#171b22] px-2.5 py-1.5 text-xs font-medium text-[#d5dce6] transition-colors hover:border-[#c99a5b]/60 hover:text-[#e8c28a]"
            >
              <Download className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="关闭卷宗"
              className="ml-1 rounded-lg border border-[#2a303c] bg-[#171b22] p-1.5 text-[#9aa3b2] transition-colors hover:border-[#b83b3b]/60 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Header Block */}
          <div>
            <h2 className="font-serif-editorial text-2xl font-bold leading-snug text-[#f7f3eb]">
              {item.title}
            </h2>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="font-mono-code text-xs text-[#8d97a6]">
                原名 / 检索词：{item.originalTitle}
              </span>
              <button
                type="button"
                onClick={() => handleCopyKeyword(item.originalTitle)}
                className="rounded border border-[#282e38] bg-[#14181f] px-1.5 py-0.5 text-[10px] text-[#9aa3b2] hover:border-[#c99a5b]/50 hover:text-[#e8c28a]"
              >
                {copiedKeyword === item.originalTitle ? '已复制' : '复制原名'}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg border border-[#1f252e] bg-[#13171e] p-2.5">
                <div className="text-[11px] text-[#7c8594]">发生年份</div>
                <div className="mt-0.5 text-xs font-medium text-[#ece6da]">
                  {item.year}
                </div>
              </div>
              <div className="rounded-lg border border-[#1f252e] bg-[#13171e] p-2.5">
                <div className="text-[11px] text-[#7c8594]">时代分期</div>
                <div className="mt-0.5 text-xs font-medium text-[#ece6da]">
                  {ERA_LABELS[item.era].split(' ')[0]}
                </div>
              </div>
              <div className="rounded-lg border border-[#1f252e] bg-[#13171e] p-2.5">
                <div className="text-[11px] text-[#7c8594]">地点与地域</div>
                <div className="mt-0.5 text-xs font-medium text-[#ece6da]">
                  {item.location}（{REGION_LABELS[item.region]}）
                </div>
              </div>
              <div className="rounded-lg border border-[#1f252e] bg-[#13171e] p-2.5">
                <div className="text-[11px] text-[#7c8594]">卷宗分类</div>
                <div className="mt-0.5 text-xs font-medium text-[#e8c28a]">
                  {CATEGORY_LABELS[item.category]}
                </div>
              </div>
            </div>
          </div>

          {/* Core Summary */}
          <section className="rounded-xl border border-[#222832] bg-[#12161d] p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#ece6da]">
              <AlertCircle className="h-4 w-4 text-[#b83b3b]" />
              核心案情与未解矛盾
            </h3>
            <p className="mt-3 text-sm leading-7 text-[#c5ccd8]">
              {item.summary}
            </p>
          </section>

          {/* Expansion Core */}
          <section className="rounded-xl border border-[#c99a5b]/30 bg-[#c99a5b]/[0.06] p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#e8c28a]">
              <Compass className="h-4 w-4 text-[#c99a5b]" />
              为什么这宗案件有潜力扩写成 10,000+ 字深度稿？
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#ece3d2]">
              {item.expansionCore}
            </p>
          </section>

          {/* 4-Act Blueprint */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#ece6da]">
                <Layers className="h-4 w-4 text-[#c99a5b]" />
                万字长文四幕扩写蓝图（总字数规划 10,000 字）
              </h3>
              <span className="font-mono-code text-[11px] text-[#848e9d]">
                4-ACT LONG-FORM BLUEPRINT
              </span>
            </div>

            <div className="space-y-3">
              {item.angles.map((angle, idx) => {
                const [actTitle, ...rest] = angle.split('：');
                const actBody = rest.join('：');
                return (
                  <div
                    key={idx}
                    className="relative rounded-xl border border-[#222832] bg-[#12161d] p-4 pl-5"
                  >
                    <div className="absolute left-0 top-4 bottom-4 w-1 rounded-r bg-[#c99a5b]/70" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-wide text-[#e8c28a]">
                        {actBody ? actTitle : `第 ${idx + 1} 幕`}
                      </span>
                      <span className="font-mono-code rounded bg-[#0b0d10] px-2 py-0.5 text-[10px] text-[#8c96a6]">
                        {actWordTargets[idx]}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#cfd6e0]">
                      {actBody || angle}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Keywords for deep research */}
          <section>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#ece6da]">
              <Search className="h-4 w-4 text-[#4ea88a]" />
              外网一手史料与深度检索关键词（点击可复制）
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {item.keywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => handleCopyKeyword(kw)}
                  className="font-mono-code inline-flex items-center gap-1.5 rounded-lg border border-[#272e39] bg-[#14181f] px-3 py-1.5 text-xs text-[#9edbc5] transition-colors hover:border-[#4ea88a]/60 hover:bg-[#4ea88a]/10"
                >
                  <span>{kw}</span>
                  {copiedKeyword === kw ? (
                    <Check className="h-3 w-3 text-[#4ea88a]" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-60" />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Personal Writer's Notes */}
          <section className="rounded-xl border border-[#222832] bg-[#11141a] p-4">
            <label
              htmlFor={`note-${item.id}`}
              className="flex items-center gap-2 text-sm font-semibold text-[#ece6da]"
            >
              <PenTool className="h-4 w-4 text-[#c99a5b]" />
              我的创作大纲批注（自动保存在本地浏览器）
            </label>
            <textarea
              id={`note-${item.id}`}
              rows={4}
              value={note}
              onChange={(e) => onSaveNote(item.id, e.target.value)}
              placeholder="在此记录你的切入灵感、开头钩子（Hook）、准备引用的纪录片/档案文献，导出 Markdown 时会自动附带这段批注……"
              className="mt-2.5 w-full rounded-lg border border-[#272e39] bg-[#0b0d10] p-3 text-sm leading-relaxed text-[#e7e2d8] placeholder-[#5e6775] focus:border-[#c99a5b] focus:outline-none"
            />
          </section>
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between border-t border-[#202630] bg-[#12161d] px-5 py-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a303c] bg-[#171b22] px-3 py-1.5 text-xs font-medium text-[#d5dce6] transition-colors hover:border-[#c99a5b]/60 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
            上一宗卷宗
          </button>

          <span className="font-mono-code text-[11px] text-[#788291]">
            支持键盘 ← / → 切换 · ESC 关闭
          </span>

          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a303c] bg-[#171b22] px-3 py-1.5 text-xs font-medium text-[#d5dce6] transition-colors hover:border-[#c99a5b]/60 disabled:cursor-not-allowed disabled:opacity-35"
          >
            下一宗卷宗
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </div>
  );
};

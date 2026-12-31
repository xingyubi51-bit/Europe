import React from 'react';
import {
  Bookmark,
  ChevronRight,
  MapPin,
  Clock,
  Sparkles,
  FileText,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  CategoryKey,
  UnsolvedCase,
} from '../types/case';

interface CaseCardProps {
  item: UnsolvedCase;
  isBookmarked: boolean;
  hasNote: boolean;
  onToggleBookmark: (id: number, e: React.MouseEvent) => void;
  onSelect: (item: UnsolvedCase) => void;
}

const CATEGORY_BADGE_STYLES: Record<CategoryKey, string> = {
  'serial-homicide':
    'border-[#b83b3b]/40 bg-[#b83b3b]/10 text-[#eb8c8c]',
  disappearance:
    'border-[#c99a5b]/40 bg-[#c99a5b]/10 text-[#e8c28a]',
  'locked-room':
    'border-[#8d6ec8]/40 bg-[#8d6ec8]/10 text-[#c6b1f0]',
  'political-conspiracy':
    'border-[#cf6a4c]/40 bg-[#cf6a4c]/10 text-[#f3a48c]',
  'maritime-aviation':
    'border-[#4e8eb8]/40 bg-[#4e8eb8]/10 text-[#92c8eb]',
  'cipher-art':
    'border-[#4ea88a]/40 bg-[#4ea88a]/10 text-[#8fe0c5]',
  'espionage-coldwar':
    'border-[#949ca8]/40 bg-[#949ca8]/10 text-[#cdd3dc]',
  'mass-enigma':
    'border-[#b08d44]/40 bg-[#b08d44]/10 text-[#e6ca85]',
};

export const CaseCard: React.FC<CaseCardProps> = ({
  item,
  isBookmarked,
  hasNote,
  onToggleBookmark,
  onSelect,
}) => {
  return (
    <article
      onClick={() => onSelect(item)}
      className="group relative flex flex-col justify-between rounded-xl border border-[#222730] bg-[#12151a] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#c99a5b]/50 hover:bg-[#161a21] hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)] cursor-pointer"
    >
      {/* Top Archival Row */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono-code rounded border border-[#2a303b] bg-[#0b0d10] px-2 py-0.5 text-[11px] font-semibold tracking-wider text-[#c99a5b]">
              {item.code}
            </span>
            <span
              className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                CATEGORY_BADGE_STYLES[item.category]
              }`}
            >
              {CATEGORY_LABELS[item.category]}
            </span>
            {hasNote && (
              <span
                title="已添加创作批注"
                className="inline-flex items-center gap-1 rounded border border-[#4ea88a]/40 bg-[#4ea88a]/10 px-1.5 py-0.5 text-[10px] text-[#8fe0c5]"
              >
                <FileText className="h-3 w-3" />
                批注
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => onToggleBookmark(item.id, e)}
            aria-label={isBookmarked ? '取消收藏选题' : '加入我的万字选题本'}
            title={isBookmarked ? '取消收藏' : '加入选题本'}
            className={`rounded-lg border p-1.5 transition-colors ${
              isBookmarked
                ? 'border-[#c99a5b]/60 bg-[#c99a5b]/15 text-[#e8c28a]'
                : 'border-[#252b35] bg-[#0e1115] text-[#6d7684] hover:border-[#c99a5b]/40 hover:text-[#c99a5b]'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
            />
          </button>
        </div>

        {/* Title & Original Name */}
        <h3 className="font-serif-editorial text-lg font-bold leading-snug text-[#f2ede4] transition-colors group-hover:text-[#e8c28a]">
          {item.title}
        </h3>
        <p className="font-mono-code mt-1 truncate text-[11px] text-[#7a8494]">
          {item.originalTitle}
        </p>

        {/* Time & Location */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#9aa3b2]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#c99a5b]/80" />
            {item.year}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#c99a5b]/80" />
            {item.location}
          </span>
        </div>

        {/* Summary */}
        <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-[#b8c0cc]">
          {item.summary}
        </p>
      </div>

      {/* Bottom Expansion Core & Action */}
      <div className="mt-4 border-t border-[#1e232c] pt-3.5">
        <div className="flex items-start gap-2 rounded-lg bg-[#0d1014] p-2.5 border border-[#1d222a]">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c99a5b]" />
          <p className="line-clamp-2 text-xs leading-relaxed text-[#d9cfb9]">
            <span className="font-semibold text-[#c99a5b]">万字切入：</span>
            {item.expansionCore}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-block rounded bg-[#b83b3b]/15 px-2 py-0.5 text-[11px] font-medium text-[#e58989]">
              {item.statusTag}
            </span>
            <span
              className="font-mono-code text-[11px] text-[#c99a5b]"
              title="万字长文扩写潜力评级"
            >
              {'★'.repeat(item.complexity)}
              {'☆'.repeat(5 - item.complexity)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9aa3b2] transition-colors group-hover:text-[#e8c28a]">
            四幕大纲
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
};

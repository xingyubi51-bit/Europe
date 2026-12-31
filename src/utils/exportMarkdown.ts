import {
  CATEGORY_LABELS,
  ERA_LABELS,
  REGION_LABELS,
  UnsolvedCase,
} from '../types/case';

export function formatSingleCaseMarkdown(
  item: UnsolvedCase,
  userNote?: string
): string {
  const lines = [
    `## ${item.code}｜${item.title}`,
    `- **外文原名（检索用）**：${item.originalTitle}`,
    `- **发生年代**：${item.year}（${ERA_LABELS[item.era]}）`,
    `- **地点与地域**：${item.location}（${REGION_LABELS[item.region]}）`,
    `- **案件分类**：${CATEGORY_LABELS[item.category]}`,
    `- **悬案状态**：${item.statusTag}`,
    `- **万字扩写潜力评级**：${'★'.repeat(item.complexity)}${'☆'.repeat(5 - item.complexity)}`,
    '',
    `### 一、核心案情与未解矛盾`,
    item.summary,
    '',
    `### 二、万字长文破局点`,
    item.expansionCore,
    '',
    `### 三、万字长文四幕扩写架构（每幕建议 2,000–3,000 字）`,
    ...item.angles.map((angle, idx) => `${idx + 1}. ${angle}`),
    '',
    `### 四、一手资料与外网检索关键词`,
    item.keywords.map((k) => `\`${k}\``).join(' · '),
  ];

  if (userNote && userNote.trim()) {
    lines.push('', `### 五、我的创作批注`, userNote.trim());
  }

  return lines.join('\n');
}

export function formatBatchMarkdown(
  cases: UnsolvedCase[],
  title: string,
  notesMap?: Record<number, string>
): string {
  const header = [
    `# ${title}`,
    `> 共收录 ${cases.length} 宗海外深度未解悬案，每宗均包含核心矛盾与四幕万字扩写企划。`,
    '',
    '---',
    '',
  ].join('\n');

  const body = cases
    .map((c) => formatSingleCaseMarkdown(c, notesMap?.[c.id]))
    .join('\n\n---\n\n');

  return header + body;
}

export function downloadMarkdownFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

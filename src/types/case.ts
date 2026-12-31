export type EraKey =
  | 'ancient'
  | 'early-modern'
  | 'early-20c'
  | 'cold-war'
  | 'contemporary';

export type RegionKey =
  | 'europe'
  | 'north-america'
  | 'latin-america'
  | 'asia-pacific'
  | 'mena-africa'
  | 'maritime-global';

export type CategoryKey =
  | 'serial-homicide'
  | 'disappearance'
  | 'locked-room'
  | 'political-conspiracy'
  | 'maritime-aviation'
  | 'cipher-art'
  | 'espionage-coldwar'
  | 'mass-enigma';

export interface UnsolvedCase {
  id: number;
  code: string;
  title: string;
  originalTitle: string;
  year: string;
  era: EraKey;
  location: string;
  region: RegionKey;
  category: CategoryKey;
  statusTag: string;
  complexity: 4 | 5;
  summary: string;
  expansionCore: string;
  angles: [string, string, string, string];
  keywords: string[];
}

export const ERA_LABELS: Record<EraKey, string> = {
  ancient: '古代与中世纪 (Pre-1500)',
  'early-modern': '近代风云 (1500–1899)',
  'early-20c': '二十世纪前半叶 (1900–1949)',
  'cold-war': '冷战与黄金时代 (1950–1989)',
  contemporary: '当代与数字时代 (1990–至今)',
};

export const REGION_LABELS: Record<RegionKey, string> = {
  europe: '欧洲',
  'north-america': '北美',
  'latin-america': '拉美',
  'asia-pacific': '亚太(不含中国)',
  'mena-africa': '中东与非洲',
  'maritime-global': '远洋与跨国域',
};

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  'serial-homicide': '连环凶杀与悬案',
  disappearance: '神秘失踪与蒸发',
  'locked-room': '密室与诡异死亡',
  'political-conspiracy': '政治暗杀与权谋黑幕',
  'maritime-aviation': '航海航空与幽灵奇案',
  'cipher-art': '密码文献与艺术秘闻',
  'espionage-coldwar': '跨国谍战与秘密档案',
  'mass-enigma': '群体奇案与超常谜团',
};

import type { ScriptOutline } from "@/db/schema";

export type TopicStatus = "unread" | "shortlisted" | "drafting" | "completed";

export type RegionCategory =
  | "神圣罗马帝国"
  | "低地与勃艮第"
  | "法兰西地方"
  | "意大利城邦"
  | "不列颠与北欧"
  | "东欧与伊比利亚";

export type ToneCategory =
  | "荒诞搞笑"
  | "残暴暗黑"
  | "魔幻法理"
  | "奇葩传奇";

export type EntityType = "人物传记" | "离谱事件" | "领主互撕";

export interface MedievalTopic {
  id: number;
  code: number;
  hookTitle: string;
  customTitle: string | null;
  subjectName: string;
  originalName: string;
  era: string;
  region: string;
  nobilityRank: string;
  entityType: string;
  tone: string;
  summary: string;
  scriptOutline: ScriptOutline;
  explosionScore: number;
  depthScore: number;
  status: TopicStatus;
  isBookmarked: boolean;
  customNotes: string;
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TopicStats {
  total: number;
  bookmarked: number;
  shortlisted: number;
  drafting: number;
  completed: number;
  byRegion: Record<string, number>;
  byTone: Record<string, number>;
}

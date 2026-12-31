export interface DossierChapterSeed {
  chapterOrder: number;
  actLabel: string;
  title: string;
  leadSummary: string;
  content: string;
}

export interface EvidenceNodeSeed {
  nodeOrder: number;
  timeMarker: string;
  title: string;
  detail: string;
  nodeType: "fact" | "anomaly" | "hypothesis";
}

export interface DossierSeed {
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
  sortOrder: number;
  chapters: DossierChapterSeed[];
  evidenceNodes: EvidenceNodeSeed[];
}

import FILE_034 from "./file034";
import FILE_170 from "./file170";
import FILE_072 from "./file072";
import { DossierSeed } from "./types";

export const CURATED_DOSSIERS: DossierSeed[] = [FILE_034, FILE_170, FILE_072];

export function countCjk(text: string): number {
  return (text.match(/[\u4e00-\u9fff]/g) || []).length;
}

export function countNonWs(text: string): number {
  return text.replace(/\s+/g, "").length;
}

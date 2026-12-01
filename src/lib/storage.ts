import type { Reserve, ReserveSet } from "@/types";

const SETS_KEY = "budget.reserveSets";

// localStorage é entrada não confiável: pode ter sido editado à mão,
// corrompido ou gravado por uma versão antiga do app. Valida antes de usar.
export const isReserve = (r: unknown): r is Reserve =>
  typeof r === "object" &&
  r !== null &&
  typeof (r as Reserve).id === "string" &&
  typeof (r as Reserve).name === "string" &&
  typeof (r as Reserve).percentage === "number" &&
  Number.isFinite((r as Reserve).percentage);

const isReserveSet = (s: unknown): s is ReserveSet =>
  typeof s === "object" &&
  s !== null &&
  typeof (s as ReserveSet).id === "string" &&
  typeof (s as ReserveSet).name === "string" &&
  typeof (s as ReserveSet).createdAt === "number" &&
  Array.isArray((s as ReserveSet).reserves) &&
  (s as ReserveSet).reserves.every(isReserve);

export function loadSets(): ReserveSet[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SETS_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isReserveSet) : [];
  } catch {
    return [];
  }
}

export function saveSets(sets: ReserveSet[]): void {
  try {
    localStorage.setItem(SETS_KEY, JSON.stringify(sets));
  } catch {
    /* armazenamento cheio ou bloqueado */
  }
}

/** Compara reservas por conteúdo (nome + %), ignorando ids. */
export const sameReserves = (a: Reserve[], b: Reserve[]) =>
  a.length === b.length &&
  a.every((r, i) => r.name === b[i].name && r.percentage === b[i].percentage);

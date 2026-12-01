import { useSyncExternalStore } from "react";
import type { AllocationRecord } from "@/types";
import { isReserve } from "@/lib/storage";

const KEY = "budget.records";

const isRecord = (r: unknown): r is AllocationRecord => {
  if (typeof r !== "object" || r === null) return false;
  const x = r as AllocationRecord;
  return (
    typeof x.id === "string" &&
    typeof x.date === "number" &&
    typeof x.capital === "number" &&
    Number.isFinite(x.capital) &&
    typeof x.setName === "string" &&
    Array.isArray(x.reserves) &&
    x.reserves.every(isReserve) &&
    (x.deletedAt === undefined || typeof x.deletedAt === "number")
  );
};

function read(): AllocationRecord[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    // Migração: registros antigos usavam "Sem filtro" (antes de filtro → carteira).
    return parsed
      .filter(isRecord)
      .map((r) => (r.setName === "Sem filtro" ? { ...r, setName: "Sem carteira" } : r));
  } catch {
    return [];
  }
}

// Store único compartilhado entre páginas: quem chama useRecords()
// re-renderiza sempre que um registro muda, inclusive em outra aba.
let cache: AllocationRecord[] | null = null;
const listeners = new Set<() => void>();

const getSnapshot = () => (cache ??= read());

function write(next: AllocationRecord[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* armazenamento cheio ou bloqueado */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const update = (fn: (prev: AllocationRecord[]) => AllocationRecord[]) => write(fn(getSnapshot()));

export const records = {
  add: (record: Omit<AllocationRecord, "id" | "date">) =>
    update((prev) => [{ ...record, id: crypto.randomUUID(), date: Date.now() }, ...prev]),
  trash: (id: string) =>
    update((prev) => prev.map((r) => (r.id === id ? { ...r, deletedAt: Date.now() } : r))),
  restore: (id: string) =>
    update((prev) => prev.map((r) => (r.id === id ? { ...r, deletedAt: undefined } : r))),
  remove: (id: string) => update((prev) => prev.filter((r) => r.id !== id)),
  emptyTrash: () => update((prev) => prev.filter((r) => r.deletedAt === undefined)),
};

export const useRecords = () => useSyncExternalStore(subscribe, getSnapshot);

/** Só para testes. */
export const __resetRecordsCache = () => {
  cache = null;
};

import { beforeEach, describe, expect, it } from "vitest";
import { __resetRecordsCache, records } from "@/lib/records";

const read = () => JSON.parse(localStorage.getItem("budget.records") ?? "[]");
const sample = { capital: 1000, setName: "Teste", reserves: [{ id: "r", name: "Lazer", percentage: 10 }] };

describe("records", () => {
  beforeEach(() => {
    localStorage.clear();
    __resetRecordsCache();
  });

  it("adiciona, manda pra lixeira, restaura e exclui", () => {
    records.add(sample);
    const [r] = read();
    expect(r.deletedAt).toBeUndefined();

    records.trash(r.id);
    expect(typeof read()[0].deletedAt).toBe("number");

    records.restore(r.id);
    expect(read()[0].deletedAt).toBeUndefined();

    records.trash(r.id);
    records.remove(r.id);
    expect(read()).toEqual([]);
  });

  it("esvaziar lixeira mantém os ativos", () => {
    records.add(sample);
    records.add({ ...sample, setName: "Outro" });
    records.trash(read()[0].id);
    records.emptyTrash();
    expect(read().map((r: { setName: string }) => r.setName)).toEqual(["Teste"]);
  });

  it("ignora entradas inválidas no storage", () => {
    localStorage.setItem("budget.records", JSON.stringify([{ id: 1 }, "x", null]));
    __resetRecordsCache();
    records.add(sample);
    expect(read()).toHaveLength(1);
  });
});

import type { AllocationRecord, ReserveSet } from "@/types";

// Dados fictícios para a estrutura inicial da página de Estatísticas.
// Substituir pelo histórico real quando ele for gravado.

export const mockSets: ReserveSet[] = [
  {
    id: "mock-salario",
    name: "Salário mensal",
    createdAt: Date.UTC(2026, 5, 1),
    reserves: [
      { id: "s1", name: "Contas fixas", percentage: 45 },
      { id: "s2", name: "Investimentos", percentage: 27 },
      { id: "s3", name: "Lazer", percentage: 16 },
      { id: "s4", name: "Emergência", percentage: 12 },
    ],
  },
  {
    id: "mock-freela",
    name: "Freela",
    createdAt: Date.UTC(2026, 6, 10),
    reserves: [
      { id: "f1", name: "Investimentos", percentage: 38 },
      { id: "f2", name: "Equipamento", percentage: 24 },
      { id: "f3", name: "Impostos", percentage: 21 },
      { id: "f4", name: "Lazer", percentage: 17 },
    ],
  },
];

const [salario, freela] = mockSets;

const record = (id: string, date: number, capital: number, set: ReserveSet): AllocationRecord => ({
  id,
  date,
  capital,
  setName: set.name,
  reserves: set.reserves,
});

export const mockHistory: AllocationRecord[] = [
  record("h1", Date.UTC(2026, 6, 5), 4800, salario),
  record("h2", Date.UTC(2026, 6, 22), 1350, freela),
  record("h3", Date.UTC(2026, 7, 5), 4800, salario),
  record("h4", Date.UTC(2026, 8, 5), 5100, salario),
  record("h5", Date.UTC(2026, 8, 18), 2200, freela),
  record("h6", Date.UTC(2026, 9, 5), 5100, salario),
  record("h7", Date.UTC(2026, 10, 5), 5100, salario),
  record("h8", Date.UTC(2026, 10, 27), 900, freela),
];

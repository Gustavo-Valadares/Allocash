export const formatBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatDate = (ts: number, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }) =>
  new Date(ts).toLocaleString("pt-BR", opts);

/**
 * Converte o que o usuário digitou em número, aceitando formato BR e US:
 * "1.234,56" → 1234.56 · "1234,56" → 1234.56 · "1.234" → 1234 · "1234.5" → 1234.5
 */
export function parseMoney(input: string): number {
  const s = input.replace(/[^\d.,]/g, "");
  if (!s) return 0;
  let normalized: string;
  if (s.includes(",")) {
    // vírgula presente: ela é o decimal, pontos são milhar
    normalized = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    // só pontos em grupos de 3: milhar
    normalized = s.replace(/\./g, "");
  } else {
    normalized = s;
  }
  const n = parseFloat(normalized);
  return Number.isFinite(n) ? n : 0;
}

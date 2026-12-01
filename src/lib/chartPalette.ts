// Paleta categórica para o tema escuro (fundo dos cards #171C26).
// A ORDEM é o que garante distinção para daltônicos entre fatias vizinhas:
// validada (CVD ΔE ≥ 8.4, contraste ≥ 3:1). Não reordenar nem inserir cores.
export const CATEGORICAL = [
  "#3987e5", // azul
  "#d95926", // laranja
  "#199e70", // água
  "#c98500", // amarelo
  "#d55181", // magenta
  "#0ca30c", // verde
  "#9085e9", // violeta
  "#e66767", // vermelho
] as const;

/** Cor fixa por posição; a partir da 9ª reserva, agrupa em "Outras". */
export const MAX_SLICES = CATEGORICAL.length;
export const OTHER_COLOR = "hsl(var(--muted-foreground))";
export const UNALLOCATED_COLOR = "hsl(var(--secondary))";

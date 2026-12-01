import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipProps,
} from "recharts";
import { CATEGORICAL, MAX_SLICES, OTHER_COLOR, UNALLOCATED_COLOR } from "@/lib/chartPalette";
import { formatBRL } from "@/lib/format";
import type { Reserve } from "@/types";

// Separado do ReserveViews para ser carregado sob demanda (Recharts é pesado).

type Slice = { name: string; percentage: number; value: number; color: string };

const fmtPct = (n: number) => `${Number(n.toFixed(1)).toLocaleString("pt-BR")}%`;

const SliceTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as Slice;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="flex items-center gap-1.5 text-muted-foreground">
        <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
        {d.name}
      </p>
      <p className="font-semibold text-sm tabular-nums">{fmtPct(d.percentage)}</p>
      <p className="tabular-nums text-muted-foreground">{formatBRL(d.value)}</p>
    </div>
  );
};

function toSlices(reserves: Reserve[], capital: number): Slice[] {
  const value = (pct: number) => (capital * pct) / 100;
  const head = reserves.length > MAX_SLICES ? reserves.slice(0, MAX_SLICES - 1) : reserves;
  const slices: Slice[] = head.map((r, i) => ({
    name: r.name,
    percentage: r.percentage,
    value: value(r.percentage),
    color: CATEGORICAL[i],
  }));
  if (reserves.length > MAX_SLICES) {
    const rest = reserves.slice(MAX_SLICES - 1).reduce((s, r) => s + r.percentage, 0);
    slices.push({ name: "Outras", percentage: rest, value: value(rest), color: OTHER_COLOR });
  }
  return slices;
}

export const PieView = ({ reserves, capital }: { reserves: Reserve[]; capital: number }) => {
  const slices = toSlices(reserves, capital);
  const total = reserves.reduce((s, r) => s + r.percentage, 0);
  const free = Math.max(0, 100 - total);
  const data = free > 0
    ? [...slices, { name: "Não alocado", percentage: free, value: (capital * free) / 100, color: UNALLOCATED_COLOR }]
    : slices;

  return (
    <div className="grid gap-6 sm:grid-cols-2 sm:items-center rounded-2xl border bg-card p-4">
      <div className="relative h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="percentage"
              nameKey="name"
              innerRadius="58%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke="hsl(var(--card))"
              strokeWidth={2}
              isAnimationActive
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<SliceTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-muted-foreground">Alocado</span>
          <span className="text-lg font-semibold tabular-nums">{fmtPct(Math.min(total, 100))}</span>
        </div>
      </div>
      <ul className="space-y-2">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: d.color }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{d.name}</span>
            <span className="font-medium tabular-nums">{fmtPct(d.percentage)}</span>
            <span className="w-28 text-right tabular-nums text-muted-foreground">{formatBRL(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const BarView = ({ reserves, capital }: { reserves: Reserve[]; capital: number }) => {
  const data = reserves.map((r) => ({
    name: r.name,
    percentage: r.percentage,
    value: (capital * r.percentage) / 100,
    color: "hsl(var(--primary))",
  }));
  return (
    <div className="rounded-2xl border bg-card p-4 pl-0 h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 8 }}>
          <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            interval={0}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            tickFormatter={(v: string) => (v.length > 10 ? `${v.slice(0, 9)}…` : v)}
          />
          <YAxis
            width={44}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            tickFormatter={(v: number) => `${v}%`}
          />
          <Tooltip content={<SliceTooltip />} cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }} />
          <Bar dataKey="percentage" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};


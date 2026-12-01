import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import { FlaskConical, History, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockHistory, mockSets } from "@/data/mockStats";
import { formatBRL, formatDate } from "@/lib/format";

const StatTile = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <Card>
    <CardContent className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl sm:text-2xl font-semibold tabular-nums truncate">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </CardContent>
  </Card>
);

type ChartDatum = { label: string; capital: number; setName: string; date: number };

const ChartTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as ChartDatum;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="text-muted-foreground">{formatDate(d.date)}</p>
      <p className="font-semibold text-sm tabular-nums">{formatBRL(d.capital)}</p>
      <p className="text-muted-foreground">{d.setName}</p>
    </div>
  );
};

const Stats = () => {
  const history = useMemo(() => [...mockHistory].sort((a, b) => b.date - a.date), []);

  const total = history.reduce((sum, r) => sum + r.capital, 0);
  const average = history.length ? total / history.length : 0;

  const chartData: ChartDatum[] = useMemo(
    () =>
      [...history].reverse().map((r) => ({
        label: formatDate(r.date, { day: "2-digit", month: "2-digit" }),
        capital: r.capital,
        setName: r.setName,
        date: r.date,
      })),
    [history]
  );

  return (
    <main className="container max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Estatísticas</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed px-2.5 py-1 text-xs text-muted-foreground">
          <FlaskConical className="h-3.5 w-3.5" />
          Dados fictícios
        </span>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <StatTile label="Registros" value={String(history.length)} hint={`${mockSets.length} filtros usados`} />
        <StatTile label="Capital distribuído" value={formatBRL(total)} />
        <div className="col-span-2 lg:col-span-1">
          <StatTile label="Capital médio" value={formatBRL(average)} hint="por registro" />
        </div>
      </section>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Capital por registro</CardTitle>
        </CardHeader>
        <CardContent className="h-64 pl-0 pr-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 0, bottom: 0, left: 8 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              />
              <YAxis
                width={56}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }} />
              <Bar dataKey="capital" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <Filter className="h-4 w-4" />
          Distribuição dos filtros
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {mockSets.map((set) => (
            <Card key={set.id}>
              <CardContent className="p-4 space-y-3">
                <p className="font-semibold">{set.name}</p>
                {set.reserves.map((r) => (
                  <div key={r.id} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{r.name}</span>
                      <span className="font-medium tabular-nums">{r.percentage}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${r.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <History className="h-4 w-4" />
          Histórico
        </h3>
        <Card>
          <ul className="divide-y">
            {history.map((r) => (
              <li key={r.id} className="p-4 space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{r.setName}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(r.date)}</p>
                  </div>
                  <p className="font-semibold tabular-nums shrink-0">{formatBRL(r.capital)}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {r.reserves.map((res) => (
                    <span key={res.id} className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground tabular-nums">
                      {res.name} {formatBRL((r.capital * res.percentage) / 100)}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </main>
  );
};

export default Stats;

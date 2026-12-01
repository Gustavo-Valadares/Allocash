import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import { ChevronRight, FlaskConical, Wallet, History, RotateCcw, Trash2, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { mockHistory, mockSets } from "@/data/mockStats";
import { formatBRL, formatDate } from "@/lib/format";
import { records, useRecords } from "@/lib/records";
import { loadSets } from "@/lib/storage";
import type { AllocationRecord } from "@/types";

const CHART_LIMIT = 12;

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

const RecordRow = ({ record, actions }: { record: AllocationRecord; actions?: React.ReactNode }) => (
  <li className="p-4 space-y-2">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="font-medium truncate">{record.setName}</p>
        <p className="text-xs text-muted-foreground">
          {formatDate(record.date, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <p className="font-semibold tabular-nums mr-1">{formatBRL(record.capital)}</p>
        {actions}
      </div>
    </div>
    <div className="flex flex-wrap gap-1.5">
      {record.reserves.map((res) => (
        <span key={res.id} className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground tabular-nums">
          {res.name} {formatBRL((record.capital * res.percentage) / 100)}
        </span>
      ))}
    </div>
  </li>
);

const Stats = () => {
  const all = useRecords();
  const [trashOpen, setTrashOpen] = useState(false);
  const [confirm, setConfirm] = useState<{ kind: "one"; id: string } | { kind: "all" } | null>(null);

  const saved = useMemo(() => all.filter((r) => r.deletedAt === undefined).sort((a, b) => b.date - a.date), [all]);
  const trashed = useMemo(
    () => all.filter((r) => r.deletedAt !== undefined).sort((a, b) => b.deletedAt! - a.deletedAt!),
    [all]
  );

  // Sem registros reais: mostra dados fictícios como demonstração.
  const isMock = saved.length === 0;
  const history = isMock ? [...mockHistory].sort((a, b) => b.date - a.date) : saved;
  const sets = useMemo(() => (isMock ? mockSets : loadSets()), [isMock]);

  const total = history.reduce((sum, r) => sum + r.capital, 0);
  const average = history.length ? total / history.length : 0;
  const walletsUsed = new Set(history.map((r) => r.setName)).size;

  const chartData: ChartDatum[] = useMemo(
    () =>
      history
        .slice(0, CHART_LIMIT)
        .reverse()
        .map((r) => ({
          label: formatDate(r.date, { day: "2-digit", month: "2-digit" }),
          capital: r.capital,
          setName: r.setName,
          date: r.date,
        })),
    [history]
  );

  const runConfirm = () => {
    if (!confirm) return;
    if (confirm.kind === "one") records.remove(confirm.id);
    else records.emptyTrash();
    setConfirm(null);
  };

  return (
    <main className="container max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Estatísticas</h2>
        {isMock && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed px-2.5 py-1 text-xs text-muted-foreground">
            <FlaskConical className="h-3.5 w-3.5" />
            Dados fictícios
          </span>
        )}
      </div>

      {isMock && (
        <p className="text-sm text-muted-foreground -mt-3">
          Nenhum registro salvo ainda. Na{" "}
          <Link to="/" className="text-primary hover:underline">
            Calculadora
          </Link>
          , informe um capital, crie reservas e toque em <strong>Salvar Registro</strong>.
        </p>
      )}

      <section className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <StatTile
          label="Registros"
          value={String(history.length)}
          hint={`${walletsUsed} ${walletsUsed === 1 ? "carteira usada" : "carteiras usadas"}`}
        />
        <StatTile label="Capital distribuído" value={formatBRL(total)} />
        <div className="col-span-2 lg:col-span-1">
          <StatTile label="Capital médio" value={formatBRL(average)} hint="por registro" />
        </div>
      </section>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Capital por registro</CardTitle>
          {history.length > CHART_LIMIT && (
            <p className="text-xs text-muted-foreground">Últimos {CHART_LIMIT} registros</p>
          )}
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

      {sets.length > 0 && (
        <section className="space-y-4">
          <h3 className="flex items-center gap-2 font-semibold">
            <Wallet className="h-4 w-4" />
            Distribuição das carteiras
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {sets.map((set) => (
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
                        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(r.percentage, 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <History className="h-4 w-4" />
          Histórico
          <span className="text-xs text-muted-foreground font-normal">({history.length})</span>
        </h3>
        <Card>
          <ul className="divide-y">
            {history.map((r) => (
              <RecordRow
                key={r.id}
                record={r}
                actions={
                  !isMock && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      aria-label="Mover para a lixeira"
                      title="Mover para a lixeira"
                      onClick={() => records.trash(r.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )
                }
              />
            ))}
          </ul>
        </Card>
      </section>

      {trashed.length > 0 && (
        <Collapsible open={trashOpen} onOpenChange={setTrashOpen} asChild>
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <CollapsibleTrigger asChild>
                <button className="flex items-center gap-2 font-semibold">
                  <Trash2 className="h-4 w-4" />
                  Lixeira
                  <span className="text-xs text-muted-foreground font-normal">({trashed.length})</span>
                  <ChevronRight
                    className={`h-4 w-4 text-muted-foreground transition-transform ${trashOpen ? "rotate-90" : ""}`}
                  />
                </button>
              </CollapsibleTrigger>
              {trashOpen && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setConfirm({ kind: "all" })}
                >
                  Esvaziar lixeira
                </Button>
              )}
            </div>
            <CollapsibleContent>
              <Card className="border-dashed">
                <ul className="divide-y opacity-80">
                  {trashed.map((r) => (
                    <RecordRow
                      key={r.id}
                      record={r}
                      actions={
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            aria-label="Restaurar"
                            title="Restaurar"
                            onClick={() => records.restore(r.id)}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            aria-label="Excluir definitivamente"
                            title="Excluir definitivamente"
                            onClick={() => setConfirm({ kind: "one", id: r.id })}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      }
                    />
                  ))}
                </ul>
              </Card>
            </CollapsibleContent>
          </section>
        </Collapsible>
      )}

      <AlertDialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.kind === "all" ? "Esvaziar lixeira?" : "Excluir registro definitivamente?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.kind === "all"
                ? `${trashed.length} ${trashed.length === 1 ? "registro será apagado" : "registros serão apagados"} para sempre.`
                : "O registro será apagado para sempre."}{" "}
              Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={runConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
};

export default Stats;

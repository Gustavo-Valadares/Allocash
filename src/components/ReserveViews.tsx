import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { BarChart3, LayoutGrid, PieChart as PieIcon, type LucideIcon } from "lucide-react";
import ReserveCard from "@/components/ReserveCard";
import { cn } from "@/lib/utils";
import type { Reserve } from "@/types";

const VIEW_KEY = "allocash.reserveView";

const PieView = lazy(() => import("@/components/ReserveCharts").then((m) => ({ default: m.PieView })));
const BarView = lazy(() => import("@/components/ReserveCharts").then((m) => ({ default: m.BarView })));
const ChartFallback = () => <div className="h-72 rounded-2xl border bg-card animate-pulse" />;

const views: { label: string; icon: LucideIcon }[] = [
  { label: "Cards", icon: LayoutGrid },
  { label: "Gráfico de pizza", icon: PieIcon },
  { label: "Gráfico de barras", icon: BarChart3 },
];

interface ReserveViewsProps {
  reserves: Reserve[];
  capital: number;
  onEdit: (reserve: Reserve) => void;
  onDelete: (id: string) => void;
}

const readView = () => {
  try {
    const v = Number(localStorage.getItem(VIEW_KEY));
    return Number.isInteger(v) && v >= 0 && v < views.length ? v : 0;
  } catch {
    return 0;
  }
};

const ReserveViews = ({ reserves, capital, onEdit, onDelete }: ReserveViewsProps) => {
  // Cards e barras: maior → menor porcentagem (empates mantêm a ordem de criação).
  const sorted = [...reserves].sort((a, b) => b.percentage - a.percentage);
  const [startIndex] = useState(readView);
  const [emblaRef, embla] = useEmblaCarousel({ startIndex, align: "start", skipSnaps: false });
  const [selected, setSelected] = useState(startIndex);
  const [height, setHeight] = useState<number | undefined>();
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Gráficos só montam (e baixam) depois que a aba é visitada.
  const [visited, setVisited] = useState(() => new Set([startIndex]));

  // A altura acompanha a aba ativa: a aba de cards pode ser longa e
  // os gráficos não devem herdar esse espaço vazio.
  const measure = useCallback(() => {
    const el = slideRefs.current[embla?.selectedScrollSnap() ?? selected];
    if (el) setHeight(el.offsetHeight);
  }, [embla, selected]);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => {
      const i = embla.selectedScrollSnap();
      setSelected(i);
      setVisited((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
      try {
        localStorage.setItem(VIEW_KEY, String(i));
      } catch {
        /* ignore */
      }
    };
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    slideRefs.current.forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Visualização das reservas" className="relative grid grid-cols-3 border-b">
        {views.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={selected === i}
            aria-label={label}
            title={label}
            onClick={() => embla?.scrollTo(i)}
            className={cn(
              "flex h-11 items-center justify-center transition-colors",
              selected === i ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
          </button>
        ))}
        <span
          aria-hidden
          className="absolute -bottom-px left-0 h-0.5 w-1/3 bg-primary transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${selected * 100}%)` }}
        />
      </div>

      <div
        ref={emblaRef}
        className="overflow-hidden transition-[height] duration-300 ease-out"
        style={{ height }}
      >
        <div className="-ml-4 flex items-start">
          <div ref={(el) => (slideRefs.current[0] = el)} className="min-w-0 shrink-0 grow-0 basis-full pl-4" role="tabpanel" aria-label={views[0].label}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sorted.map((reserve) => (
                <ReserveCard
                  key={reserve.id}
                  name={reserve.name}
                  percentage={reserve.percentage}
                  value={(capital * reserve.percentage) / 100}
                  onEdit={() => onEdit(reserve)}
                  onDelete={() => onDelete(reserve.id)}
                />
              ))}
            </div>
          </div>
          <div ref={(el) => (slideRefs.current[1] = el)} className="min-w-0 shrink-0 grow-0 basis-full pl-4" role="tabpanel" aria-label={views[1].label}>
            {visited.has(1) && (
              <Suspense fallback={<ChartFallback />}>
                <PieView reserves={reserves} capital={capital} />
              </Suspense>
            )}
          </div>
          <div ref={(el) => (slideRefs.current[2] = el)} className="min-w-0 shrink-0 grow-0 basis-full pl-4" role="tabpanel" aria-label={views[2].label}>
            {visited.has(2) && (
              <Suspense fallback={<ChartFallback />}>
                <BarView reserves={sorted} capital={capital} />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReserveViews;

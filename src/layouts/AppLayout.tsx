import { Link, Outlet } from "react-router-dom";
import { BarChart3, Calculator, UserPlus, Wallet, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/NavLink";

const tabs: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "Calculadora", icon: Calculator },
  { to: "/estatisticas", label: "Estatísticas", icon: BarChart3 },
];

const AppLayout = () => (
  <div className="min-h-screen pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
    <header className="border-b bg-card pt-[env(safe-area-inset-top)]">
      <div className="container max-w-5xl mx-auto px-4 py-4 md:py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
            <Wallet className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Allocash</h1>
            <p className="text-sm text-muted-foreground hidden sm:block">
              Distribua seu capital por porcentagem
            </p>
          </div>
        </div>

        {/* Navegação desktop */}
        <nav className="hidden md:flex items-center gap-1 rounded-lg bg-secondary p-1" aria-label="Principal">
          {tabs.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className="flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeClassName="bg-background text-foreground shadow-sm"
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <Link to="/signup">
          <Button variant="outline" size="sm" className="gap-2">
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">Cadastrar</span>
          </Button>
        </Link>
      </div>
    </header>

    <Outlet />

    {/* Navegação mobile */}
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t bg-card/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      aria-label="Principal"
    >
      <div className="grid grid-cols-2 h-16">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className="flex flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors"
            activeClassName="text-primary"
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  </div>
);

export default AppLayout;

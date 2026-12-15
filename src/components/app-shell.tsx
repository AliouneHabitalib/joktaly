import { Link, useRouterState, useNavigate, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, FileText, Receipt, Users, Package, BarChart3, Settings, HelpCircle, LogOut, Menu, X, ScrollText, Wallet, Boxes, Truck, FileBarChart, Plus, History } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";

const NAV = [
  { to: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { to: "/devis", label: "Devis", icon: FileText },
  { to: "/factures", label: "Factures", icon: Receipt },
  { to: "/historique", label: "Historique & relances", icon: History },
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/produits", label: "Produits", icon: Package },
  { to: "/depenses", label: "Dépenses", icon: Wallet },
  { to: "/stocks", label: "Stocks", icon: Boxes },
  { to: "/fournisseurs", label: "Fournisseurs", icon: Truck },
  { to: "/statistiques", label: "Statistiques", icon: BarChart3 },
  { to: "/rapports", label: "Rapports", icon: FileBarChart },
  { to: "/parametres/entreprise", label: "Paramètres", icon: Settings },
  { to: "/aide", label: "Aide", icon: HelpCircle },
] as const;

const BOTTOM_NAV = [
  { to: "/dashboard", label: "Accueil", icon: LayoutDashboard },
  { to: "/devis", label: "Devis", icon: FileText },
  { to: "new", label: "Nouveau", icon: Plus },
  { to: "/factures", label: "Factures", icon: Receipt },
  { to: "/clients", label: "Clients", icon: Users },
] as const;

export function AppShell() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const { data: isAdmin } = useQuery({
    queryKey: ["is-admin", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      return !!data;
    },
  });

  const nav = isAdmin
    ? [...NAV, { to: "/admin/journal", label: "Journal admin", icon: ScrollText } as const, { to: "/admin/abonnements", label: "Abonnements", icon: ScrollText } as const]
    : NAV;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Déconnecté");
    navigate({ to: "/login" });
  };

  const isActive = (to: string) => pathname === to || pathname.startsWith(to + "/");

  return (
    <div className="flex min-h-dvh w-full bg-muted/30">
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
          <img src="/joktaly-insigne.png" alt="JOKTALY" className="h-8 w-8 object-contain" />
          <span className="text-lg font-bold">JOKTALY</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(to)
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground">
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b bg-card px-4 md:hidden">
          <div className="flex items-center gap-2">
            <img src="/joktaly-insigne.png" alt="JOKTALY" className="h-7 w-7 object-contain" />
            <span className="font-bold">JOKTALY</span>
          </div>
          <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Menu" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
        </header>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
            <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-sidebar text-sidebar-foreground">
              <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
                <span className="font-bold">JOKTALY</span>
                <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Menu" onClick={() => setMobileOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
                {nav.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                      isActive(to) ? "bg-sidebar-accent" : "hover:bg-sidebar-accent/50",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="border-t border-sidebar-border p-3">
                <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent/50">
                  <LogOut className="h-4 w-4" /> Déconnexion
                </button>
              </div>
            </aside>
          </div>
        )}

        <main className="flex-1 overflow-auto p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:p-8">
          <Outlet />
        </main>

        <nav
          aria-label="Navigation principale"
          className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        >
          <div className="grid grid-cols-5 items-end">
            {BOTTOM_NAV.map((item) =>
              item.to === "new" ? (
                <Link
                  key="new"
                  to="/devis/$id"
                  params={{ id: "new" }}
                  aria-label="Nouveau devis"
                  className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-primary"
                >
                  <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-card">
                    <Plus className="h-6 w-6" />
                  </span>
                  Devis
                </Link>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
                    pathname.startsWith(item.to) ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              ),
            )}
          </div>
        </nav>
      </div>
    </div>
  );
}
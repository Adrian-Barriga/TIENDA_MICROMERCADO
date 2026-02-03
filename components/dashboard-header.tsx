"use client";

import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "./theme-toggle";
import type { ActiveView } from "./dashboard-sidebar";

interface DashboardHeaderProps {
  activeView: ActiveView;
}

const VIEW_TITLES: Record<ActiveView, { title: string; description: string }> = {
  dashboard: {
    title: "Panel Principal",
    description: "Resumen general del negocio",
  },
  inventory: {
    title: "Inventario",
    description: "Gestión de productos y stock",
  },
  pos: {
    title: "Punto de Venta",
    description: "Procesar ventas y transacciones",
  },
  suppliers: {
    title: "Proveedores",
    description: "Gestión de proveedores y pedidos",
  },
  reports: {
    title: "Reportes",
    description: "Análisis y estadísticas",
  },
};

export function DashboardHeader({ activeView }: DashboardHeaderProps) {
  const { user } = useAuth();
  const viewInfo = VIEW_TITLES[activeView];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Buenos días";
    if (hour < 18) return "Buenas tardes";
    return "Buenas noches";
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-card-foreground">
            {viewInfo.title}
          </h1>
          <p className="text-sm text-muted-foreground">{viewInfo.description}</p>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <div className="text-right">
            <p className="text-sm text-muted-foreground">
              {getGreeting()}, <span className="font-medium text-card-foreground">{user?.name.split(" ")[0]}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString("es-CO", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

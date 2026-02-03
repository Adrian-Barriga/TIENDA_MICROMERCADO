"use client";

import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store-context";
import {
  Store,
  Package,
  ShoppingCart,
  Truck,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  AlertTriangle,
  Wheat,
  BarChart3, // Import BarChart3 from lucide-react
} from "lucide-react";

export type ActiveView = "dashboard" | "inventory" | "pos" | "suppliers" | "reports";

interface DashboardSidebarProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function DashboardSidebar({
  activeView,
  onViewChange,
  isOpen,
  onToggle,
}: DashboardSidebarProps) {
  const { user, logout, hasPermission } = useAuth();
  const { getLowStockProducts } = useStore();

  const lowStockCount = getLowStockProducts().length;

const navItems = [
    {
      id: "dashboard" as const,
      label: "Panel Principal",
      icon: LayoutDashboard,
      permission: null,
    },
    {
      id: "inventory" as const,
      label: "Inventario",
      icon: Wheat,
      permission: "inventory" as const,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
    },
    {
      id: "pos" as const,
      label: "Punto de Venta",
      icon: ShoppingCart,
      permission: "pos" as const,
    },
    {
      id: "suppliers" as const,
      label: "Proveedores",
      icon: Truck,
      permission: "suppliers" as const,
    },
  ];

  const filteredNavItems = navItems.filter(
    (item) => item.permission === null || hasPermission(item.permission)
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-foreground/50 z-40 lg:hidden"
          onClick={onToggle}
          onKeyDown={(e) => e.key === "Escape" && onToggle()}
        />
      )}

      {/* Mobile toggle button */}
      <Button
        variant="outline"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden bg-card border-border"
        onClick={onToggle}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        <span className="sr-only">Toggle menu</span>
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-full w-64 bg-sidebar text-sidebar-foreground z-50 transition-transform duration-300 ease-in-out flex flex-col",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-sidebar-primary rounded-lg">
              <Store className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-sidebar-foreground">Micromercado</h1>
              <p className="text-xs text-sidebar-foreground/70">David</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onViewChange(item.id);
                if (window.innerWidth < 1024) onToggle();
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                activeView === item.id
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <Badge
                  variant="destructive"
                  className="bg-destructive text-destructive-foreground text-xs px-2 py-0.5"
                >
                  {item.badge}
                </Badge>
              )}
            </button>
          ))}
        </nav>

        {/* Low Stock Alert */}
        {lowStockCount > 0 && hasPermission("inventory") && (
          <div className="mx-4 mb-4 p-3 bg-destructive/20 border border-destructive/30 rounded-xl animate-pulse">
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs font-medium">
                {lowStockCount} productos necesitan reposicion
              </span>
            </div>
          </div>
        )}

        {/* User info and logout */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-sidebar-accent flex items-center justify-center">
              <span className="text-sm font-medium text-sidebar-accent-foreground">
                {user?.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user?.name}
              </p>
              <p className="text-xs text-sidebar-foreground/70 capitalize">
                {user?.role}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full justify-start gap-2 bg-transparent border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </aside>
    </>
  );
}

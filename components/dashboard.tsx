"use client";

import { useState } from "react";
import { DashboardSidebar, type ActiveView } from "./dashboard-sidebar";
import { DashboardHeader } from "./dashboard-header";
import { DashboardOverview } from "./dashboard-overview";
import { InventoryModule } from "./inventory-module";
import { POSModule } from "./pos-module";
import { SuppliersModule } from "./suppliers-module";

export function Dashboard() {
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardOverview />;
      case "inventory":
        return <InventoryModule />;
      case "pos":
        return <POSModule />;
      case "suppliers":
        return <SuppliersModule />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar
        activeView={activeView}
        onViewChange={setActiveView}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <div className="lg:pl-64">
        <DashboardHeader activeView={activeView} />
        <main className="p-4 md:p-6">{renderContent()}</main>
      </div>
    </div>
  );
}

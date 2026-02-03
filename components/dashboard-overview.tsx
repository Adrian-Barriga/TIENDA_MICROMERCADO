"use client";

import { useStore } from "@/lib/store-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  ShoppingCart,
  Truck,
  AlertTriangle,
  TrendingUp,
  DollarSign,
} from "lucide-react";

export function DashboardOverview() {
  const { products, suppliers, sales, getLowStockProducts } = useStore();

  const lowStockProducts = getLowStockProducts();
  const totalProducts = products.length;
  const totalSuppliers = suppliers.length;
  const todaySales = sales.filter((sale) => {
    const today = new Date();
    const saleDate = new Date(sale.date);
    return saleDate.toDateString() === today.toDateString();
  });
  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);

  const stats = [
    {
      title: "Productos Totales",
      value: totalProducts,
      icon: Package,
      color: "bg-primary/10 text-primary",
      iconBg: "bg-primary",
    },
    {
      title: "Unidades en Stock",
      value: totalStock.toLocaleString(),
      icon: ShoppingCart,
      color: "bg-accent/10 text-accent",
      iconBg: "bg-accent",
    },
    {
      title: "Proveedores",
      value: totalSuppliers,
      icon: Truck,
      color: "bg-success/10 text-success",
      iconBg: "bg-success",
    },
    {
      title: "Ventas Hoy",
      value: todaySales.length,
      icon: TrendingUp,
      color: "bg-warning/10 text-warning-foreground",
      iconBg: "bg-warning",
    },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-card border-border shadow-sm hover:shadow-md transition-shadow duration-200 rounded-xl overflow-hidden">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${stat.iconBg} shadow-lg`}>
                  <stat.icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-xl md:text-2xl font-bold text-card-foreground">
                    {stat.value}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Card */}
      <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0 shadow-xl shadow-primary/20 rounded-xl overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-foreground/80 text-sm font-medium">Ingresos de Hoy</p>
              <p className="text-3xl md:text-4xl font-bold mt-1">
                {formatCurrency(todayRevenue)}
              </p>
              <p className="text-primary-foreground/70 text-sm mt-2">
                {todaySales.length} transacciones completadas en Micromercado David
              </p>
            </div>
            <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
              <DollarSign className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <Card className="bg-destructive/5 border-destructive/30 rounded-xl shadow-lg shadow-destructive/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5 animate-pulse" />
              Productos que Necesitan Reposicion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockProducts.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-card rounded-lg border border-border"
                >
                  <div>
                    <p className="font-medium text-card-foreground">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive" className="bg-destructive text-destructive-foreground">
                      {product.stock} unidades
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      Mínimo: {product.minStock}
                    </p>
                  </div>
                </div>
              ))}
              {lowStockProducts.length > 5 && (
                <p className="text-sm text-muted-foreground text-center py-2">
                  Y {lowStockProducts.length - 5} productos más...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-card-foreground">Categorías de Productos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Array.from(new Set(products.map((p) => p.category))).map((category) => {
                const count = products.filter((p) => p.category === category).length;
                return (
                  <div
                    key={category}
                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  >
                    <span className="text-card-foreground">{category}</span>
                    <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                      {count} productos
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-card-foreground">Proveedores Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {suppliers.map((supplier) => (
                <div
                  key={supplier.id}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div>
                    <p className="font-medium text-card-foreground">{supplier.name}</p>
                    <p className="text-sm text-muted-foreground">{supplier.phone}</p>
                  </div>
                  <Badge variant="outline" className="border-border text-muted-foreground">
                    {supplier.products.length} productos
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

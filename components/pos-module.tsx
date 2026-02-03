"use client";

import { useState, useMemo } from "react";
import { useStore, type Product } from "@/lib/store-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  AlertCircle,
  CheckCircle,
  Package,
  Receipt,
} from "lucide-react";

export function POSModule() {
  const {
    products,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    completeSale,
  } = useStore();
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [lastSale, setLastSale] = useState<{
    total: number;
    items: number;
  } | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, categoryFilter]);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + item.product.unitPrice * item.quantity,
        0
      ),
    [cart]
  );
  const tax = subtotal * 0.19;
  const total = subtotal + tax;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleAddToCart = (product: Product) => {
    setError(null);
    const result = addToCart(product, 1);
    if (!result.success) {
      setError(result.error || "Error al agregar producto");
    }
  };

  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    setError(null);
    const result = updateCartQuantity(productId, newQuantity);
    if (!result.success) {
      setError(result.error || "Error al actualizar cantidad");
    }
  };

  const handleCompleteSale = () => {
    if (cart.length === 0) {
      setError("El carrito está vacío");
      return;
    }

    if (!user) {
      setError("Debe iniciar sesión para completar la venta");
      return;
    }

    const sale = completeSale(user.id);
    if (sale) {
      setLastSale({ total: sale.total, items: sale.items.length });
      setIsSuccessDialogOpen(true);
      setError(null);
    }
  };

  const getProductStock = (productId: string): number => {
    const product = products.find((p) => p.id === productId);
    return product?.stock || 0;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-180px)]">
      {/* Products Grid - Left Side */}
      <div className="flex-1 flex flex-col min-h-0">
        <Card className="flex-1 flex flex-col bg-card border-border overflow-hidden">
          <CardHeader className="pb-4 flex-shrink-0">
            <CardTitle className="text-lg text-card-foreground flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Productos Disponibles
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar productos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-background border-input"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-40 bg-background border-input">
                  <SelectValue placeholder="Categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto pb-4">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredProducts.map((product) => {
                const inCart = cart.find((item) => item.product.id === product.id);
                const isLowStock = product.stock < product.minStock;
                const isOutOfStock = product.stock === 0;

                return (
                  <button
                    key={product.id}
                    onClick={() => !isOutOfStock && handleAddToCart(product)}
                    disabled={isOutOfStock}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      isOutOfStock
                        ? "bg-muted/50 border-border cursor-not-allowed opacity-60"
                        : inCart
                          ? "bg-primary/10 border-primary"
                          : "bg-card border-border hover:border-primary hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <Badge
                        variant="secondary"
                        className="text-xs bg-secondary text-secondary-foreground"
                      >
                        {product.category}
                      </Badge>
                      {isLowStock && !isOutOfStock && (
                        <Badge
                          variant="destructive"
                          className="text-xs bg-destructive text-destructive-foreground"
                        >
                          Bajo
                        </Badge>
                      )}
                      {isOutOfStock && (
                        <Badge
                          variant="destructive"
                          className="text-xs bg-destructive text-destructive-foreground"
                        >
                          Agotado
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-medium text-sm text-card-foreground line-clamp-2 mb-1">
                      {product.name}
                    </h3>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(product.unitPrice)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Stock: {product.stock} unidades
                    </p>
                    {inCart && (
                      <div className="mt-2 flex items-center gap-1">
                        <Badge className="bg-primary text-primary-foreground">
                          {inCart.quantity} en carrito
                        </Badge>
                      </div>
                    )}
                  </button>
                );
              })}
              {filteredProducts.length === 0 && (
                <div className="col-span-full text-center py-8 text-muted-foreground">
                  No se encontraron productos
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cart Summary - Right Side */}
      <div className="w-full lg:w-96 flex-shrink-0">
        <Card className="h-full flex flex-col bg-card border-border">
          <CardHeader className="pb-4 flex-shrink-0">
            <CardTitle className="text-lg text-card-foreground flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" />
              Carrito de Compra
              {cart.length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-secondary text-secondary-foreground">
                  {cart.length} items
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col min-h-0">
            {error && (
              <Alert className="mb-4 bg-destructive/10 border-destructive/20 flex-shrink-0">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <AlertDescription className="text-destructive">{error}</AlertDescription>
              </Alert>
            )}

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mb-3 opacity-50" />
                <p className="text-sm">El carrito está vacío</p>
                <p className="text-xs mt-1">Haga clic en un producto para agregarlo</p>
              </div>
            ) : (
              <>
                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                  {cart.map((item) => {
                    const currentStock = getProductStock(item.product.id);
                    const isOverStock = item.quantity >= currentStock;

                    return (
                      <div
                        key={item.product.id}
                        className="p-3 bg-muted/30 rounded-lg border border-border"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm text-card-foreground truncate">
                              {item.product.name}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {formatCurrency(item.product.unitPrice)} c/u
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 hover:bg-destructive/10"
                            onClick={() => removeFromCart(item.product.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                            <span className="sr-only">Eliminar</span>
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 bg-transparent border-border"
                              onClick={() =>
                                handleUpdateQuantity(
                                  item.product.id,
                                  item.quantity - 1
                                )
                              }
                            >
                              <Minus className="h-3 w-3" />
                              <span className="sr-only">Disminuir cantidad</span>
                            </Button>
                            <span className="w-8 text-center font-medium text-card-foreground">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className={`h-8 w-8 bg-transparent border-border ${
                                isOverStock ? "opacity-50 cursor-not-allowed" : ""
                              }`}
                              onClick={() =>
                                handleUpdateQuantity(
                                  item.product.id,
                                  item.quantity + 1
                                )
                              }
                              disabled={isOverStock}
                            >
                              <Plus className="h-3 w-3" />
                              <span className="sr-only">Aumentar cantidad</span>
                            </Button>
                          </div>
                          <p className="font-bold text-card-foreground">
                            {formatCurrency(item.product.unitPrice * item.quantity)}
                          </p>
                        </div>
                        {isOverStock && (
                          <p className="text-xs text-destructive mt-2 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            Stock máximo alcanzado ({currentStock})
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Totals */}
                <div className="border-t border-border pt-4 space-y-2 flex-shrink-0">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>IVA (19%)</span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-card-foreground pt-2 border-t border-border">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4 flex-shrink-0">
                  <Button
                    variant="outline"
                    onClick={clearCart}
                    className="flex-1 bg-transparent border-border text-card-foreground hover:bg-muted"
                  >
                    Vaciar
                  </Button>
                  <Button
                    onClick={handleCompleteSale}
                    className="flex-1 bg-success hover:bg-success/90 text-success-foreground font-semibold shadow-lg shadow-success/25 transition-all hover:shadow-xl hover:shadow-success/30 hover:scale-[1.02]"
                  >
                    <Receipt className="h-4 w-4 mr-2" />
                    Cobrar Venta
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Success Dialog */}
      <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
        <DialogContent className="bg-card border-border sm:max-w-md">
          <DialogHeader>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
            </div>
            <DialogTitle className="text-center text-card-foreground">
              Venta Registrada Exitosamente
            </DialogTitle>
            <DialogDescription className="text-center">
              Venta registrada exitosamente para el Micromercado David
            </DialogDescription>
          </DialogHeader>
          {lastSale && (
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground mb-1">Total cobrado</p>
              <p className="text-3xl font-bold text-primary">
                {formatCurrency(lastSale.total)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {lastSale.items} productos vendidos
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              onClick={() => setIsSuccessDialogOpen(false)}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Nueva Venta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

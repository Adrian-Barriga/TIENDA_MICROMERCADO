"use client";

import { useState, useMemo } from "react";
import { useStore, type Product } from "@/lib/store-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  Wheat,
  Filter,
  PackageCheck,
} from "lucide-react";
import { Package } from "lucide-react"; // Added import for Package

const CATEGORIES = [
  "Arroz",
  "Azúcar",
  "Granos",
  "Aceites",
  "Condimentos",
  "Harinas",
  "Pastas",
  "Cereales",
  "Lácteos",
  "Bebidas",
  "Otros",
];

interface ProductFormData {
  name: string;
  category: string;
  stock: string;
  minStock: string;
  unitPrice: string;
}

const initialFormData: ProductFormData = {
  name: "",
  category: "",
  stock: "",
  minStock: "",
  unitPrice: "",
};

export function InventoryModule() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const { user } = useAuth();
  const isAdmin = user?.role === "administrador";

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);
  const [formErrors, setFormErrors] = useState<Partial<ProductFormData>>({});

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "low" && product.stock < product.minStock) ||
        (stockFilter === "normal" && product.stock >= product.minStock);
      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, searchTerm, categoryFilter, stockFilter]);

  const lowStockCount = products.filter((p) => p.stock < p.minStock).length;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const validateForm = (): boolean => {
    const errors: Partial<ProductFormData> = {};

    if (!formData.name.trim()) {
      errors.name = "El nombre es requerido";
    }
    if (!formData.category) {
      errors.category = "La categoría es requerida";
    }
    if (!formData.stock.trim() || Number.isNaN(Number(formData.stock)) || Number(formData.stock) < 0) {
      errors.stock = "Ingrese un stock válido";
    }
    if (!formData.minStock.trim() || Number.isNaN(Number(formData.minStock)) || Number(formData.minStock) < 0) {
      errors.minStock = "Ingrese un stock mínimo válido";
    }
    if (!formData.unitPrice.trim() || Number.isNaN(Number(formData.unitPrice)) || Number(formData.unitPrice) <= 0) {
      errors.unitPrice = "Ingrese un precio válido";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        category: product.category,
        stock: product.stock.toString(),
        minStock: product.minStock.toString(),
        unitPrice: product.unitPrice.toString(),
      });
    } else {
      setEditingProduct(null);
      setFormData(initialFormData);
    }
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const productData = {
      name: formData.name.trim(),
      category: formData.category,
      stock: Number.parseInt(formData.stock, 10),
      minStock: Number.parseInt(formData.minStock, 10),
      unitPrice: Number.parseFloat(formData.unitPrice),
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, productData);
    } else {
      addProduct(productData);
    }

    setIsDialogOpen(false);
    setFormData(initialFormData);
    setEditingProduct(null);
  };

  const handleDeleteClick = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete.id);
      setProductToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleAddNew = () => {
    // Implementation for adding a new product
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Productos</p>
                <p className="text-xl font-bold text-card-foreground">{products.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-success/20 rounded-lg">
                <PackageCheck className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Stock Normal</p>
                <p className="text-xl font-bold text-card-foreground">
                  {products.length - lowStockCount}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-destructive/10 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Bajo Stock</p>
                <p className="text-xl font-bold text-destructive">{lowStockCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/20 rounded-lg">
                <Filter className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Categorías</p>
                <p className="text-xl font-bold text-card-foreground">
                  {new Set(products.map((p) => p.category)).size}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {lowStockCount > 0 && (
        <Alert className="bg-destructive/10 border-destructive/20">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-destructive">
            <span className="font-medium">{lowStockCount} productos</span> tienen stock por debajo
            del nivel mínimo. Revise el inventario y contacte a sus proveedores.
          </AlertDescription>
        </Alert>
      )}

      {/* Filters and Actions */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className="text-lg text-card-foreground flex items-center gap-2">
              <Wheat className="h-5 w-5 text-primary" />
              Productos del Mercado
            </CardTitle>
            {isAdmin && (
              <Button
                onClick={handleAddNew}
                className="bg-success hover:bg-success/90 text-success-foreground shadow-lg shadow-success/25 transition-all hover:shadow-xl"
              >
                <Plus className="h-4 w-4 mr-2" />
                Agregar Producto
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre o categoría..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background border-input"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48 bg-background border-input">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-full md:w-48 bg-background border-input">
                <SelectValue placeholder="Estado Stock" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todo el stock</SelectItem>
                <SelectItem value="low">Bajo stock</SelectItem>
                <SelectItem value="normal">Stock normal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Products Table */}
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="text-muted-foreground font-semibold">Producto</TableHead>
                    <TableHead className="text-muted-foreground font-semibold">Categoría</TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-center">
                      Stock
                    </TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-right">
                      Precio Unit.
                    </TableHead>
                    {isAdmin && (
                      <TableHead className="text-muted-foreground font-semibold text-right">
                        Acciones
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={isAdmin ? 5 : 4}
                        className="text-center py-8 text-muted-foreground"
                      >
                        No se encontraron productos
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product) => (
                      <TableRow key={product.id} className="hover:bg-muted/30">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-card-foreground">{product.name}</span>
                            {product.stock < product.minStock && (
                              <Badge
                                variant="destructive"
                                className="bg-destructive text-destructive-foreground text-xs"
                              >
                                Bajo
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                            {product.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center">
                            <span
                              className={`font-medium ${
                                product.stock < product.minStock
                                  ? "text-destructive"
                                  : "text-card-foreground"
                              }`}
                            >
                              {product.stock}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              Min: {product.minStock}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium text-card-foreground">
                          {formatCurrency(product.unitPrice)}
                        </TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-accent/20"
                                onClick={() => handleOpenDialog(product)}
                              >
                                <Pencil className="h-4 w-4 text-muted-foreground" />
                                <span className="sr-only">Editar</span>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-destructive/10"
                                onClick={() => handleDeleteClick(product)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                                <span className="sr-only">Eliminar</span>
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="mt-4 text-sm text-muted-foreground">
            Mostrando {filteredProducts.length} de {products.length} productos
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">
              {editingProduct ? "Editar Producto" : "Nuevo Producto"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Modifique los datos del producto"
                : "Complete los datos del nuevo producto"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-card-foreground">Nombre del Producto</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Arroz Diana 500g"
                className={`bg-background ${formErrors.name ? "border-destructive" : "border-input"}`}
              />
              {formErrors.name && (
                <p className="text-sm text-destructive">{formErrors.name}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="category" className="text-card-foreground">Categoría</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger
                  className={`bg-background ${formErrors.category ? "border-destructive" : "border-input"}`}
                >
                  <SelectValue placeholder="Seleccione una categoría" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.category && (
                <p className="text-sm text-destructive">{formErrors.category}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock" className="text-card-foreground">Stock Actual</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  placeholder="0"
                  className={`bg-background ${formErrors.stock ? "border-destructive" : "border-input"}`}
                />
                {formErrors.stock && (
                  <p className="text-sm text-destructive">{formErrors.stock}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="minStock" className="text-card-foreground">Stock Mínimo</Label>
                <Input
                  id="minStock"
                  type="number"
                  min="0"
                  value={formData.minStock}
                  onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                  placeholder="0"
                  className={`bg-background ${formErrors.minStock ? "border-destructive" : "border-input"}`}
                />
                {formErrors.minStock && (
                  <p className="text-sm text-destructive">{formErrors.minStock}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="unitPrice" className="text-card-foreground">Precio Unitario (COP)</Label>
              <Input
                id="unitPrice"
                type="number"
                min="0"
                step="100"
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                placeholder="0"
                className={`bg-background ${formErrors.unitPrice ? "border-destructive" : "border-input"}`}
              />
              {formErrors.unitPrice && (
                <p className="text-sm text-destructive">{formErrors.unitPrice}</p>
              )}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="bg-transparent border-border text-card-foreground hover:bg-muted"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {editingProduct ? "Guardar Cambios" : "Crear Producto"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-card border-border sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Está seguro que desea eliminar el producto{" "}
              <span className="font-medium text-card-foreground">
                {productToDelete?.name}
              </span>
              ? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              className="bg-transparent border-border text-card-foreground hover:bg-muted"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

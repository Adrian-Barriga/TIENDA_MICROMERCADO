"use client";

import { useState, useMemo } from "react";
import { useStore, type Supplier } from "@/lib/store-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Truck,
  Phone,
  Mail,
  MapPin,
  Package,
  Link,
} from "lucide-react";

interface SupplierFormData {
  name: string;
  phone: string;
  email: string;
  address: string;
  products: string[];
}

const initialFormData: SupplierFormData = {
  name: "",
  phone: "",
  email: "",
  address: "",
  products: [],
};

export function SuppliersModule() {
  const { suppliers, products, addSupplier, updateSupplier, deleteSupplier } =
    useStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState<SupplierFormData>(initialFormData);
  const [formErrors, setFormErrors] = useState<Partial<SupplierFormData>>({});

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter(
      (supplier) =>
        supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [suppliers, searchTerm]);

  const getProductById = (id: string) => {
    return products.find((p) => p.id === id);
  };

  const getSupplierProductCount = (supplier: Supplier) => {
    return supplier.products.length;
  };

  // Get products that can have multiple suppliers
  const getProductsWithMultipleSuppliers = () => {
    const productSupplierCount: Record<string, number> = {};
    for (const supplier of suppliers) {
      for (const productId of supplier.products) {
        productSupplierCount[productId] =
          (productSupplierCount[productId] || 0) + 1;
      }
    }
    return Object.entries(productSupplierCount)
      .filter(([, count]) => count > 1)
      .map(([productId]) => productId);
  };

  // Get products with single supplier (risk)
  const getSingleSupplierProducts = () => {
    const productSupplierCount: Record<string, number> = {};
    for (const supplier of suppliers) {
      for (const productId of supplier.products) {
        productSupplierCount[productId] =
          (productSupplierCount[productId] || 0) + 1;
      }
    }
    return products.filter(
      (p) => productSupplierCount[p.id] === 1 || !productSupplierCount[p.id]
    );
  };

  const singleSupplierProducts = getSingleSupplierProducts();

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof SupplierFormData, string>> = {};

    if (!formData.name.trim()) {
      errors.name = "El nombre es requerido";
    }
    if (!formData.phone.trim()) {
      errors.phone = "El teléfono es requerido";
    }
    if (!formData.email.trim()) {
      errors.email = "El correo es requerido";
    } else if (!validateEmail(formData.email)) {
      errors.email = "Ingrese un correo válido";
    }
    if (!formData.address.trim()) {
      errors.address = "La dirección es requerida";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenDialog = (supplier?: Supplier) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setFormData({
        name: supplier.name,
        phone: supplier.phone,
        email: supplier.email,
        address: supplier.address,
        products: supplier.products,
      });
    } else {
      setEditingSupplier(null);
      setFormData(initialFormData);
    }
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const supplierData = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
      products: formData.products,
    };

    if (editingSupplier) {
      updateSupplier(editingSupplier.id, supplierData);
    } else {
      addSupplier(supplierData);
    }

    setIsDialogOpen(false);
    setFormData(initialFormData);
    setEditingSupplier(null);
  };

  const handleDeleteClick = (supplier: Supplier) => {
    setSupplierToDelete(supplier);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (supplierToDelete) {
      deleteSupplier(supplierToDelete.id);
      setSupplierToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleProductToggle = (productId: string, checked: boolean) => {
    if (checked) {
      setFormData({ ...formData, products: [...formData.products, productId] });
    } else {
      setFormData({
        ...formData,
        products: formData.products.filter((id) => id !== productId),
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Proveedores</p>
                <p className="text-xl font-bold text-card-foreground">
                  {suppliers.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-success/20 rounded-lg">
                <Link className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Productos Vinculados</p>
                <p className="text-xl font-bold text-card-foreground">
                  {getProductsWithMultipleSuppliers().length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-warning/20 rounded-lg">
                <Package className="h-5 w-5 text-warning-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Proveedor Único</p>
                <p className="text-xl font-bold text-card-foreground">
                  {singleSupplierProducts.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/20 rounded-lg">
                <Package className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Productos</p>
                <p className="text-xl font-bold text-card-foreground">
                  {products.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Single Supplier Warning */}
      {singleSupplierProducts.length > 0 && (
        <Card className="bg-warning/10 border-warning/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-warning-foreground flex items-center gap-2">
              <Package className="h-4 w-4" />
              Productos con Único Proveedor
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Estos productos dependen de un solo proveedor. Considere agregar
              proveedores alternativos para reducir riesgos.
            </p>
            <div className="flex flex-wrap gap-2">
              {singleSupplierProducts.slice(0, 6).map((product) => (
                <Badge
                  key={product.id}
                  variant="secondary"
                  className="bg-warning/20 text-warning-foreground border-warning/30"
                >
                  {product.name}
                </Badge>
              ))}
              {singleSupplierProducts.length > 6 && (
                <Badge variant="secondary" className="bg-muted text-muted-foreground">
                  +{singleSupplierProducts.length - 6} más
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Suppliers List */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className="text-lg text-card-foreground">
              Lista de Proveedores
            </CardTitle>
            <Button
              onClick={() => handleOpenDialog()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Proveedor
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o correo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-background border-input"
            />
          </div>

          {filteredSuppliers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No se encontraron proveedores
            </div>
          ) : (
            <Accordion type="single" collapsible className="space-y-3">
              {filteredSuppliers.map((supplier) => (
                <AccordionItem
                  key={supplier.id}
                  value={supplier.id}
                  className="border border-border rounded-lg px-4 data-[state=open]:bg-muted/30"
                >
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-4 flex-1 text-left">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Truck className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-card-foreground">
                          {supplier.name}
                        </h3>
                        <p className="text-sm text-muted-foreground truncate">
                          {supplier.email}
                        </p>
                      </div>
                      <Badge variant="secondary" className="bg-secondary text-secondary-foreground mr-2">
                        {getSupplierProductCount(supplier)} productos
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="space-y-4 pt-2">
                      {/* Contact Info */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="text-card-foreground">{supplier.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-card-foreground">{supplier.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-card-foreground">{supplier.address}</span>
                        </div>
                      </div>

                      {/* Products */}
                      <div>
                        <p className="text-sm font-medium text-card-foreground mb-2">
                          Productos Suministrados:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {supplier.products.map((productId) => {
                            const product = getProductById(productId);
                            return product ? (
                              <Badge
                                key={productId}
                                variant="outline"
                                className="border-border text-muted-foreground"
                              >
                                {product.name}
                              </Badge>
                            ) : null;
                          })}
                          {supplier.products.length === 0 && (
                            <span className="text-sm text-muted-foreground">
                              Sin productos asignados
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenDialog(supplier)}
                          className="bg-transparent border-border text-card-foreground hover:bg-muted"
                        >
                          <Pencil className="h-4 w-4 mr-2" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteClick(supplier)}
                          className="bg-transparent border-destructive/30 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Eliminar
                        </Button>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">
              {editingSupplier ? "Editar Proveedor" : "Nuevo Proveedor"}
            </DialogTitle>
            <DialogDescription>
              {editingSupplier
                ? "Modifique los datos del proveedor"
                : "Complete los datos del nuevo proveedor"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-card-foreground">Nombre del Proveedor</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Ej: Distribuidora El Granero"
                className={`bg-background ${
                  formErrors.name ? "border-destructive" : "border-input"
                }`}
              />
              {formErrors.name && (
                <p className="text-sm text-destructive">{formErrors.name}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-card-foreground">Teléfono</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="+57 300 123 4567"
                  className={`bg-background ${
                    formErrors.phone ? "border-destructive" : "border-input"
                  }`}
                />
                {formErrors.phone && (
                  <p className="text-sm text-destructive">{formErrors.phone}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-card-foreground">Correo Electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="correo@ejemplo.com"
                  className={`bg-background ${
                    formErrors.email ? "border-destructive" : "border-input"
                  }`}
                />
                {formErrors.email && (
                  <p className="text-sm text-destructive">{formErrors.email}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address" className="text-card-foreground">Dirección</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="Calle 45 #12-34, Ciudad"
                className={`bg-background ${
                  formErrors.address ? "border-destructive" : "border-input"
                }`}
              />
              {formErrors.address && (
                <p className="text-sm text-destructive">{formErrors.address}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-card-foreground">Productos Suministrados</Label>
              <div className="max-h-48 overflow-y-auto border border-input rounded-lg p-3 space-y-2">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center space-x-3 py-1"
                  >
                    <Checkbox
                      id={`product-${product.id}`}
                      checked={formData.products.includes(product.id)}
                      onCheckedChange={(checked) =>
                        handleProductToggle(product.id, checked as boolean)
                      }
                    />
                    <label
                      htmlFor={`product-${product.id}`}
                      className="text-sm text-card-foreground cursor-pointer flex-1"
                    >
                      {product.name}
                      <span className="text-muted-foreground ml-2">
                        ({product.category})
                      </span>
                    </label>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {formData.products.length} productos seleccionados
              </p>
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
              {editingSupplier ? "Guardar Cambios" : "Crear Proveedor"}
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
              ¿Está seguro que desea eliminar el proveedor{" "}
              <span className="font-medium text-card-foreground">
                {supplierToDelete?.name}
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

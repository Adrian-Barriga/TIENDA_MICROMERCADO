"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

export interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  minStock: number;
  unitPrice: number;
  supplierId?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  products: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  date: Date;
  employeeId: string;
}

interface StoreContextType {
  products: Product[];
  suppliers: Supplier[];
  cart: CartItem[];
  sales: Sale[];
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addSupplier: (supplier: Omit<Supplier, "id">) => void;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  addToCart: (product: Product, quantity: number) => { success: boolean; error?: string };
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => { success: boolean; error?: string };
  clearCart: () => void;
  completeSale: (employeeId: string) => Sale | null;
  getLowStockProducts: () => Product[];
  getSupplierById: (id: string) => Supplier | undefined;
  getProductsBySupplier: (supplierId: string) => Product[];
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);



export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Suppliers
        const { data: suppliersData, error: suppliersError } = await supabase
          .from("proveedores")
          .select("*");

        if (suppliersError) throw suppliersError;

        // Fetch Products with Supplier info if possible, though we have the ID
        const { data: productsData, error: productsError } = await supabase
          .from("productos")
          .select("*, proveedores(categoria_productos)");

        if (productsError) throw productsError;

        // Map Products
        const mappedProducts: Product[] = (productsData || []).map((p) => ({
          id: p.id,
          name: p.nombre,
          category: p.proveedores?.categoria_productos || "General", // Fallback if join fails or empty
          stock: p.stock_actual,
          minStock: p.stock_minimo,
          unitPrice: Number(p.precio_unitario),
          supplierId: p.proveedor_id,
        }));

        setProducts(mappedProducts);

        // Map Suppliers and populate 'products' array based on fetched products
        const mappedSuppliers: Supplier[] = (suppliersData || []).map((s) => {
          // Find products for this supplier
          const supplierProducts = mappedProducts
            .filter((p) => p.supplierId === s.id)
            .map((p) => p.id);

          return {
            id: s.id,
            name: s.nombre,
            phone: s.telefono || "",
            // Mapping limitations:
            email: s.contacto_principal || "", // Using contacto_principal as email/contact
            address: "", // Not present in DB schema
            products: supplierProducts,
          };
        });

        setSuppliers(mappedSuppliers);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const addProduct = useCallback(async (product: Omit<Product, "id">) => {
    try {
      // Logic to determine supplier_id if implicit or selected. 
      // The App 'Product' interface has supplierId (optional). 
      // If missing, we might need a default or error.
      // For now, assume it's provided or null.

      const payload = {
        nombre: product.name,
        stock_actual: product.stock,
        precio_unitario: product.unitPrice,
        stock_minimo: product.minStock,
        proveedor_id: product.supplierId,
      };

      const { data, error } = await supabase
        .from("productos")
        .insert([payload])
        .select()
        .single();

      if (error) throw error;

      // Optimistically update or refetch. 
      // Since we need the ID, using the returned data is best.
      const newProduct: Product = {
        ...product,
        id: data.id,
        // We might miss category if it depends on join, but we can reuse input category
      };

      setProducts((prev) => [...prev, newProduct]);

      // Also update supplier product list locally
      if (product.supplierId) {
        setSuppliers((prev) => prev.map(s => {
          if (s.id === product.supplierId) {
            return { ...s, products: [...s.products, data.id] };
          }
          return s;
        }));
      }

    } catch (error) {
      console.error("Error adding product:", error);
    }
  }, []);

  const updateProduct = useCallback(async (id: string, updates: Partial<Product>) => {
    try {
      const payload: any = {};
      if (updates.name !== undefined) payload.nombre = updates.name;
      if (updates.stock !== undefined) payload.stock_actual = updates.stock;
      if (updates.unitPrice !== undefined) payload.precio_unitario = updates.unitPrice;
      if (updates.minStock !== undefined) payload.stock_minimo = updates.minStock;
      // category/supplier updates are tricky if not provided in updates, skip for now if not present

      const { error } = await supabase
        .from("productos")
        .update(payload)
        .eq("id", id);

      if (error) throw error;

      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
      );
    } catch (error) {
      console.error("Error updating product:", error);
    }
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from("productos")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setProducts((prev) => prev.filter((p) => p.id !== id));
      // Update supplier lists
      setSuppliers(prev => prev.map(s => ({
        ...s,
        products: s.products.filter(pid => pid !== id)
      })));
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  }, []);

  const addSupplier = useCallback(async (supplier: Omit<Supplier, "id">) => {
    try {
      const payload = {
        nombre: supplier.name,
        telefono: supplier.phone,
        contacto_principal: supplier.email, // Best effort mapping
        categoria_productos: "General" // Default, as we don't have it in form
      };

      const { data, error } = await supabase
        .from("proveedores")
        .insert([payload])
        .select()
        .single();

      if (error) throw error;

      const newSupplier: Supplier = {
        ...supplier,
        id: data.id,
        products: []
      };

      setSuppliers((prev) => [...prev, newSupplier]);
    } catch (error) {
      console.error("Error adding supplier:", error);
    }
  }, []);

  const updateSupplier = useCallback(async (id: string, updates: Partial<Supplier>) => {
    try {
      const payload: any = {};
      if (updates.name !== undefined) payload.nombre = updates.name;
      if (updates.phone !== undefined) payload.telefono = updates.phone;
      if (updates.email !== undefined) payload.contacto_principal = updates.email;

      const { error } = await supabase
        .from("proveedores")
        .update(payload)
        .eq("id", id);

      if (error) throw error;

      setSuppliers((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
      );
    } catch (error) {
      console.error("Error updating supplier:", error);
    }
  }, []);

  const deleteSupplier = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from("proveedores")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setSuppliers((prev) => prev.filter((s) => s.id !== id));
    } catch (error) {
      console.error("Error deleting supplier:", error);
    }
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity: number): { success: boolean; error?: string } => {
      const existingItem = cart.find((item) => item.product.id === product.id);
      const currentQuantity = existingItem ? existingItem.quantity : 0;
      const totalQuantity = currentQuantity + quantity;

      if (totalQuantity > product.stock) {
        return {
          success: false,
          error: `Stock insuficiente. Solo hay ${product.stock} unidades disponibles.`,
        };
      }

      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { product, quantity }];
      });

      return { success: true };
    },
    [cart]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number): { success: boolean; error?: string } => {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { success: false, error: "Producto no encontrado" };
      }

      if (quantity > product.stock) {
        return {
          success: false,
          error: `Stock insuficiente. Solo hay ${product.stock} unidades disponibles.`,
        };
      }

      if (quantity <= 0) {
        setCart((prev) => prev.filter((item) => item.product.id !== productId));
      } else {
        setCart((prev) =>
          prev.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item
          )
        );
      }

      return { success: true };
    },
    [products]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const completeSale = useCallback(
    (employeeId: string): Sale | null => {
      if (cart.length === 0) return null;

      const subtotal = cart.reduce(
        (sum, item) => sum + item.product.unitPrice * item.quantity,
        0
      );
      const tax = subtotal * 0.19; // 19% IVA
      const total = subtotal + tax;

      const sale: Sale = {
        id: Date.now().toString(),
        items: [...cart],
        subtotal,
        tax,
        total,
        date: new Date(),
        employeeId,
      };

      // In a real app, we would insert 'ventas' and 'detalle_ventas' here via Supabase transactions.
      // For now, we update local state and let the UI reflect changes. 
      // Ideally trigger a separate async process to save sale.

      // Update stock
      setProducts((prev) =>
        prev.map((product) => {
          const cartItem = cart.find((item) => item.product.id === product.id);
          if (cartItem) {
            // Optimistic update
            return { ...product, stock: product.stock - cartItem.quantity };
          }
          return product;
        })
      );

      setSales((prev) => [...prev, sale]);
      setCart([]);

      return sale;
    },
    [cart]
  );

  const getLowStockProducts = useCallback(() => {
    return products.filter((p) => p.stock < p.minStock);
  }, [products]);

  const getSupplierById = useCallback(
    (id: string) => {
      return suppliers.find((s) => s.id === id);
    },
    [suppliers]
  );

  const getProductsBySupplier = useCallback(
    (supplierId: string) => {
      const supplier = suppliers.find((s) => s.id === supplierId);
      if (!supplier) return [];
      // Use the derived product list from the supplier object if it's reliable, 
      // or filter products list again. 
      // Since we populate supplier.products, we can use it.
      return products.filter((p) => supplier.products.includes(p.id));
    },
    [suppliers, products]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        suppliers,
        cart,
        sales,
        addProduct,
        updateProduct,
        deleteProduct,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        completeSale,
        getLowStockProducts,
        getSupplierById,
        getProductsBySupplier,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}

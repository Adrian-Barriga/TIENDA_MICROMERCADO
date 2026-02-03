"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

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

// Initial mock data
const INITIAL_PRODUCTS: Product[] = [
  { id: "1", name: "Arroz Diana 500g", category: "Arroz", stock: 45, minStock: 10, unitPrice: 2500 },
  { id: "2", name: "Arroz Roa 1kg", category: "Arroz", stock: 8, minStock: 10, unitPrice: 4200 },
  { id: "3", name: "Azúcar Manuelita 1kg", category: "Azúcar", stock: 32, minStock: 15, unitPrice: 3800 },
  { id: "4", name: "Azúcar Incauca 500g", category: "Azúcar", stock: 5, minStock: 12, unitPrice: 2100 },
  { id: "5", name: "Fríjol Cargamanto 500g", category: "Granos", stock: 25, minStock: 8, unitPrice: 4500 },
  { id: "6", name: "Lenteja Verde 500g", category: "Granos", stock: 18, minStock: 10, unitPrice: 3200 },
  { id: "7", name: "Aceite Girasol 1L", category: "Aceites", stock: 3, minStock: 8, unitPrice: 8900 },
  { id: "8", name: "Aceite Oliva 500ml", category: "Aceites", stock: 12, minStock: 5, unitPrice: 15500 },
  { id: "9", name: "Sal Refisal 1kg", category: "Condimentos", stock: 40, minStock: 15, unitPrice: 1800 },
  { id: "10", name: "Harina Pan 1kg", category: "Harinas", stock: 28, minStock: 12, unitPrice: 4100 },
  { id: "11", name: "Pasta Doria Spaguetti 500g", category: "Pastas", stock: 35, minStock: 15, unitPrice: 2800 },
  { id: "12", name: "Avena Quaker 400g", category: "Cereales", stock: 6, minStock: 10, unitPrice: 5200 },
];

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: "1",
    name: "Distribuidora El Granero",
    phone: "+57 300 123 4567",
    email: "ventas@elgranero.com",
    address: "Calle 45 #12-34, Bogotá",
    products: ["1", "2", "5", "6"],
  },
  {
    id: "2",
    name: "Azúcares del Valle",
    phone: "+57 315 987 6543",
    email: "contacto@azucaresdelvalle.com",
    address: "Carrera 10 #56-78, Cali",
    products: ["3", "4"],
  },
  {
    id: "3",
    name: "Aceites Premium S.A.",
    phone: "+57 320 456 7890",
    email: "pedidos@aceitespremium.com",
    address: "Avenida 30 #89-12, Medellín",
    products: ["7", "8"],
  },
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  const addProduct = useCallback((product: Omit<Product, "id">) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
    };
    setProducts((prev) => [...prev, newProduct]);
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addSupplier = useCallback((supplier: Omit<Supplier, "id">) => {
    const newSupplier: Supplier = {
      ...supplier,
      id: Date.now().toString(),
    };
    setSuppliers((prev) => [...prev, newSupplier]);
  }, []);

  const updateSupplier = useCallback((id: string, updates: Partial<Supplier>) => {
    setSuppliers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  }, []);

  const deleteSupplier = useCallback((id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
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

      // Update stock
      setProducts((prev) =>
        prev.map((product) => {
          const cartItem = cart.find((item) => item.product.id === product.id);
          if (cartItem) {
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

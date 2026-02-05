"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

export type UserRole = "administrador" | "empleado";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (permission: "inventory" | "pos" | "suppliers" | "reports") => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ROLE_PERMISSIONS: Record<string, string[]> = {
  administrador: ["inventory", "pos", "suppliers", "reports"],
  empleado: ["pos", "inventory"],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('usuario', email) // Using 'usuario' column as email/username
        .eq('clave', password)
        .single();

      if (error || !data) {
        console.error("Login failed:", error);
        return false;
      }

      // Map DB user to App User
      const appUser: User = {
        id: data.id,
        name: data.nombre_completo,
        email: data.usuario,
        role: data.rol.toLowerCase() as UserRole // Normalize 'Administrador' -> 'administrador'
      };

      setUser(appUser);
      return true;
    } catch (err) {
      console.error("Unexpected error during login:", err);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const hasPermission = useCallback(
    (permission: "inventory" | "pos" | "suppliers" | "reports"): boolean => {
      if (!user) return false;
      return ROLE_PERMISSIONS[user.role].includes(permission);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

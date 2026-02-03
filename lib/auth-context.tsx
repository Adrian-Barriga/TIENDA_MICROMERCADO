"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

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

// Mock users for demonstration
const MOCK_USERS: Record<string, { password: string; user: User }> = {
  "admin@micromercado.com": {
    password: "admin123",
    user: {
      id: "1",
      name: "Carlos Administrador",
      email: "admin@micromercado.com",
      role: "administrador",
    },
  },
  "empleado@micromercado.com": {
    password: "empleado123",
    user: {
      id: "2",
      name: "María Empleada",
      email: "empleado@micromercado.com",
      role: "empleado",
    },
  },
};

const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  administrador: ["inventory", "pos", "suppliers", "reports"],
  empleado: ["pos", "inventory"],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const mockUser = MOCK_USERS[email.toLowerCase()];
    if (mockUser && mockUser.password === password) {
      setUser(mockUser.user);
      return true;
    }
    return false;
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

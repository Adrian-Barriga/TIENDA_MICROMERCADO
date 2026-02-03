"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { LoginPage } from "./login-page";
import { Dashboard } from "./dashboard";

export function AppWrapper() {
  const { isAuthenticated } = useAuth();
  const [showDashboard, setShowDashboard] = useState(false);

  if (!isAuthenticated && !showDashboard) {
    return <LoginPage onLoginSuccess={() => setShowDashboard(true)} />;
  }

  if (isAuthenticated) {
    return <Dashboard />;
  }

  return <LoginPage onLoginSuccess={() => setShowDashboard(true)} />;
}

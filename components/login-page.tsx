"use client";

import React from "react"

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Store, AlertCircle, Eye, EyeOff, Loader2, ShoppingBasket } from "lucide-react";

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setError("");

    if (!email.trim()) {
      setError("Por favor ingrese su correo electrónico");
      return;
    }

    if (!validateEmail(email)) {
      setError("Por favor ingrese un correo electrónico válido");
      return;
    }

    if (!password.trim()) {
      setError("Por favor ingrese su contraseña");
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setIsLoading(true);

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const success = await login(email, password);
    setIsLoading(false);

    if (success) {
      onLoginSuccess();
    } else {
      setError("Credenciales inválidas. Por favor verifique su correo y contraseña.");
    }
  };

  const emailError = touched.email && !email.trim();
  const passwordError = touched.password && !password.trim();

  return (
    <div className="w-full h-screen lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center w-20 h-20 bg-primary/10 rounded-2xl mb-4">
              <ShoppingBasket className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground text-center">Micromercado David</h1>
            <p className="text-muted-foreground text-center">Sistema de Gestión Integral</p>
          </div>

          <Card className="border-border shadow-none bg-transparent">
            <CardHeader className="space-y-1 px-0">
              <CardTitle className="text-xl text-card-foreground">Iniciar Sesión</CardTitle>
              <CardDescription>
                Ingrese sus credenciales para acceder al sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-destructive">{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-card-foreground">
                    Correo Electrónico
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                    className={`bg-card ${emailError ? "border-destructive focus-visible:ring-destructive" : ""}`}
                    disabled={isLoading}
                  />
                  {emailError && (
                    <p className="text-sm text-destructive">Este campo es requerido</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-card-foreground">
                    Contraseña
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                      className={`bg-card pr-10 ${passwordError ? "border-destructive focus-visible:ring-destructive" : ""}`}
                      disabled={isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="sr-only">
                        {showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      </span>
                    </Button>
                  </div>
                  {passwordError && (
                    <p className="text-sm text-destructive">Este campo es requerido</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Iniciando sesión...
                    </>
                  ) : (
                    "Iniciar Sesión"
                  )}
                </Button>
              </form>

              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground text-center mb-3">
                  Credenciales de prueba:
                </p>
                <div className="space-y-2 text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  <div>
                    <span className="font-medium text-foreground">Administrador:</span>
                    <br />
                    admin@micromercado.com / admin123
                  </div>
                  <div>
                    <span className="font-medium text-foreground">Empleado:</span>
                    <br />
                    empleado@micromercado.com / empleado123
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="hidden lg:block relative p-12 bg-muted/20">
        <div className="w-full h-full rounded-3xl overflow-hidden relative shadow-2xl">
          <img
            src="/login-illustration.png"
            alt="Micromercado David"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-primary/10 mix-blend-overlay"></div>
        </div>
      </div>
    </div>
  );
}

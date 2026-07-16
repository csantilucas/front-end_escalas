// src/app/login/page.tsx
"use client";

import { useState, FormEvent } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";

export default function LoginPage() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!email || !pass) {
      setError("Por favor, preencha todos os campos.");
      return;
    }

    setIsLoading(true);

    try {
      await signIn({ email, pass });
    } catch (err: any) {
      setError(err.message || "Credenciais incorretas.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-zinc-950 select-none">
      <div className="w-full max-w-[340px] flex flex-col gap-5">
        
        {/* Identidade Minimalista */}
        <div className="text-left">
          <h1 className="text-lg font-bold text-zinc-100 tracking-tight">
            Alpha.
          </h1>
          <p className="text-zinc-500 text-xs">
            Acesse o painel de escalas
          </p>
        </div>

        {/* Notificação de erro compacta */}
        {error && (
          <div className="p-2.5 bg-red-950/20 border border-red-900/30 text-red-400 text-xs rounded-lg">
            {error}
          </div>
        )}

        {/* Formulário com espaçamentos compactos */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            id="email"
            label="E-mail"
            type="email"
            placeholder="nome@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />

          <Input
            id="password"
            label="Senha"
            type="password"
            placeholder="••••••••"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            disabled={isLoading}
          />

          <Button 
            type="submit" 
            className="w-full mt-1.5" 
            isLoading={isLoading}
          >
            Entrar
          </Button>
        </form>

        {/* Rodapé de Ajuda Neutro */}
        <div className="text-center pt-2">
          <p className="text-[10px] text-zinc-600 hover:text-zinc-500 transition-colors cursor-pointer">
            Esqueceu seus dados? Contate o suporte.
          </p>
        </div>

      </div>
    </main>
  );
}
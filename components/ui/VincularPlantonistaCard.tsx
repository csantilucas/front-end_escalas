// src/components/ui/VincularPlantonistaCard.tsx
"use client";

import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/Button";

interface UserOption {
  id: string;
  name: string;
}

interface VincularCardProps {
  usuarios: UserOption[];
  isSubmitting: boolean;
  onSubmit: (userId: string) => Promise<void>;
}

export function VincularPlantonistaCard({ usuarios, isSubmitting, onSubmit }: VincularCardProps) {
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!userId) return setError("Selecione um usuário para vincular.");
    setError("");
    try {
      await onSubmit(userId);
      setUserId("");
    } catch (err: any) {
      setError(err.message || "Erro ao vincular.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Vincular Analista à Fila</h2>
        <p className="text-[10px] text-zinc-500">Adiciona o usuário no fim da esteira sequencial em loop</p>
      </div>

      {error && (
        <div className="p-2 bg-red-950/20 border border-red-900/30 text-red-400 text-[11px] rounded-lg">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex flex-col gap-1 w-full text-left">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Selecionar Usuário</label>
          <select 
            value={userId} 
            onChange={(e) => setUserId(e.target.value)}
            className="w-full rounded-lg border border-zinc-800/80 bg-zinc-900/30 px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-zinc-700 h-[29px]"
          >
            <option value="" className="bg-zinc-950">Selecione...</option>
            {usuarios.map(u => <option key={u.id} value={u.id} className="bg-zinc-950">{u.name}</option>)}
          </select>
        </div>
        <Button type="submit" isLoading={isSubmitting} className="w-full sm:w-auto px-5 h-[29px]">Vincular</Button>
      </div>
    </form>
  );
}
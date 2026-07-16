// src/components/ui/NextShiftCard.tsx
"use client";

import { useEffect, useState } from "react";
import { Clock, Calendar, User } from "lucide-react";
import { registroService } from "@/services";

interface NextShiftData {
  id: string;
  data: string;
  startTime: string;
  endTime: string;
  user?: {
    name: string;
    email: string;
  };
}

export function NextShiftCard() {
  const [proximo, setProximo] = useState<NextShiftData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregarProximo() {
      try {
        setLoading(true);
        // Consome o endpoint /register/next da API
        const data = await registroService.next();
        setProximo(data);
      } catch (error) {
        console.error("Erro ao buscar próximo plantão ativo:", error);
      } finally {
        setLoading(false);
      }
    }
    carregarProximo();
  }, []);

  const formatarData = (dataStr: string) => {
    return new Date(dataStr).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatarHora = (dataStr: string) => {
    return new Date(dataStr).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    });
  };

  if (loading) {
    return (
      <div className="p-4 bg-zinc-900/20 border border-zinc-900 rounded-xl animate-pulse h-[110px] w-full flex flex-col justify-between" />
    );
  }

  if (!proximo) {
    return (
      <div className="p-4 bg-zinc-900/20 border border-zinc-900 rounded-xl w-full flex items-center justify-center h-[110px]">
        <p className="text-[11px] text-zinc-500">Sem plantões ativos no momento.</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-zinc-900/20 border border-zinc-900 rounded-xl w-full flex flex-col gap-3 select-none">
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
          Próximo Analista Ativo
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" title="Próximo na fila" />
      </div>

      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400">
          <User size={14} />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-zinc-200">
            {proximo.user?.name || "Não atribuído"}
          </span>
          <span className="text-[10px] text-zinc-500">
            {proximo.user?.email || "—"}
          </span>
        </div>
      </div>

      <div className="flex gap-4 pt-1 border-t border-zinc-900/60 text-[10px] text-zinc-400 font-mono">
        <div className="flex items-center gap-1.5">
          <Calendar size={11} className="text-zinc-600" />
          <span>{formatarData(proximo.data)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={11} className="text-zinc-600" />
          <span>{`${formatarHora(proximo.startTime)} - ${formatarHora(proximo.endTime)}`}</span>
        </div>
      </div>
    </div>
  );
}
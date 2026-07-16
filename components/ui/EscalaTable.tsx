// src/components/ui/EscalaTable.tsx
"use client";

import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RegistroEscala {
  id: string;
  plantao_id: string;
  user_id: string;
  data: string;
  startTime: string;
  endTime: string;
  plantao?: {
    nome: string;
  };
  user?: {
    name: string;
  };
}

interface EscalaTableProps {
  registros: RegistroEscala[];
  isAdmin?: boolean;
  onEditClick?: (registro: RegistroEscala) => void;
  onDeleteClick?: (registro: RegistroEscala) => void;
  isLoading?: boolean;
}

export function EscalaTable({ 
  registros, 
  isAdmin = false, 
  onEditClick, 
  onDeleteClick, 
  isLoading = false 
}: EscalaTableProps) {
  
  // 🟢 CORREÇÃO CRÍTICA: Força o formatador a usar a Timezone UTC para exibir o dia literal do banco
  const formatarData = (dataStr: string) => {
    if (!dataStr) return "-";
    return new Date(dataStr).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC" // 👈 Impede o navegador de subtrair ou somar horas baseando-se no fuso local
    });
  };

  // Formatador de horas mantendo alinhamento UTC
  const formatarHora = (dataStr: string) => {
    if (!dataStr) return "-";
    return new Date(dataStr).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC"
    });
  };

  if (isLoading) {
    return (
      <div className="w-full flex flex-col gap-2 animate-pulse">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-9 bg-zinc-900/50 border border-zinc-900 rounded-lg w-full" />
        ))}
      </div>
    );
  }

  if (!registros || registros.length === 0) {
    return (
      <div className="text-center p-6 bg-zinc-900/10 border border-zinc-900/50 rounded-xl">
        <p className="text-xs text-zinc-500">Nenhum registro de escala encontrado.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-zinc-900 bg-zinc-900/20 text-zinc-500 font-semibold select-none">
            <th className="px-4 py-2.5 font-bold uppercase tracking-wider text-[10px]">Plantonista</th>
            <th className="px-4 py-2.5 font-medium">Atendente original</th>
            <th className="px-4 py-2.5 font-bold text-center uppercase tracking-wider text-[10px]">Data</th>
            <th className="px-4 py-2.5 font-medium text-center">Horário</th>
            {isAdmin && <th className="px-4 py-2.5 font-medium text-right pr-6">Ações</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-900 text-zinc-300">
          {registros.map((registro) => (
            <tr 
              key={registro.id} 
              className="hover:bg-zinc-800/10 transition-colors"
            >
              <td className="px-4 py-3 font-bold text-zinc-100 text-sm tracking-wide">
                {registro.user?.name || "Não atribuído"}
              </td>
              
              <td className="px-4 py-3 text-zinc-400 font-medium">
                {registro.plantao?.nome || "Não informado"}
              </td>
              
              {/* Data formatada rigorosamente sob fuso imutável UTC */}
              <td className="px-4 py-3 text-center">
                <span className="bg-zinc-900 border border-zinc-800 text-zinc-100 px-2.5 py-1 rounded-md font-bold font-mono text-[11px] tracking-wide shadow-sm inline-block">
                  {formatarData(registro.data)}
                </span>
              </td>
              
              <td className="px-4 py-3 text-center text-zinc-400 font-mono">
                {`${formatarHora(registro.startTime)} - ${formatarHora(registro.endTime)}`}
              </td>
              
              {isAdmin && (
                <td className="px-4 py-3 text-right pr-6">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => onEditClick && onEditClick(registro)}
                      className="p-1 hover:bg-zinc-900 rounded-md text-zinc-500 hover:text-zinc-200 transition-all inline-flex items-center justify-center active:scale-95"
                      title="Editar escala"
                    >
                      <Pencil size={13} />
                    </button>

                    <button
                      onClick={() => onDeleteClick && onDeleteClick(registro)}
                      className="p-1 hover:bg-red-950/30 rounded-md text-zinc-500 hover:text-red-400 transition-all inline-flex items-center justify-center active:scale-95"
                      title="Excluir escala"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
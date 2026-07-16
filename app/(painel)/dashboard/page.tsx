// src/app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { EscalaTable, RegistroEscala } from "@/components/ui/EscalaTable";
import { NextShiftCard } from "@/components/ui/NextShiftCard";
import { AnalistaMetricCard } from "@/components/ui/AnalistaMetricCard";
import { registroService, dashboardService, TicketUserData } from "@/services";

export default function DashboardPage() {
  const { user } = useAuth();
  const [escalas, setEscalas] = useState<RegistroEscala[]>([]);
  const [report, setReport] = useState<TicketUserData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregarDadosDashboard() {
      try {
        setLoading(true);
        const hojeStr = new Date().toISOString().split("T")[0];

        const [escalasData, metricsData] = await Promise.all([
          registroService.list(1),
          dashboardService.getTicketsReport(hojeStr, hojeStr)
        ]);

        setEscalas(escalasData.registros);
        setReport(metricsData);
      } catch (error) {
        console.error("Erro ao carregar dados para a dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    
    carregarDadosDashboard();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Cabeçalho de Boas-vindas */}
      <div className="flex flex-col gap-0.5">
        <h1 className="text-base font-bold text-zinc-100">Visão Geral</h1>
        <p className="text-xs text-zinc-500">
          Bem-vindo de volta, {user?.name}.
        </p>
      </div>

    
      {/* Grid de Cards Compactos */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Informações de Acesso */}
        <div className="p-4 bg-zinc-900/20 border border-zinc-900 rounded-xl flex flex-col justify-between h-[110px]">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
            Seu Acesso
          </span>
          <div className="flex flex-col gap-0.5 mt-auto">
            <p className="text-xs font-semibold text-zinc-200 capitalize">
              {user?.typeUser}
            </p>
            <p className="text-[10px] text-zinc-500">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Card 2: Próximo Analista Ativo da Fila */}
        <NextShiftCard />
      </div>


      {/* Seção da Tabela de Plantões */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Próximos Plantões Gerados
          </h2>
          <p className="text-[11px] text-zinc-600">
            Últimas escalas ativas programadas na fila
          </p>
        </div>

        <EscalaTable 
          registros={escalas} 
          isLoading={loading}
          isAdmin={false}
        />
      </div>

      {/* Seção: Métricas de Chamados */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Métricas de Chamados (Hoje)
          </h2>
          <p className="text-[11px] text-zinc-600">
            Produtividade e tempos médios extraídos do microsserviço
          </p>
        </div>

        {loading ? (
          <div className="text-xs text-zinc-600 animate-pulse">Buscando métricas externas...</div>
        ) : report.length === 0 ? (
          <div className="text-xs text-zinc-500 italic p-2 border border-dashed border-zinc-900 rounded-lg">
            Nenhuma atividade registrada no microsserviço até o momento.
          </div>
        ) : (
          /* 🟢 GRID INTELIGENTE AUTO-FILL: Os cards têm tamanho mínimo de 280px e crescem de forma 100% flexível */
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 items-stretch">
            {report.map((analista: TicketUserData, index: number) => (
              <div key={index} className="h-full">
                <AnalistaMetricCard dados={analista} />
              </div>
            ))}
          </div>
        )}
      </div>

      

    </div>
  );
}
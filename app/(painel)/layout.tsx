// src/app/dashboard/layout.tsx
import { Sidebar } from "@/components/common/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-300 antialiased">
      {/* Menu Lateral Fixo */}
      <Sidebar />

      {/* Área Principal de Conteúdo das Telas */}
      {/* 🟢 PADDING REDUZIDO: de p-8 (32px) para p-4 (16px) */}
      <main className="flex-1 h-screen overflow-y-auto p-4">
        {/* 🟢 LARGURA AJUSTADA: max-w-5xl (1024px) para dar mais folga lateral aos cards e tabelas */}
        <div className="max-w-6xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
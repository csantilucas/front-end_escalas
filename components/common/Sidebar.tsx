// src/components/common/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const isAdmin = user?.typeUser === "admin";

  // Links do menu
  const menuItems = [
    { label: "Dashboard", href: "/dashboard", show: true },
    { label: "Plantonistas", href: "/plantonistas", show: isAdmin },
    { label: "Usuários", href: "/usuarios", show: isAdmin },
  ];

  return (
    <aside className="w-56 h-screen bg-zinc-900/40 border-r border-zinc-900 flex flex-col justify-between p-4 select-none">
      <div className="flex flex-col gap-6">
        {/* Logo Minimalista */}
        <div className="px-2">
          <h1 className="text-sm font-bold text-zinc-100 tracking-tight">Alpha.</h1>
          <p className="text-[10px] text-zinc-500">Escalas de Atendimento</p>
        </div>

        {/* Itens do Menu */}
        <nav className="flex flex-col gap-1">
          {menuItems
            .filter((item) => item.show)
            .map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    isActive
                      ? "bg-zinc-900 text-zinc-100 border border-zinc-800"
                      : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/30"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
        </nav>
      </div>

      {/* Perfil e Botão Sair */}
      <div className="flex flex-col gap-3 pt-4 border-t border-zinc-900 px-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-zinc-300 truncate">
            {user?.name}
          </span>
          <span className="text-[10px] text-zinc-500 capitalize">
            {user?.typeUser}
          </span>
        </div>

        <button
          onClick={signOut}
          className="text-left text-[11px] font-medium text-red-500/80 hover:text-red-400 transition-colors"
        >
          Sair do sistema
        </button>
      </div>
    </aside>
  );
}
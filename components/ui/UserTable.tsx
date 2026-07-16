// src/components/ui/UserTable.tsx
"use client";

interface Usuario {
  id: string;
  name: string;
  email: string;
  typeUser: string;
  id_atendente?: string;
}

interface UserTableProps {
  usuarios: Usuario[];
  isLoading: boolean;
}

export function UserTable({ usuarios, isLoading }: UserTableProps) {
  if (isLoading) {
    return (
      <div className="w-full flex flex-col gap-2 p-4 animate-pulse">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-8 bg-zinc-900/50 border border-zinc-900 rounded-lg w-full" />
        ))}
      </div>
    );
  }

  if (usuarios.length === 0) {
    return (
      <div className="text-center p-8 bg-zinc-900/10 border border-zinc-900/50 rounded-xl">
        <p className="text-xs text-zinc-500">Nenhum usuário cadastrado no sistema.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-zinc-900 bg-zinc-900/20 text-zinc-500 font-semibold select-none">
            <th className="px-4 py-2.5 font-medium">Nome</th>
            <th className="px-4 py-2.5 font-medium">E-mail</th>
            <th className="px-4 py-2.5 font-medium text-center">Nível de Acesso</th>
            <th className="px-4 py-2.5 font-medium text-center">ID Atendente</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-900 text-zinc-300">
          {usuarios.map((usr) => (
            <tr key={usr.id} className="hover:bg-zinc-900/10 transition-colors">
              <td className="px-4 py-2.5 font-medium text-zinc-200">{usr.name}</td>
              <td className="px-4 py-2.5 text-zinc-400 font-mono">{usr.email}</td>
              <td className="px-4 py-2.5 text-center">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                    usr.typeUser === "admin"
                      ? "bg-zinc-900 text-zinc-200 border border-zinc-800"
                      : "bg-zinc-950 text-zinc-500 border border-zinc-900"
                  }`}
                >
                  {usr.typeUser}
                </span>
              </td>
              <td className="px-4 py-2.5 text-center text-zinc-400 font-mono">
                {usr.id_atendente || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
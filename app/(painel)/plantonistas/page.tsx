// src/app/plantonistas/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { EscalaTable, RegistroEscala } from "@/components/ui/EscalaTable";
import { VincularPlantonistaCard } from "@/components/ui/VincularPlantonistaCard";
import { GerarEscalaLoopCard } from "@/components/ui/GerarEscalaLoopCard";
import { CriarEscalaManualCard } from "@/components/ui/CriarEscalaManualCard";
import { ShieldAlert, CalendarRange, UserPlus, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { registroService, userService } from "@/services";

export default function PlantonistasPage() {
  const { user } = useAuth();
  const [registros, setRegistros] = useState<RegistroEscala[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [listaUsuarios, setListaUsuarios] = useState([]);

  const [activeCard, setActiveCard] = useState<"vincular" | "gerar" | "criar" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados para a Modal Flutuante de Edição
  const [escalaParaEditar, setEscalaParaEditar] = useState<RegistroEscala | null>(null);
  const [formDataEdit, setFormDataEdit] = useState({
    userId: "",
    data: "",
    startTime: "",
    endTime: ""
  });

  const isAdmin = user?.typeUser === "admin";

  async function carregarEscalas(page: number) {
    try {
      setLoading(true);
      const data = await registroService.list(page);
      setRegistros(data.registros);
      setTotalPaginas(data.pages);
      setPaginaAtual(page);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) {
      carregarEscalas(paginaAtual);
      userService.listAll().then(setListaUsuarios).catch(console.error);
    }
  }, [isAdmin, paginaAtual]);

  // Handler disparado pelo clique do lápis dentro da tabela
  async function handleAbrirEdicao(escala: RegistroEscala) {
    try {
      const dadosOriginais = await registroService.findById(escala.id);
      setEscalaParaEditar(dadosOriginais);
      
      const formatarParaInputLocal = (isoStr: string) => {
        if (!isoStr) return "";
        if (isoStr.includes("T")) {
          return isoStr.substring(0, 16);
        }
        return isoStr;
      };

      setFormDataEdit({
        userId: dadosOriginais.user_id,
        data: formatarParaInputLocal(dadosOriginais.data),
        startTime: formatarParaInputLocal(dadosOriginais.startTime),
        endTime: formatarParaInputLocal(dadosOriginais.endTime)
      });
    } catch (error) {
      console.error("Erro ao carregar dados do registro:", error);
      alert("Não foi possível carregar os dados atualizados deste plantão.");
    }
  }

  // 🟢 NOVO HANDLER: Disparado pelo clique do ícone da lixeira dentro da tabela
  async function handleExcluirEscala(escala: RegistroEscala) {
    const nomePlantonista = escala.user?.name || "Não atribuído";
    const postoAtendimento = escala.plantao?.nome || "Não informado";
    
    const confirmar = window.confirm(
      `Tens a certeza que desejas apagar permanentemente a escala do plantonista "${nomePlantonista}" no posto "${postoAtendimento}"?`
    );

    if (!confirmar) return;

    try {
      setLoading(true);
      await registroService.delete(escala.id);
      
      // Se a página atual ficar vazia após apagar (e não for a primeira), retrocede uma página
      const novaPagina = registros.length === 1 && paginaAtual > 1 ? paginaAtual - 1 : paginaAtual;
      carregarEscalas(novaPagina);
    } catch (error) {
      console.error("Erro ao excluir registro:", error);
      alert("Erro ao excluir o registro de escala de plantão.");
    } finally {
      setLoading(false);
    }
  }

  // Handler para salvar a edição do registro
  async function handleSalvarEdicao(e: React.FormEvent) {
    e.preventDefault();
    if (!escalaParaEditar) return;

    setIsSubmitting(true);
    try {
      if (formDataEdit.userId !== escalaParaEditar.user_id) {
        await registroService.transfer(escalaParaEditar.id, formDataEdit.userId);
      }

      await registroService.update(escalaParaEditar.id, {
        data: formDataEdit.data.includes("Z") ? formDataEdit.data : `${formDataEdit.data}:00.000Z`,
        startTime: formDataEdit.startTime.includes("Z") ? formDataEdit.startTime : `${formDataEdit.startTime}:00.000Z`,
        endTime: formDataEdit.endTime.includes("Z") ? formDataEdit.endTime : `${formDataEdit.endTime}:00.000Z`
      });

      setEscalaParaEditar(null);
      carregarEscalas(paginaAtual);
    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.error || "Erro ao salvar as modificações do registro.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Outros Handlers já existentes
  async function onVincular(userId: string) {
    setIsSubmitting(true);
    try {
      const api = (await import("../../../lib/api")).default;
      await api.post("/plantao", { userId });
      setActiveCard(null);
      carregarEscalas(1);
    } finally { setIsSubmitting(false); }
  }

  async function onGerarLoop(payload: any) {
    setIsSubmitting(true);
    try {
      await registroService.autoGenerate(payload);
      setActiveCard(null);
      carregarEscalas(1);
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao gerar escala automática.");
    } finally { setIsSubmitting(false); }
  }

  async function onCriarManual(payload: any) {
    setIsSubmitting(true);
    try {
      await registroService.registerManual(payload);
      setActiveCard(null);
      carregarEscalas(1);
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao criar registro.");
    } finally { setIsSubmitting(false); }
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-center select-none">
        <div className="p-3 bg-red-950/10 border border-red-900/20 text-red-400 rounded-xl"><ShieldAlert size={20} /></div>
        <h1 className="text-sm font-bold text-zinc-200">Acesso Restrito</h1>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      
      <style>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: rgba(9, 9, 11, 0.85);
          backdrop-filter: blur(4px);
          padding: 1rem;
        }
        .modal-card {
          background-color: #18181b;
          border: 1px solid #27272a;
          border-radius: 0.75rem;
          width: 100%;
          max-width: 26rem;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
        }
        .modal-header {
          padding: 0.85rem 1rem;
          border-bottom: 1px solid #27272a;
          background-color: rgba(24, 24, 27, 0.5);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .modal-body {
          padding: 1.25rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .modal-footer {
          padding: 0.85rem 1rem;
          border-top: 1px solid #27272a;
          background-color: rgba(24, 24, 27, 0.3);
          display: flex;
          justify-content: flex-end;
          gap: 0.5rem;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .form-label {
          font-size: 10px;
          font-weight: 700;
          color: #71717a;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .form-input-field {
          width: 100%;
          background-color: #09090b;
          border: 1px solid #27272a;
          border-radius: 0.375rem;
          padding: 0.5rem 0.75rem;
          color: #e4e4e7;
          font-size: 0.75rem;
          outline: none;
          transition: border-color 0.15s ease;
        }
        .form-input-field:focus {
          border-color: #3f3f46;
        }
      `}</style>

      <div className="flex flex-col md:flex-row justify-between md:items-center gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-base font-bold text-zinc-100">Controle de Plantões</h1>
          <p className="text-xs text-zinc-500">Gerencie e distribua as escalas de atendimento em fila</p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <Button variant={activeCard === "vincular" ? "outline" : "secondary"} onClick={() => setActiveCard(activeCard === "vincular" ? null : "vincular")} className="flex items-center gap-1.5 px-3 py-1.5 text-xs">
            {activeCard === "vincular" ? <X size={12} /> : <UserPlus size={12} />} <span>Plantonista</span>
          </Button>
          <Button variant={activeCard === "gerar" ? "outline" : "secondary"} onClick={() => setActiveCard(activeCard === "gerar" ? null : "gerar")} className="flex items-center gap-1.5 px-3 py-1.5 text-xs">
            {activeCard === "gerar" ? <X size={12} /> : <CalendarRange size={12} />} <span>Gerar Loop</span>
          </Button>
          <Button variant={activeCard === "criar" ? "outline" : "primary"} onClick={() => setActiveCard(activeCard === "criar" ? null : "criar")} className="flex items-center gap-1.5 px-3 py-1.5 text-xs">
            {activeCard === "criar" ? <X size={12} /> : <Plus size={12} />} <span>Criar Escala</span>
          </Button>
        </div>
      </div>

      {activeCard && (
        <div className="p-4 bg-zinc-900/20 border border-zinc-900 rounded-xl animate-in slide-in-from-top-2 duration-200">
          {activeCard === "vincular" && <VincularPlantonistaCard usuarios={listaUsuarios} isSubmitting={isSubmitting} onSubmit={onVincular} />}
          {activeCard === "gerar" && <GerarEscalaLoopCard isSubmitting={isSubmitting} onSubmit={onGerarLoop} />}
          {activeCard === "criar" && <CriarEscalaManualCard usuarios={listaUsuarios} isSubmitting={isSubmitting} onSubmit={onCriarManual} />}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {/* 🟢 ATUALIZADO: Passado handleExcluirEscala no parâmetro onDeleteClick */}
        <EscalaTable 
          registros={registros} 
          isLoading={loading} 
          isAdmin={true} 
          onEditClick={handleAbrirEdicao} 
          onDeleteClick={handleExcluirEscala} 
        />
        
        {totalPaginas > 1 && (
          <div className="flex items-center justify-between pt-2 px-1 text-xs text-zinc-500 select-none">
            <span>Página <strong className="text-zinc-300 font-medium">{paginaAtual}</strong> de {totalPaginas}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPaginaAtual(p => Math.max(p - 1, 1))} disabled={paginaAtual === 1 || loading} className="p-1 rounded-md border border-zinc-900 bg-zinc-900/30 text-zinc-400 disabled:opacity-30"><ChevronLeft size={15} /></button>
              <button onClick={() => setPaginaAtual(p => Math.min(p + 1, totalPaginas))} disabled={paginaAtual === totalPaginas || loading} className="p-1 rounded-md border border-zinc-900 bg-zinc-900/30 text-zinc-400 disabled:opacity-30"><ChevronRight size={15} /></button>
            </div>
          </div>
        )}
      </div>

      {/* CARD FLUTUANTE DA MODAL DE EDIÇÃO COM FUNDO ESMAECIDO */}
      {escalaParaEditar && (
        <div className="modal-overlay" onClick={() => setEscalaParaEditar(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Editar Registro de Escala</h3>
              <button type="button" onClick={() => setEscalaParaEditar(null)} className="text-zinc-500 hover:text-zinc-300 transition-colors bg-transparent border-none cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSalvarEdicao}>
              <div className="modal-body">
                
                <div className="form-group">
                  <label className="form-label">Posto de Atendimento</label>
                  <input 
                    type="text" 
                    value={escalaParaEditar.plantao?.nome || "Não informado"}
                    className="form-input-field"
                    style={{ opacity: 0.5, cursor: "not-allowed" }}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Transferir Atendente Responsável</label>
                  <select 
                    value={formDataEdit.userId}
                    onChange={(e) => setFormDataEdit({ ...formDataEdit, userId: e.target.value })}
                    className="form-input-field"
                    required
                  >
                    {listaUsuarios.map((u: any) => (
                      <option key={u.id} value={u.id} className="bg-zinc-950 text-zinc-300">
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Data de Referência</label>
                  <input 
                    type="datetime-local" 
                    value={formDataEdit.data}
                    onChange={(e) => setFormDataEdit({ ...formDataEdit, data: e.target.value })}
                    className="form-input-field"
                    required
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div className="form-group">
                    <label className="form-label">Início do Plantão</label>
                    <input 
                      type="datetime-local" 
                      value={formDataEdit.startTime}
                      onChange={(e) => setFormDataEdit({ ...formDataEdit, startTime: e.target.value })}
                      className="form-input-field"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Término do Plantão</label>
                    <input 
                      type="datetime-local" 
                      value={formDataEdit.endTime}
                      onChange={(e) => setFormDataEdit({ ...formDataEdit, endTime: e.target.value })}
                      className="form-input-field"
                      required
                    />
                  </div>
                </div>

              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  onClick={() => setEscalaParaEditar(null)} 
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                  style={{ border: "none", cursor: "pointer" }}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-500 transition-colors disabled:opacity-50"
                  style={{ border: "none", cursor: "pointer" }}
                >
                  {isSubmitting ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
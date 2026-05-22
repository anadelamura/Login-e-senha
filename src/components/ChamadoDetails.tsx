import React, { useState } from 'react';
import { Chamado } from '../types';
import { Clock, CheckCircle2, AlertTriangle, MessageSquare, Wrench, Siren, Calendar, ArrowLeft, Send } from 'lucide-react';

interface ChamadoDetailsProps {
  chamado: Chamado;
  userRole: 'operador' | 'mecanico';
  username: string;
  onCloseChamado: (id: string | number, mecanico: string, solucao: string) => Promise<void>;
  onBackToList?: () => void;
}

export default function ChamadoDetails({ chamado, userRole, username, onCloseChamado, onBackToList }: ChamadoDetailsProps) {
  const [solucao, setSolucao] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isAberto = chamado.status === 'aberto';
  const isMecanico = userRole === 'mecanico';

  const formattedDate = (isoStr?: string | null) => {
    if (!isoStr) return '';
    try {
      const date = new Date(isoStr);
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoStr;
    }
  };

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solucao.trim()) {
      setError('Por favor, descreva o que foi feito para solucionar o problema.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onCloseChamado(chamado.id, username, solucao.trim());
      setSolucao('');
    } catch (e: any) {
      setError(e.message || 'Erro ao salvar encerramento do chamado no banco Supabase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityStyles = {
    alta: {
      bg: 'bg-[#C97C5D]/10 text-[#C97C5D] border-[#C97C5D]/15',
      dot: 'bg-[#C97C5D]',
      text: 'Prioridade Alta'
    },
    media: {
      bg: 'bg-[#5A6B7D]/10 text-[#5A6B7D] border-[#5A6B7D]/15',
      dot: 'bg-[#5A6B7D]',
      text: 'Prioridade Média'
    },
    baixa: {
      bg: 'bg-[#829C87]/10 text-[#829C87] border-[#829C87]/15',
      dot: 'bg-[#829C87]',
      text: 'Prioridade Baixa'
    }
  }[chamado.prioridade];

  return (
    <div className="bg-white rounded-2xl border border-[#E6E0D4] shadow-sm overflow-hidden" id="chamado-details-panel">
      {/* Header */}
      <div className="p-4 bg-[#F2EDE4] text-[#3D3B38] flex items-center justify-between border-b border-[#E6E0D4]">
        <div className="flex items-center gap-2">
          {onBackToList && (
            <button
              onClick={onBackToList}
              className="lg:hidden p-1.5 hover:bg-[#EBE5D9] rounded-lg text-[#3D3B38] transition-colors mr-1 cursor-pointer"
              title="Voltar"
              id="back-to-list-btn"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <Wrench className="h-4 w-4 text-[#829C87]" />
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#5A5854]">
            Ficha Detalhada do Chamado
          </span>
        </div>
        <span className="text-xs font-mono bg-white text-[#5A5854] px-2 py-1 rounded border border-[#E6E0D4]">
          ID #{typeof chamado.id === 'number' && chamado.id > 10000000 ? String(chamado.id).slice(-4) : chamado.id}
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Status indicator row */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FDFBF7] p-3 rounded-xl border border-[#E6E0D4]">
          <div className="flex items-center gap-2">
            {isAberto ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#C97C5D]/10 text-[#C97C5D] border border-[#C97C5D]/15 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#C97C5D] animate-pulse" />
                Em Aberto
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#829C87]/10 text-[#829C87] border border-[#829C87]/15 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#829C87]" />
                Encerrado
              </span>
            )}

            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${priorityStyles.bg}`}>
              <span className={`h-2 w-2 rounded-full ${priorityStyles.dot}`} />
              {priorityStyles.text}
            </span>
          </div>
          
          <span className="text-xs text-[#8C8A84] flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            Aberto em {formattedDate(chamado.created_at)}
          </span>
        </div>

        {/* Title and descriptions */}
        <div className="space-y-3">
          <div>
            <span className="text-[10px] font-bold text-[#A8A49D] uppercase tracking-widest block mb-1">Título do Incidente</span>
            <h3 className="text-xl font-serif font-bold text-[#3D3B38] leading-tight">{chamado.titulo}</h3>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-[#F2EDE4]/50 p-3 rounded-xl border border-[#E6E0D4]">
            <div>
              <span className="text-[10px] font-bold text-[#8C8A84] uppercase tracking-widest block">Máquina / Equipamento</span>
              <span className="text-xs font-mono font-bold text-[#3D3B38] block mt-0.5">{chamado.equipamento}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#8C8A84] uppercase tracking-widest block">Operador Solicitante</span>
              <span className="text-xs font-bold text-[#3D3B38] flex items-center gap-1 mt-0.5">
                <Siren className="h-3.5 w-3.5 text-[#5A6B7D]" />
                {chamado.operador}
              </span>
            </div>
          </div>

          <div className="space-y-1 pt-1">
            <span className="text-[10px] font-bold text-[#A8A49D] uppercase tracking-widest block">Informações de Diagnóstico Abrangentes</span>
            <div className="bg-[#FDFBF7] p-4 rounded-xl border border-[#E6E0D4] text-sm text-[#5A5854] leading-relaxed font-sans whitespace-pre-wrap">
              {chamado.descricao}
            </div>
          </div>
        </div>

        {/* Resolution section or closing form */}
        {!isAberto ? (
          /* DISPLAY ACTION REPORT IF CLOSED */
          <div className="border-t border-[#E6E0D4] pt-5 space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[#829C87]" />
              <h4 className="font-serif font-bold text-sm text-[#3D3B38]">Relatório Técnico de Encerramento</h4>
            </div>

            <div className="bg-[#829C87]/10 border border-[#829C87]/15 rounded-xl p-4 space-y-3">
              <p className="text-sm text-[#3D3B38] leading-relaxed font-sans whitespace-pre-wrap italic">
                "{chamado.solucao}"
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#829C87]/15 pt-2.5 text-[11px] text-[#718775] font-semibold">
                <span className="flex items-center gap-1">
                  <Wrench className="h-3.5 w-3.5" />
                  Atendido pelo Mecânico: <strong>{chamado.mecanico}</strong>
                </span>
                
                {chamado.closed_at && (
                  <span>Resolvido às {formattedDate(chamado.closed_at)}</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ACTION FORM IF OPEN */
          <div className="border-t border-[#E6E0D4] pt-5 space-y-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-[#5A6B7D]" />
              <h4 className="font-serif font-bold text-sm text-[#3D3B38]">Encerrar com Relatório</h4>
            </div>

            {isMecanico ? (
              // MECHANIC FORM
              <form onSubmit={handleResolve} className="space-y-3">
                {error && (
                  <div className="p-3 bg-[#C97C5D]/10 border border-[#C97C5D]/15 rounded-lg text-[#C97C5D] text-xs font-semibold">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-[#8C8A84] uppercase tracking-wider mb-1">
                    Descrição do Trabalho de Manutenção Realizado *
                  </label>
                  <textarea
                    required
                    rows={4}
                    disabled={isSubmitting}
                    placeholder="Descreva minuciosamente quais peças foram substituídas, ajustes mecânicos efetuados, testes realizados e o status final do equipamento para finalizar."
                    value={solucao}
                    onChange={(e) => setSolucao(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E6E0D4] rounded-lg text-sm bg-[#FDFBF7] text-[#3D3B38] placeholder-[#A8A49D] focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent font-sans resize-none transition-all"
                    id="ticket-closure-solution-input"
                  />
                </div>

                <div className="flex justify-between items-center pt-1">
                  <span className="text-[10px] text-[#8C8A84] font-bold uppercase">
                    Mecânico ativo: <strong className="text-[#3D3B38]">{username}</strong>
                  </span>
                  
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="py-2.5 px-5 bg-[#829C87] border border-[#718775] text-white hover:bg-[#718775] text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                    id="close-ticket-submit-btn"
                  >
                    {isSubmitting ? (
                      <span className="h-4.5 w-4.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        Encerrar Chamado
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              // OPERATOR INFO MESSAGE
              <div className="bg-[#F2EDE4] border border-[#E6E0D4] rounded-xl p-4 flex gap-3 text-[#3D3B38]">
                <MessageSquare className="h-5 w-5 text-[#8C8A84] shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed font-sans">
                  Este chamado está atualmente <strong>em aberto</strong>. Apenas usuários logados como <span className="font-bold text-[#C97C5D]">Mecânico</span> possuem prerrogativa para preencher o relatório técnico e oficializar o encerramento do chamado de manutenção.
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { Chamado } from '../types';
import { Clock, CheckCircle2, AlertTriangle, AlertCircle, Wrench, Siren, Calendar, Trash2 } from 'lucide-react';

interface ChamadoItemProps {
  key?: React.Key;
  chamado: Chamado;
  isSelected: boolean;
  onSelect: () => void;
  onDelete?: (id: string | number) => void;
  userRole?: string;
}

export default function ChamadoItem({ chamado, isSelected, onSelect, onDelete, userRole }: ChamadoItemProps) {
  const isAberto = chamado.status === 'aberto';
  
  // Highlighting colors for priority levels
  const priorityStyles = {
    alta: {
      bg: 'bg-[#C97C5D]/10 text-[#C97C5D] border-[#C97C5D]/15',
      dot: 'bg-[#C97C5D]',
      text: 'Alta'
    },
    media: {
      bg: 'bg-[#5A6B7D]/10 text-[#5A6B7D] border-[#5A6B7D]/15',
      dot: 'bg-[#5A6B7D]',
      text: 'Média'
    },
    baixa: {
      bg: 'bg-[#829C87]/10 text-[#829C87] border-[#829C87]/15',
      dot: 'bg-[#829C87]',
      text: 'Baixa'
    }
  }[chamado.prioridade];

  const formattedDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoStr;
    }
  };

  const handleContainerClick = (e: React.MouseEvent) => {
    // If user clicked the delete button specifically, don't trigger select
    if ((e.target as HTMLElement).closest('.delete-btn')) {
      return;
    }
    onSelect();
  };

  return (
    <div
      onClick={handleContainerClick}
      className={`border rounded-2xl bg-white p-5 cursor-pointer transition-all duration-200 shadow-xs hover:shadow-md hover:border-[#829C87] relative flex flex-col gap-3 ${
        isSelected ? 'ring-2 ring-[#829C87] border-transparent' : 'border-[#E6E0D4]'
      }`}
      id={`chamado-card-${chamado.id}`}
    >
      {/* Top labels */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EDE4] pb-2.5">
        <div className="flex items-center gap-2">
          {/* Status Badge */}
          {isAberto ? (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-[#C97C5D]/10 text-[#C97C5D] border border-[#C97C5D]/15">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C97C5D] animate-pulse" />
              Aberto
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-[#829C87]/10 text-[#829C87] border border-[#829C87]/15">
              <span className="h-1.5 w-1.5 rounded-full bg-[#829C87]" />
              Encerrado
            </span>
          )}

          {/* Priority Badge */}
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${priorityStyles.bg}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${priorityStyles.dot}`} />
            {priorityStyles.text}
          </span>
        </div>

        {/* ID / Creation Timestamp */}
        <span className="text-[11px] font-mono text-[#8C8A84] flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          #{typeof chamado.id === 'number' && chamado.id > 10000000 
            ? String(chamado.id).slice(-4) 
            : chamado.id} • {formattedDate(chamado.created_at)}
        </span>
      </div>

      {/* Title & Equipment */}
      <div className="space-y-1">
        <h4 className="font-serif font-bold text-[#3D3B38] text-base leading-tight">
          {chamado.titulo}
        </h4>
        <div className="text-xs text-[#8C8A84] font-medium">
          Equipamento: <span className="bg-[#F2EDE4] hover:bg-[#EBE5D9] px-1.5 py-0.5 rounded text-[#3D3B38] font-mono text-[11px] transition-colors">{chamado.equipamento}</span>
        </div>
      </div>

      {/* Description preview */}
      <p className={`text-xs text-[#5A5854] leading-relaxed font-sans ${isSelected ? '' : 'line-clamp-2'}`}>
        {chamado.descricao}
      </p>

      {/* Meta solution if closed */}
      {!isAberto && chamado.solucao && (
        <div className="bg-[#829C87]/10 border border-[#829C87]/15 rounded-xl p-3 space-y-1.5 mt-1">
          <div className="flex items-center gap-1 text-[11px] font-bold text-[#718775]">
            <Wrench className="h-3.5 w-3.5 shrink-0" />
            <span>Manutenção Concluída por {chamado.mecanico}</span>
          </div>
          <p className="text-[11.5px] text-[#5A5854] line-clamp-2 leading-relaxed italic">
            "{chamado.solucao}"
          </p>
        </div>
      )}

      {/* Footer layout */}
      <div className="flex items-center justify-between mt-1 pt-2 border-t border-[#F2EDE4]">
        <div className="flex items-center gap-1.5 text-[11px] text-[#8C8A84] text-left">
          <Siren className="h-3.5 w-3.5 text-[#A8A49D]" />
          <span>Registrado por: <strong>{chamado.operador}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm('Deseja realmente excluir este chamado permanente?')) {
                  onDelete(chamado.id);
                }
              }}
              className="delete-btn p-1.5 hover:bg-[#C97C5D]/10 rounded-lg text-[#A8A49D] hover:text-[#C97C5D] transition-colors cursor-pointer"
              title="Excluir chamado"
              id={`delete-ticket-${chamado.id}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          <span className="text-xs font-bold text-[#3D3B38] hover:text-[#5A6B7D] hover:underline">
            {isSelected ? 'Ocultar detalhes ↑' : 'Ver mais detalhes →'}
          </span>
        </div>
      </div>
    </div>
  );
}

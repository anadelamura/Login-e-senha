import React, { useState } from 'react';
import { Chamado } from '../types';
import { PlusCircle, Siren, MessageSquare, Tag, Hammer, HelpCircle } from 'lucide-react';

interface ChamadoFormProps {
  operador: string;
  onChamadoPost: (chamado: Omit<Chamado, 'id' | 'created_at' | 'status'>) => Promise<void>;
}

export default function ChamadoForm({ operador, onChamadoPost }: ChamadoFormProps) {
  const [titulo, setTitulo] = useState('');
  const [equipamento, setEquipamento] = useState('');
  const [prioridade, setPrioridade] = useState<'baixa' | 'media' | 'alta'>('media');
  const [descricao, setDescricao] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Quick suggestions for equipment and typical industrial problems
  const suggestions = [
    { label: "Vazamento hidráulico", equip: "Prensa Modeladora P1", desc: "Foram identificadas goteiras persistentes de fluido sob a viga dianteira. Reservatório baixando." },
    { label: "Ruído elétrico", equip: "Torno CNC Haas ST-10", desc: "Zumbido estridente vindo do painel traseiro do fuso de acionamento ao passar de 1500 RPM." },
    { label: "Aquecimento rolamento", equip: "Compressor de Ar Central C2", desc: "Medidor termográfico registrou temperatura acima de 95°C no carcaça traseira do rolamento axial." }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !equipamento.trim() || !descricao.trim()) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    setSuccess(false);

    try {
      await onChamadoPost({
        titulo: titulo.trim(),
        equipamento: equipamento.trim(),
        prioridade,
        descricao: descricao.trim(),
        operador,
      });
      
      // Reset form
      setTitulo('');
      setEquipamento('');
      setPrioridade('media');
      setDescricao('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch (e: any) {
      setError(e.message || 'Falha ao registrar chamado no Supabase. Confira sua rede ou configurações de banco.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const applySuggestion = (s: typeof suggestions[0]) => {
    setTitulo(s.label);
    setEquipamento(s.equip);
    setDescricao(s.desc);
    setPrioridade('media');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E6E0D4] shadow-sm overflow-hidden" id="chamado-form-container">
      {/* Form Header */}
      <div className="bg-[#829C87] px-6 py-4 text-white flex items-center gap-2.5">
        <PlusCircle className="h-5 w-5" />
        <h3 className="font-serif font-bold text-base">Abrir Novo Chamado de Serviço</h3>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="p-3 bg-[#C97C5D]/10 border border-[#C97C5D]/15 rounded-xl text-[#C97C5D] text-xs font-semibold" id="form-error-alert">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-[#829C87]/15 border border-[#829C87]/20 rounded-xl text-[#718775] text-xs font-semibold" id="form-success-alert">
            Chamado registrado com sucesso no banco de dados! Um mecânico será notificado.
          </div>
        )}

        {/* Informações Básicas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-1">
              Título curto do problema *
            </label>
            <input
              type="text"
              required
              disabled={isSubmitting}
              placeholder="Ex: Aquecimento excessivo, ruído..."
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full px-3 py-2 border border-[#E6E0D4] rounded-lg text-sm bg-[#FDFBF7] text-[#3D3B38] placeholder-[#A8A49D] focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent transition-all"
              id="ticket-title-input"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-1">
              Equipamento afetado *
            </label>
            <input
              type="text"
              required
              disabled={isSubmitting}
              placeholder="Ex: CNC Haas-01, Prensa hidráulica..."
              value={equipamento}
              onChange={(e) => setEquipamento(e.target.value)}
              className="w-full px-3 py-2 border border-[#E6E0D4] rounded-lg text-sm bg-[#FDFBF7] text-[#3D3B38] placeholder-[#A8A49D] focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent transition-all"
              id="ticket-equipment-input"
            />
          </div>
        </div>

        {/* Prioridade */}
        <div>
          <label className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-2">
            Nível de Urgência / Prioridade
          </label>
          <div className="grid grid-cols-3 gap-2" id="priority-selector">
            {(['baixa', 'media', 'alta'] as const).map((p) => {
              const isActive = prioridade === p;
              const colorClasses = 
                p === 'alta' 
                  ? 'border-[#C97C5D]/30 hover:bg-[#C97C5D]/5 text-[#C97C5D]' 
                  : p === 'media'
                  ? 'border-[#5A6B7D]/30 hover:bg-[#5A6B7D]/5 text-[#5A6B7D]'
                  : 'border-[#829C87]/30 hover:bg-[#829C87]/5 text-[#829C87]';
              
              const activeColor = 
                p === 'alta' 
                  ? 'bg-[#C97C5D] border-[#C97C5D] text-white hover:bg-[#b0674c]' 
                  : p === 'media'
                  ? 'bg-[#5A6B7D] border-[#5A6B7D] text-white hover:bg-[#485664]'
                  : 'bg-[#829C87] border-[#829C87] text-white hover:bg-[#718775]';

              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPrioridade(p)}
                  className={`py-2 px-3 border text-xs font-bold rounded-lg transition-all text-center capitalize ${
                    isActive ? activeColor : `bg-white ${colorClasses}`
                  }`}
                  id={`priority-${p}-btn`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* Descrição */}
        <div>
          <label className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-1">
            Informações Descritivas Complementares *
          </label>
          <textarea
            required
            rows={3}
            disabled={isSubmitting}
            placeholder="Descreva aqui o estado do maquinário, as falhas observadas e outras anotações relevantes para orientar a manutenção técnica do mecânico."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="w-full px-3 py-2 border border-[#E6E0D4] rounded-lg text-sm bg-[#FDFBF7] text-[#3D3B38] placeholder-[#A8A49D] focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent font-sans resize-none transition-all"
            id="ticket-description-input"
          />
        </div>

        {/* Submit */}
        <div className="flex gap-3 justify-between items-center pt-2">
          <span className="text-[11px] text-[#8C8A84] flex items-center gap-1">
            <Tag className="h-3 w-3" />
            Autor corporativo registrado: <strong>{operador}</strong>
          </span>
          <button
            type="submit"
            disabled={isSubmitting}
            className="py-2 px-5 bg-[#829C87] text-white hover:bg-[#718775] text-sm font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-all disabled:bg-[#8C8A84]"
            id="ticket-submit-btn"
          >
            {isSubmitting ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <PlusCircle className="h-4 w-4" />
                Criar Chamado
              </>
            )}
          </button>
        </div>

        {/* Quick templates */}
        <div className="border-t border-[#E6E0D4] pt-3 mt-1">
          <span className="text-[10px] font-bold text-[#A8A49D] uppercase tracking-wider block mb-1.5">
            Modelos Rápidos de Chamados
          </span>
          <div className="flex flex-wrap gap-1.5" id="template-suggestions">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applySuggestion(s)}
                className="text-[10px] bg-[#F2EDE4] hover:bg-[#EBE5D9] text-[#3D3B38] px-2 py-1 rounded-md font-medium transition-colors cursor-pointer"
                id={`template-sugar-${idx}`}
              >
                + {s.label}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}

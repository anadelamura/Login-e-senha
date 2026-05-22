import { Chamado } from '../types';
import { BarChart3, Clock, CheckCircle2, AlertTriangle, ListFilter } from 'lucide-react';

interface DashboardStatsProps {
  chamados: Chamado[];
}

export default function DashboardStats({ chamados }: DashboardStatsProps) {
  const total = chamados.length;
  const abertos = chamados.filter(c => c.status === 'aberto').length;
  const encerrados = chamados.filter(c => c.status === 'encerrado').length;
  const prioritarios = chamados.filter(c => c.status === 'aberto' && c.prioridade === 'alta').length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="dashboard-statistics">
      {/* Total Card */}
      <div className="bg-white p-4 rounded-2xl border border-[#E6E0D4] shadow-sm flex items-center justify-between" id="stat-total">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#8C8A84] uppercase tracking-wider block">Total Geral</span>
          <span className="text-2xl font-bold tracking-tight text-[#3D3B38]">{total}</span>
        </div>
        <div className="p-2.5 bg-[#F2EDE4] text-[#5A6B7D] rounded-xl">
          <BarChart3 className="h-5 w-5" />
        </div>
      </div>

      {/* Abertos Card */}
      <div className="bg-white p-4 rounded-2xl border border-[#E6E0D4] shadow-sm flex items-center justify-between" id="stat-open">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#8C8A84] uppercase tracking-wider block">Em Aberto</span>
          <span className="text-2xl font-bold tracking-tight text-[#C97C5D]">{abertos}</span>
        </div>
        <div className="p-2.5 bg-[#C97C5D]/10 text-[#C97C5D] rounded-xl">
          <Clock className="h-5 w-5 animate-pulse" />
        </div>
      </div>

      {/* Encerrados Card */}
      <div className="bg-white p-4 rounded-2xl border border-[#E6E0D4] shadow-sm flex items-center justify-between" id="stat-closed">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#8C8A84] uppercase tracking-wider block">Encerrados</span>
          <span className="text-2xl font-bold tracking-tight text-[#829C87]">{encerrados}</span>
        </div>
        <div className="p-2.5 bg-[#829C87]/10 text-[#829C87] rounded-xl">
          <CheckCircle2 className="h-5 w-5" />
        </div>
      </div>

      {/* Críticos/Alta Card */}
      <div className="bg-white p-4 rounded-2xl border border-[#E6E0D4] shadow-sm flex items-center justify-between" id="stat-critical">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#8C8A84] uppercase tracking-wider block">Críticos Ativos</span>
          <span className="text-2xl font-bold tracking-tight text-[#5A6B7D]">{prioritarios}</span>
        </div>
        <div className="p-2.5 bg-[#5A6B7D]/10 text-[#5A6B7D] rounded-xl">
          <AlertTriangle className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

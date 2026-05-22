import React, { useState, useEffect } from 'react';
import { User, Chamado } from './types';
import { db, supabaseConfig } from './supabase';
import LoginCard from './components/LoginCard';
import SupabaseConfigPanel from './components/SupabaseConfigPanel';
import DashboardStats from './components/DashboardStats';
import ChamadoForm from './components/ChamadoForm';
import ChamadoItem from './components/ChamadoItem';
import ChamadoDetails from './components/ChamadoDetails';
import { 
  Wrench, 
  Siren, 
  LogOut, 
  Database, 
  Settings, 
  Search, 
  Filter, 
  AlertTriangle, 
  RefreshCw, 
  Plus, 
  BookOpen, 
  Wrench as MechanicIcon,
  HelpCircle
} from 'lucide-react';

const STORAGE_KEY_USER = 'chamados_active_user';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [selectedId, setSelectedId] = useState<string | number | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [isSimulatedMode, setIsSimulatedMode] = useState(db.getIsSimulated());
  
  // Filters & State
  const [statusFilter, setStatusFilter] = useState<'todos' | 'aberto' | 'encerrado'>('todos');
  const [priorityFilter, setPriorityFilter] = useState<'todos' | 'alta' | 'media' | 'baixa'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Tab state for Operator view (Form vs List on mobile/tablet)
  const [operatorTab, setOperatorTab] = useState<'lista' | 'abrir'>('lista');

  // Trigger loading tickets when user is logged in
  useEffect(() => {
    if (currentUser) {
      fetchTickets();
    }
  }, [currentUser]);

  const fetchTickets = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await db.getChamados();
      setChamados(data);
    } catch (e: any) {
      console.error('Fetch tickets error:', e);
      setFetchError(
        isSimulatedMode 
          ? 'Houve um erro consultando banco local.' 
          : 'Falha na conexão com Supabase. Verifique a URL/Key no painel Configurar ou utilize o Modo Simulado.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchTickets();
    setIsRefreshing(false);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedId(null);
    localStorage.removeItem(STORAGE_KEY_USER);
  };

  const handleCreateChamado = async (chamadoInput: Omit<Chamado, 'id' | 'created_at' | 'status'>) => {
    try {
      const novo = await db.criarChamado(chamadoInput);
      setChamados((prev) => [novo, ...prev]);
      setSelectedId(novo.id);
      setOperatorTab('lista'); // switch back to list
      await fetchTickets(); // Refetch to guarantee sync
    } catch (e: any) {
      console.error('Error creating ticket:', e);
      throw new Error(e.message || 'Falha ao registrar chamado.');
    }
  };

  const handleCloseChamado = async (id: string | number, mecanico: string, solucao: string) => {
    try {
      const atualizado = await db.encerrarChamado(id, mecanico, solucao);
      setChamados((prev) => prev.map((c) => (c.id === id ? atualizado : c)));
      
      // Update selected ticket state with updated info
      await fetchTickets();
    } catch (e: any) {
      console.error('Error closing ticket:', e);
      throw new Error(e.message || 'Falha ao encerrar chamado.');
    }
  };

  const handleDeleteChamado = async (id: string | number) => {
    try {
      await db.excluirChamado(id);
      setChamados((prev) => prev.filter((c) => c.id !== id));
      if (selectedId === id) {
        setSelectedId(null);
      }
    } catch (e: any) {
      alert('Erro ao excluir chamado no Supabase: ' + (e.message || e));
    }
  };

  const handleConfigChanged = () => {
    setIsSimulatedMode(db.getIsSimulated());
    fetchTickets();
  };

  // Filter & Search computation
  const filteredChamados = chamados.filter((c) => {
    const matchesStatus = statusFilter === 'todos' || c.status === statusFilter;
    const matchesPriority = priorityFilter === 'todos' || c.prioridade === priorityFilter;
    
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = 
      !query || 
      c.titulo.toLowerCase().includes(query) ||
      c.equipamento.toLowerCase().includes(query) ||
      c.descricao.toLowerCase().includes(query) ||
      c.operador.toLowerCase().includes(query) ||
      (c.solucao && c.solucao.toLowerCase().includes(query));

    return matchesStatus && matchesPriority && matchesSearch;
  });

  const selectedChamado = chamados.find((c) => c.id === selectedId);
  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] font-sans" id="app-root-container">
      {/* Top Application Header */}
      <header className="bg-[#F2EDE4] text-[#3D3B38] border-b border-[#E6E0D4] sticky top-0 z-40 px-4 md:px-8 py-4 sm:py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Brand/Title */}
          <div className="flex items-center gap-3">
            <div className="bg-[#829C87] p-2 rounded-xl text-white shadow-sm">
              <MechanicIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-serif font-bold tracking-tight text-[#3D3B38]">CMMS Chamados</h1>
              <p className="text-[10px] text-[#8C8A84] font-bold">Controle de Manutenção Corretiva Industrial</p>
            </div>
          </div>

          {/* Database connections & settings & Active User & Logout */}
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 w-full sm:w-auto">
            {currentUser && (
              <>
                {/* Active user banner */}
                <span className="inline-flex items-center gap-1.5 bg-white border border-[#E6E0D4] rounded-xl px-3 py-1.5 text-xs text-[#5A5854]">
                  {currentUser.role === 'operador' ? (
                    <Siren className="h-3.5 w-3.5 text-[#C97C5D]" />
                  ) : (
                    <Wrench className="h-3.5 w-3.5 text-[#829C87]" />
                  )}
                  <span>
                    Logado: <strong className="text-[#3D3B38] capitalize">{currentUser.username}</strong> ({currentUser.role})
                  </span>
                </span>

                {/* DB status pill */}
                <button
                  type="button"
                  onClick={() => setShowConfig(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSimulatedMode 
                      ? 'bg-[#C97C5D]/10 border-[#C97C5D]/15 text-[#C97C5D] hover:bg-[#C97C5D]/15' 
                      : 'bg-[#829C87]/15 border-[#829C87]/20 text-[#829C87] hover:bg-[#829C87]/20'
                  }`}
                  id="db-status-badge"
                  title="Configurar Conexão do Banco de Dados"
                >
                  <Database className="h-3.5 w-3.5" />
                  <span>{isSimulatedMode ? 'Banco Simulado' : 'Live Supabase'}</span>
                </button>

                {/* Options button */}
                <button
                  type="button"
                  onClick={() => setShowConfig(!showConfig)}
                  className="p-1.5 hover:bg-[#EBE5D9] text-[#5A5854] hover:text-[#3D3B38] rounded-lg border border-[#E6E0D4] transition-all cursor-pointer"
                  id="settings-trigger-btn"
                  title="Configurações Supabase e SQL"
                >
                  <Settings className="h-4.5 w-4.5" />
                </button>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="p-1.5 bg-[#C97C5D]/10 border border-[#C97C5D]/15 hover:bg-[#C97C5D]/20 text-[#C97C5D] rounded-lg transition-all flex items-center gap-1 text-xs px-2.5 font-bold cursor-pointer"
                  id="logout-btn"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sair</span>
                </button>
              </>
            )}

            {!currentUser && (
              <button
                type="button"
                onClick={() => setShowConfig(!showConfig)}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-[#E6E0D4] hover:bg-[#F2EDE4] hover:border-[#E6E0D4] rounded-xl text-xs text-[#3D3B38] font-bold transition-all cursor-pointer"
                id="logged-out-settings"
              >
                <Database className="h-3.5 w-3.5 text-[#829C87]" />
                <span>Configurar Supabase</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Dynamic Modals / Full Screen Settings Overlays */}
        {showConfig && (
          <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="w-full max-w-2xl">
              <SupabaseConfigPanel 
                onClosed={() => setShowConfig(false)} 
                onConfigChanged={handleConfigChanged} 
              />
            </div>
          </div>
        )}

        {/* NOT LOGGED IN LAYOUT */}
        {!currentUser ? (
          <div className="min-h-[70vh] flex flex-col items-center justify-center py-10" id="auth-view">
            <div className="w-full max-w-md space-y-4">
              <LoginCard onLoginSuccess={handleLogin} />
              
              <div className="bg-[#F2EDE4] border border-[#E6E0D4] p-4 rounded-xl text-[#8C8A84] text-xs text-center font-medium">
                <span>Configure seu banco <strong>Supabase</strong> clicando no botão no canto superior ou use logins rápidos para teste offline imediato.</span>
              </div>
            </div>
          </div>
        ) : (
          /* LOGGED IN WORKSPACE */
          <div className="space-y-6 animate-fade-in" id="workspace-view">
            {/* Database status banner if simulated */}
            {isSimulatedMode && (
              <div className="bg-[#F2EDE4] border border-[#E6E0D4] rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-[#3D3B38] shadow-xs" id="offline-simulated-notification">
                <div className="flex gap-3 items-start">
                  <div className="p-2 bg-[#829C87]/10 text-[#829C87] rounded-xl mt-0.5 animate-pulse">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-sm leading-tight text-[#3D3B38]">Painel de Simulador Local Ativo</h4>
                    <p className="text-xs text-[#5A5854] mt-0.5">
                      Você está rodando temporariamente no modo armazenamento local (localStorage). Para conectar um banco de dados real atualizável, configure as credenciais Supabase.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowConfig(true)}
                  className="px-4 py-2 bg-[#829C87] border border-[#718775] hover:bg-[#718775] text-white rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1 cursor-pointer"
                  id="connect-supabase-notice-action"
                >
                  <Database className="h-3.5 w-3.5" />
                  Conectar Supabase
                </button>
              </div>
            )}

            {/* Dashboard counters */}
            <DashboardStats chamados={chamados} />

            {/* FILTERS TOOLBAR */}
            <div className="bg-white p-4 rounded-2xl border border-[#E6E0D4] shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4" id="filters-toolbar">
              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                {/* Search Bar */}
                <div className="relative flex-1 sm:max-w-xs min-w-[200px]">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8C8A84]" />
                  <input
                    type="text"
                    placeholder="Buscar título, equipamento..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-[#E6E0D4] rounded-xl text-xs bg-[#FDFBF7] text-[#3D3B38] placeholder-[#A8A49D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent transition-all"
                    id="search-input"
                  />
                </div>

                {/* Status selector */}
                <div className="flex items-center gap-1 bg-[#FDFBF7] border border-[#E6E0D4] rounded-xl p-0.5">
                  {(['todos', 'aberto', 'encerrado'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`text-[10px] font-bold uppercase py-1.5 px-3 rounded-lg capitalize transition-all cursor-pointer ${
                        statusFilter === st 
                          ? 'bg-[#829C87] text-white shadow-xs' 
                          : 'text-[#8C8A84] hover:text-[#3D3B38]'
                      }`}
                      id={`filter-status-${st}`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                {/* Priority filter */}
                <div className="flex items-center gap-1 bg-[#FDFBF7] border border-[#E6E0D4] rounded-xl p-0.5">
                  {(['todos', 'alta', 'media', 'baixa'] as const).map((pr) => (
                    <button
                      key={pr}
                      onClick={() => setPriorityFilter(pr)}
                      className={`text-[10px] font-bold uppercase py-1.5 px-3 rounded-lg capitalize transition-all cursor-pointer ${
                        priorityFilter === pr 
                          ? 'bg-[#829C87] text-white shadow-xs' 
                          : 'text-[#8C8A84] hover:text-[#3D3B38]'
                      }`}
                      id={`filter-priority-${pr}`}
                    >
                      {pr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action utilities */}
              <div className="flex items-center gap-2 self-stretch lg:self-auto justify-end">
                <button
                  onClick={handleRefresh}
                  disabled={isLoading || isRefreshing}
                  className="p-2 border border-[#E6E0D4] rounded-xl text-[#5A5854] hover:text-[#3D3B38] hover:bg-[#F2EDE4] transition-all flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
                  id="refresh-tickets-btn"
                  title="Sincronizar dados"
                >
                  <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>Sincronizar</span>
                </button>

                {currentUser.role === 'operador' && (
                  <div className="flex sm:hidden bg-[#FDFBF7] border border-[#E6E0D4] rounded-xl p-0.5">
                    <button
                      onClick={() => setOperatorTab('lista')}
                      className={`text-xs font-bold px-2 py-1 rounded-lg cursor-pointer ${
                        operatorTab === 'lista' ? 'bg-[#829C87] text-white' : 'text-[#8C8A84]'
                      }`}
                    >
                      Ver Lista
                    </button>
                    <button
                      onClick={() => setOperatorTab('abrir')}
                      className={`text-xs font-bold px-2 py-1 rounded-lg cursor-pointer ${
                        operatorTab === 'abrir' ? 'bg-[#829C87] text-white' : 'text-[#8C8A84]'
                      }`}
                    >
                      Novo Chamado
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* ERROR DISPLAY */}
            {fetchError && (
              <div className="bg-[#C97C5D]/10 border border-[#C97C5D]/15 p-4 rounded-2xl text-[#C97C5D] text-xs flex gap-3 items-start" id="tickets-fetch-error-banner">
                <AlertTriangle className="h-5 w-5 text-[#C97C5D] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Erro de banco detectado:</p>
                  <p className="leading-relaxed font-sans">{fetchError}</p>
                  <button 
                    onClick={() => {
                      db.criarChamado({
                        titulo: "Válvula solenoide travada",
                        descricao: "Testando modo local",
                        operador: "teste",
                        prioridade: "baixa",
                        equipamento: "Teste"
                      }).then(() => {
                        window.location.reload();
                      });
                    }}
                    className="text-xs font-bold text-[#C97C5D] hover:underline pt-2 block cursor-pointer"
                  >
                    Ativar Modo Local Simulado para contornar temporariamente →
                  </button>
                </div>
              </div>
            )}

            {/* MAIN CONTENT SPLIT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="main-content-layout">
              {/* OPERATOR PANEL SIDEBAR (OR LIST) */}
              <div className={`space-y-6 lg:col-span-4 ${
                currentUser.role === 'operador' ? (operatorTab === 'abrir' ? 'block' : 'hidden md:block') : 'hidden'
              }`} id="operator-form-sidebar">
                <ChamadoForm 
                  operador={currentUser.username} 
                  onChamadoPost={handleCreateChamado} 
                />
              </div>

              {/* TICKETS LIST CONTAINER */}
              <div className={`${
                currentUser.role === 'operador' 
                  ? (operatorTab === 'lista' ? 'col-span-12 md:col-span-8 lg:col-span-5' : 'hidden md:block md:col-span-8 lg:col-span-5') 
                  : 'col-span-12 lg:col-span-7'
              } space-y-4`} id="tickets-list-section">
                
                {/* Section title & helper */}
                <div className="flex items-center justify-between pb-1">
                  <h3 className="font-serif font-bold text-[#3D3B38] text-sm flex items-center gap-1.5 uppercase tracking-wider">
                    <BookOpen className="h-4 w-4 text-[#829C87]" />
                    Chamados Filtrados ({filteredChamados.length})
                  </h3>
                  <span className="text-[10px] bg-[#F2EDE4] text-[#5A5854] px-2 py-0.5 rounded-full font-bold">
                    Visualização: {currentUser.role}
                  </span>
                </div>

                {isLoading && chamados.length === 0 ? (
                  // LOADING PLACEHOLDERS
                  <div className="space-y-3" id="loading-placeholders">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="border border-[#E6E0D4] p-5 rounded-2xl bg-white space-y-3 animate-pulse">
                        <div className="flex justify-between items-center pb-2.5">
                          <div className="h-4 bg-slate-200 rounded w-1/4" />
                          <div className="h-4 bg-slate-200 rounded w-1/5" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="h-5 bg-slate-200 rounded w-2/3" />
                          <div className="h-4 bg-slate-200 rounded w-1/3" />
                        </div>
                        <div className="h-10 bg-slate-100 rounded w-full" />
                      </div>
                    ))}
                  </div>
                ) : filteredChamados.length === 0 ? (
                  // EMPTY STATE
                  <div className="bg-white border border-[#E6E0D4] p-10 rounded-2xl text-center space-y-3 shadow-xs" id="empty-state">
                    <div className="p-3 bg-[#FDFBF7] inline-block rounded-2xl text-[#8C8A84] border border-[#E6E0D4]">
                      <HelpCircle className="h-8 w-8" />
                    </div>
                    <h4 className="font-serif font-bold text-[#3D3B38] text-sm">Nenhum chamado encontrado</h4>
                    <p className="text-xs text-[#8C8A84] max-w-xs mx-auto leading-relaxed font-sans">
                      Não encontramos nenhum chamado correspondente aos filtros de pesquisa ativos. Redefina os filtros ou inicie um chamado novo.
                    </p>
                  </div>
                ) : (
                  // LIST OF TICKETS
                  <div className="space-y-3 overflow-y-auto max-h-[75vh] pr-1" id="tickets-cards-list">
                    {filteredChamados.map((item) => (
                      <ChamadoItem
                        key={item.id}
                        chamado={item}
                        isSelected={selectedId === item.id}
                        onSelect={() => setSelectedId(selectedId === item.id ? null : item.id)}
                        onDelete={currentUser.username === item.operador ? handleDeleteChamado : undefined}
                        userRole={currentUser.role}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* SELECTED DETAILS DRAWER */}
              <div className={`${
                currentUser.role === 'operador' 
                  ? 'col-span-12 lg:col-span-3' 
                  : 'col-span-12 lg:col-span-5'
              }`} id="details-view-section">
                {selectedChamado ? (
                  <ChamadoDetails
                    chamado={selectedChamado}
                    userRole={currentUser.role as 'operador' | 'mecanico'}
                    username={currentUser.username}
                    onCloseChamado={handleCloseChamado}
                    onBackToList={() => setSelectedId(null)}
                  />
                ) : (
                  <div className="hidden lg:flex bg-[#FDFBF7] border border-[#E6E0D4] border-dashed rounded-2xl p-10 h-64 flex-col items-center justify-center text-center space-y-2.5 text-[#8C8A84]" id="details-blank-placeholder">
                    <BookOpen className="h-6 w-6 text-[#A8A49D]" />
                    <div>
                      <h4 className="font-serif font-bold text-xs text-[#5A5854] uppercase tracking-wide">Ficha Técnica Vazia</h4>
                      <p className="text-[11px] text-[#8C8A84] max-w-xs mt-1 leading-relaxed">
                        Selecione qualquer cartão de chamado ao lado para inspecionar, revisar ou emitir relatórios de manutenção.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer Branding info */}
      <footer className="bg-white border-t border-[#E6E0D4] py-6 px-4" id="app-footer">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-[#8C8A84]">
          <span>
            Sistema de Gerenciamento de Manutenção de Ativos (CMMS) • Desenvolvido em React, Tailwind e Supabase.
          </span>
          <div className="flex gap-4">
            <span className="font-mono text-[#5A5854] font-semibold">Operador: operador / operador123</span>
            <span className="font-mono text-[#5A5854] font-semibold">Mecânico: mecanico / mecanico123</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

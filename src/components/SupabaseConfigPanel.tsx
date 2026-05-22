import React, { useState } from 'react';
import { supabaseConfig, saveSupabaseConfig, SQL_SCHEMA_INSTRUCTION, SQL_INSERTS_INSTRUCTION } from '../supabase';
import { Settings, Database, Check, Copy, AlertCircle, Terminal, X, Minimize2, Eye, EyeOff } from 'lucide-react';

interface SupabaseConfigPanelProps {
  onClosed: () => void;
  onConfigChanged: () => void;
}

export default function SupabaseConfigPanel({ onClosed, onConfigChanged }: SupabaseConfigPanelProps) {
  const [url, setUrl] = useState(supabaseConfig.url);
  const [anonKey, setAnonKey] = useState(supabaseConfig.anonKey);
  const [showKey, setShowKey] = useState(false);
  const [useSimulated, setUseSimulated] = useState(supabaseConfig.useSimulated);
  
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [copiedInserts, setCopiedInserts] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig(url.trim(), anonKey.trim(), useSimulated);
    setSaveSuccess(true);
    onConfigChanged();
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  const copyToClipboard = (text: string, setCopied: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E6E0D4] shadow-sm overflow-hidden max-w-2xl w-full mx-auto" id="supabase-config-panel">
      {/* Panel Header */}
      <div className="bg-[#F2EDE4] px-6 py-4 text-[#3D3B38] flex justify-between items-center border-b border-[#E6E0D4]">
        <div className="flex items-center gap-3">
          <Database className="h-5 w-5 text-[#829C87]" />
          <div>
            <h3 className="font-serif font-bold text-lg leading-none">Conectar Banco Supabase</h3>
            <p className="text-xs text-[#8C8A84] mt-1">Configure as credenciais e execute o SQL schema</p>
          </div>
        </div>
        <button 
          onClick={onClosed}
          className="p-1.5 hover:bg-[#EBE5D9] rounded-lg text-[#8C8A84] hover:text-[#3D3B38] transition-colors cursor-pointer"
          title="Fechar Painel"
          id="close-config-btn"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
        {/* Toggle Simulated Mode Notification */}
        <div className="bg-[#F2EDE4] border border-[#E6E0D4] rounded-xl p-4 flex gap-3 text-[#3D3B38]">
          <AlertCircle className="h-5 w-5 text-[#5A6B7D] shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed font-sans">
            <span className="font-bold">Modo Simulado Ativo:</span> O sistema armazena os dados no banco local de simulação por padrão para testes rápidos sem infraestrutura comercial. Insira as credenciais do seu projeto Supabase abaixo para tornar os dados 100% persistentes e integrados em tempo real.
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-[#FDFBF7] rounded-xl border border-[#E6E0D4]">
            <div className="flex flex-col">
              <span className="text-sm font-bold text-[#3D3B38]">Usar Modo Offline Simulado</span>
              <span className="text-xs text-[#8C8A84]">Usa o localStorage como banco temporário</span>
            </div>
            <button
              type="button"
              onClick={() => setUseSimulated(!useSimulated)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                useSimulated ? 'bg-[#829C87]' : 'bg-[#E6E0D4]'
              }`}
              id="simulated-toggle"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  useSimulated ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {!useSimulated && (
            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-1.5">
                  SUPABASE PROJECT URL
                </label>
                <input
                  type="text"
                  required
                  placeholder="https://your-project.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E6E0D4] rounded-lg text-sm bg-[#FDFBF7] text-[#3D3B38] placeholder-[#A8A49D] focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent"
                  id="supabase-url-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-1.5">
                  SUPABASE ANON API KEY (CHAVE ANON)
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    required
                    placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                    value={anonKey}
                    onChange={(e) => setAnonKey(e.target.value)}
                    className="w-full pl-3 pr-10 py-2 border border-[#E6E0D4] rounded-lg text-sm bg-[#FDFBF7] text-[#3D3B38] placeholder-[#A8A49D] focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent font-mono"
                    id="supabase-key-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-2 top-1.5 p-1 text-[#8C8A84] hover:text-[#3D3B38] rounded"
                    title={showKey ? "Esconder chave" : "Mostrar chave"}
                    id="toggle-show-key-btn"
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 bg-[#829C87] hover:bg-[#718775] text-white border border-[#718775] cursor-pointer"
              id="save-supabase-config-btn"
            >
              <Check className="h-4 w-4" />
              Salvar Configurações
            </button>
          </div>

          {saveSuccess && (
            <div className="p-2 text-center bg-[#829C87]/15 border border-[#829C87]/20 rounded-lg text-[#718775] text-xs font-semibold animate-fade-in">
              Configurações aplicadas com sucesso! Conexão atualizada.
            </div>
          )}
        </form>

        {/* Database Migration Blueprint */}
        <div className="border-t border-[#E6E0D4] pt-6 space-y-4">
          <div>
            <h4 className="font-serif font-bold text-sm text-[#3D3B38] flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[#829C87]" />
              Sua Tabela no Supabase
            </h4>
            <p className="text-xs text-[#8C8A84] mt-1">
              Para que seu banco de dados Supabase aceite as conexões do sistema de chamados, você precisa criar a tabela <code className="bg-[#F2EDE4] px-1 py-0.5 rounded text-[#C97C5D] font-mono text-xs">chamados</code>. Copie a instrução abaixo e execute-a no <strong>SQL Editor</strong> do painel Supabase:
            </p>
          </div>

          {/* Schema Box */}
          <div className="space-y-3">
            <div className="relative">
              <div className="absolute right-2 top-2 z-10">
                <button
                  type="button"
                  onClick={() => copyToClipboard(SQL_SCHEMA_INSTRUCTION, setCopiedSchema)}
                  className="p-1 px-2.5 bg-slate-800/80 hover:bg-slate-800 rounded text-[10px] font-semibold text-slate-300 hover:text-white transition-all flex items-center gap-1 border border-slate-700 cursor-pointer"
                  id="copy-schema-btn"
                >
                  {copiedSchema ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copiar SQL
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-300 font-mono text-[11px] rounded-xl overflow-x-auto max-h-[160px] border border-slate-900 leading-snug">
                {SQL_SCHEMA_INSTRUCTION}
              </pre>
            </div>

            <div className="relative">
              <div className="absolute right-2 top-2 z-10">
                <button
                  type="button"
                  onClick={() => copyToClipboard(SQL_INSERTS_INSTRUCTION, setCopiedInserts)}
                  className="p-1 px-2.5 bg-slate-800/80 hover:bg-slate-800 rounded text-[10px] font-semibold text-slate-300 hover:text-white transition-all flex items-center gap-1 border border-slate-700 cursor-pointer"
                  id="copy-inserts-btn"
                >
                  {copiedInserts ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copiar Dados de Teste
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-300 font-mono text-[11px] rounded-xl overflow-x-auto max-h-[120px] border border-slate-900 leading-snug">
                {SQL_INSERTS_INSTRUCTION}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { KeyRound, ShieldCheck, UserCheck, Wrench, Siren, AlertCircle } from 'lucide-react';

interface LoginCardProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginCard({ onLoginSuccess }: LoginCardProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate small latency for polish feel
    setTimeout(() => {
      const normalizedUser = username.trim().toLowerCase();
      const pwd = password.trim();

      if (normalizedUser === 'operador' && pwd === 'operador123') {
        onLoginSuccess({ username: 'operador', role: 'operador' });
      } else if (normalizedUser === 'mecanico' && pwd === 'mecanico123') {
        onLoginSuccess({ username: 'mecanico', role: 'mecanico' });
      } else {
        setError('Login ou senha inválidos. Verifique as credenciais permitidas abaixo.');
      }
      setIsLoading(false);
    }, 450);
  };

  const fillCredentials = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError('');
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl border border-[#E6E0D4] shadow-sm overflow-hidden" id="login-card">
      {/* Decorative Header */}
      <div className="bg-[#F2EDE4] text-[#3D3B38] p-6 relative border-b border-[#E6E0D4]">
        <div className="absolute right-4 top-4 bg-[#829C87]/15 text-[#829C87] p-2 rounded-xl border border-[#829C87]/20">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-serif font-bold tracking-tight text-[#5A5854]">Manutenção Industrial</h2>
        <p className="text-xs text-[#8C8A84] mt-1">Insira suas credenciais de acesso ao sistema de chamados</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Error Notification */}
        {error && (
          <div className="p-3 bg-[#C97C5D]/10 border border-[#C97C5D]/15 rounded-xl text-[#C97C5D] text-xs flex gap-2 items-start" id="login-error-alert">
            <AlertCircle className="h-4 w-4 text-[#C97C5D] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-1.5">
              Usuário (Login)
            </label>
            <input
              type="text"
              required
              disabled={isLoading}
              placeholder="Digite o nome de usuário"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#E6E0D4] rounded-xl text-sm placeholder-[#A8A49D] bg-[#FDFBF7] focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent transition-all"
              id="login-username-input"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-1.5">
              Senha de Acesso
            </label>
            <input
              type="password"
              required
              disabled={isLoading}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#E6E0D4] rounded-xl text-sm placeholder-[#A8A49D] bg-[#FDFBF7] focus:outline-none focus:ring-2 focus:ring-[#829C87] focus:border-transparent transition-all"
              id="login-password-input"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-[#829C87] hover:bg-[#718775] text-white text-sm font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 mt-2 disabled:bg-[#8C8A84] disabled:border-transparent"
            id="login-submit-btn"
          >
            {isLoading ? (
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                Entrar no Painel de Controle
              </>
            )}
          </button>
        </form>

        {/* Credentials Cheatsheet */}
        <div className="border-t border-[#E6E0D4] pt-5">
          <span className="block text-xs font-bold text-[#8C8A84] uppercase tracking-wider mb-3">
            Atalhos para desenvolvimento
          </span>
          <div className="grid grid-cols-2 gap-3" id="quick-login-buttons">
            {/* Operator Quick Login */}
            <button
              onClick={() => fillCredentials('operador', 'operador123')}
              type="button"
              className="p-3 text-left border border-[#E6E0D4] bg-[#FDFBF7] hover:border-[#829C87] hover:bg-[#F2EDE4] rounded-xl transition-all group"
              id="quick-login-operator"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#C97C5D]">
                <Siren className="h-3.5 w-3.5 shrink-0" />
                <span>OPERADOR</span>
              </div>
              <p className="text-[10px] text-[#8C8A84] mt-1">login: <span className="font-mono text-[#3D3B38] font-bold">operador</span></p>
              <p className="text-[10px] text-[#A8A49D] font-mono">senha: operador123</p>
            </button>

            {/* Mechanic Quick Login */}
            <button
              onClick={() => fillCredentials('mecanico', 'mecanico123')}
              type="button"
              className="p-3 text-left border border-[#E6E0D4] bg-[#FDFBF7] hover:border-[#5A6B7D] hover:bg-[#F2EDE4] rounded-xl transition-all group"
              id="quick-login-mechanic"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#5A6B7D]">
                <Wrench className="h-3.5 w-3.5 shrink-0" />
                <span>MECÂNICO</span>
              </div>
              <p className="text-[10px] text-[#8C8A84] mt-1">login: <span className="font-mono text-[#3D3B38] font-bold">mecanico</span></p>
              <p className="text-[10px] text-[#A8A49D] font-mono">senha: mecanico123</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

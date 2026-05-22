export interface Chamado {
  id: string | number;
  created_at: string;
  titulo: string;
  descricao: string;
  status: 'aberto' | 'encerrado';
  operador: string;
  mecanico?: string | null;
  solucao?: string | null;
  prioridade: 'baixa' | 'media' | 'alta';
  equipamento: string;
  closed_at?: string | null;
}

export type UserRole = 'operador' | 'mecanico';

export interface User {
  username: string;
  role: UserRole;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  useSimulated: boolean;
}

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Chamado } from './types';

const STORAGE_KEY_CONFIG = 'supabase_chamados_config';
const STORAGE_KEY_MOCK_DATA = 'supabase_chamados_mock_data';

// Try variables from environment or localStorage
const getInitialConfig = () => {
  const meta = import.meta as any;
  const envUrl = (meta.env && meta.env.VITE_SUPABASE_URL) || '';
  const envKey = (meta.env && meta.env.VITE_SUPABASE_ANON_KEY) || '';
  
  try {
    const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        url: parsed.url || envUrl,
        anonKey: parsed.anonKey || envKey,
        useSimulated: parsed.useSimulated ?? (!parsed.url && !envUrl),
      };
    }
  } catch (e) {
    console.error('Error loading Supabase config from localStorage:', e);
  }
  
  return {
    url: envUrl,
    anonKey: envKey,
    useSimulated: !envUrl || !envKey,
  };
};

export let supabaseConfig = getInitialConfig();

let supabaseInstance: SupabaseClient | null = null;

export const initSupabaseClient = (url: string, anonKey: string): SupabaseClient | null => {
  if (!url || !anonKey) {
    supabaseInstance = null;
    return null;
  }
  try {
    // Basic URL validation
    new URL(url);
    supabaseInstance = createClient(url, anonKey);
    return supabaseInstance;
  } catch (e) {
    console.error('Failed to initialize Supabase client:', e);
    supabaseInstance = null;
    return null;
  }
};

// Initial setup
if (!supabaseConfig.useSimulated && supabaseConfig.url && supabaseConfig.anonKey) {
  initSupabaseClient(supabaseConfig.url, supabaseConfig.anonKey);
}

export const saveSupabaseConfig = (url: string, anonKey: string, useSimulated: boolean) => {
  supabaseConfig = { url, anonKey, useSimulated };
  localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(supabaseConfig));
  
  if (!useSimulated && url && anonKey) {
    initSupabaseClient(url, anonKey);
  } else {
    supabaseInstance = null;
  }
};

// Default initial mock data if using simulated mode
const defaultMockChamados: Chamado[] = [
  {
    id: 1,
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(), // 4h ago
    titulo: 'Vazamento de Óleo Hidráulico',
    descricao: 'Identificado vazamento sob a prensa número 3 durante o término do turno da manhã. Há risco de escorregamento na área de trabalho e perda de pressão no equipamento.',
    status: 'aberto',
    operador: 'operador',
    prioridade: 'alta',
    equipamento: 'Prensa Hidráulica Esco-3',
  },
  {
    id: 2,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(), // 24h ago
    titulo: 'Ruído Anômalo no Motor',
    descricao: 'Esteira transportadora de cavacos está apresentando um estalo intermitente do lado direito do motor elétrico de tração. Operação segue normal mas requer avaliação.',
    status: 'encerrado',
    operador: 'operador',
    prioridade: 'media',
    equipamento: 'Esteira Transportadora T1',
    mecanico: 'mecanico',
    solucao: 'Foi efetuada a substituição do rolamento dianteiro do motor elétrico de tração (modelo 6204-ZZ). O rolamento antigo estava com desgaste excessivo e início de travamento por falta de lubrificação. Limpeza externa realizada e testes em vazio e com carga normais.',
    closed_at: new Date(Date.now() - 3600000 * 22).toISOString(),
  },
  {
    id: 3,
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(), // 2d ago
    titulo: 'Vibração excessiva na fresadora',
    descricao: 'A mesa de coordenadas da fresadora mecânica está trepidando ao realizar usinagem lateral profunda. Tolerâncias dimensionais correm o risco de serem perdidas.',
    status: 'aberto',
    operador: 'operador',
    prioridade: 'media',
    equipamento: 'Fresadora Convencional F-02',
  }
];

const getMockChamados = (): Chamado[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_MOCK_DATA);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Error reading mock data:', e);
  }
  localStorage.setItem(STORAGE_KEY_MOCK_DATA, JSON.stringify(defaultMockChamados));
  return defaultMockChamados;
};

const saveMockChamados = (chamados: Chamado[]) => {
  localStorage.setItem(STORAGE_KEY_MOCK_DATA, JSON.stringify(chamados));
};

// Exported database API
export const db = {
  getIsSimulated: () => supabaseConfig.useSimulated || !supabaseInstance,
  
  getChamados: async (): Promise<Chamado[]> => {
    if (!supabaseConfig.useSimulated && supabaseInstance) {
      try {
        const { data, error } = await supabaseInstance
          .from('chamados')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        return data as Chamado[];
      } catch (e) {
        console.error('Database connection error, falling back to cached mock data:', e);
        // We throw the error so the UI can detect Supabase errors, but can also run mock.
        throw e;
      }
    }
    return getMockChamados().sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  criarChamado: async (chamado: Omit<Chamado, 'id' | 'created_at' | 'status'>): Promise<Chamado> => {
    if (!supabaseConfig.useSimulated && supabaseInstance) {
      const payload = {
        titulo: chamado.titulo,
        descricao: chamado.descricao,
        status: 'aberto' as const,
        operador: chamado.operador,
        prioridade: chamado.prioridade,
        equipamento: chamado.equipamento,
        created_at: new Date().toISOString()
      };
      
      const { data, error } = await supabaseInstance
        .from('chamados')
        .insert([payload])
        .select();
      
      if (error) throw error;
      return data[0] as Chamado;
    }

    const mock = getMockChamados();
    const novoChamado: Chamado = {
      ...chamado,
      id: Date.now(), // Generate numerical timestamp id for simulated
      created_at: new Date().toISOString(),
      status: 'aberto',
    };
    mock.push(novoChamado);
    saveMockChamados(mock);
    return novoChamado;
  },

  encerrarChamado: async (id: string | number, mecanico: string, solucao: string): Promise<Chamado> => {
    if (!supabaseConfig.useSimulated && supabaseInstance) {
      const { data, error } = await supabaseInstance
        .from('chamados')
        .update({
          status: 'encerrado',
          mecanico,
          solucao,
          closed_at: new Date().toISOString()
        })
        .eq('id', id)
        .select();
      
      if (error) throw error;
      return data[0] as Chamado;
    }

    const mock = getMockChamados();
    const index = mock.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error(`Chamado #${id} não encontrado no banco local.`);
    }
    
    const atualizado: Chamado = {
      ...mock[index],
      status: 'encerrado',
      mecanico,
      solucao,
      closed_at: new Date().toISOString(),
    };
    
    mock[index] = atualizado;
    saveMockChamados(mock);
    return atualizado;
  },

  excluirChamado: async (id: string | number): Promise<void> => {
    if (!supabaseConfig.useSimulated && supabaseInstance) {
      const { error } = await supabaseInstance
        .from('chamados')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return;
    }

    const mock = getMockChamados();
    const filtrados = mock.filter(c => c.id !== id);
    saveMockChamados(filtrados);
  }
};

// SQL string to query
export const SQL_SCHEMA_INSTRUCTION = `-- Query SQL para executar no editor SQL do Supabase (SQL Editor):

create table public.chamados (
  id bigint generated by default as identity primary key,
  created_at timestamptz default now() not null,
  titulo text not null,
  descricao text not null,
  status text default 'aberto'::text not null,
  operador text not null,
  mecanico text,
  solucao text,
  prioridade text default 'media'::text not null,
  equipamento text not null,
  closed_at timestamptz
);

-- Habilitar leitura pública ou configurar políticas (RLS) para testes rápidos:
alter table public.chamados enable row level security;

create policy "Permitir leitura pública"
  on public.chamados for select
  using (true);

create policy "Permitir inserção de novos chamados"
  on public.chamados for insert
  with check (true);

create policy "Permitir atualizações de encerramento"
  on public.chamados for update
  using (true);

create policy "Permitir exclusão"
  on public.chamados for delete
  using (true);
`;
export const SQL_INSERTS_INSTRUCTION = `-- Adicionar chamados iniciais simulados se desejar:
insert into public.chamados (titulo, descricao, status, operador, prioridade, equipamento)
values 
('Vazamento de Óleo Hidráulico', 'Forte vazamento sob a prensa hidráulica nº 3, poça se formando no chão.', 'aberto', 'operador', 'alta', 'Prensa Hidráulica Esco-3'),
('Ruído no Rolamento da Esteira', 'Motor elétrico da esteira com chiados mecânicos agudos intermitentes.', 'aberto', 'operador', 'media', 'Esteira Transportadora T1');
`;

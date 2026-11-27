import { BellRing, CircleStop, GitBranch, Zap } from 'lucide-react';
import { type NodeType, type Definition } from '../types/workflows-screen.types';

export const kinds = {
  trigger: {
    PAYABLE_DUE: 'Conta a pagar perto do vencimento',
    BUDGET_SUBMITTED: 'Orçamento enviado para aprovação',
    EXPENSE_CONFIRMED: 'Despesa confirmada',
  },
  condition: { IS_OPEN: 'Ainda em aberto', AMOUNT_AT_LEAST: 'Valor mínimo' },
  action: {
    NOTIFY_FINANCE: 'Notificar equipe financeira',
    REQUEST_APPROVAL: 'Solicitar aprovação',
  },
  end: { END: 'Encerrar' },
} as const;

export const typeLabel: Record<NodeType, string> = {
  trigger: 'Gatilho',
  condition: 'Condição',
  action: 'Ação',
  end: 'Fim',
};

export const workflowStatus: Record<string, string> = {
  DRAFT: 'Rascunho',
  PUBLISHED: 'Publicado',
  PAUSED: 'Pausado',
};

export const runStatus: Record<string, string> = {
  PENDING: 'Aguardando nova tentativa',
  COMPLETED: 'Concluído',
  SKIPPED: 'Sem ação',
  FAILED: 'Falhou',
};

export const typeIcon = {
  trigger: Zap,
  condition: GitBranch,
  action: BellRing,
  end: CircleStop,
};

export const template: Definition = {
  nodes: [
    {
      id: 'inicio',
      type: 'trigger',
      kind: 'PAYABLE_DUE',
      days: 3,
      x: 0,
      y: 65,
    },
    { id: 'aviso', type: 'action', kind: 'NOTIFY_FINANCE', x: 264, y: 65 },
    { id: 'fim', type: 'end', kind: 'END', x: 528, y: 65 },
  ],
  edges: [
    { source: 'inicio', target: 'aviso' },
    { source: 'aviso', target: 'fim' },
  ],
};

import { type Node } from '@xyflow/react';

export type NodeType = 'trigger' | 'condition' | 'action' | 'end';

export type Branch = 'YES' | 'NO';

export type Rule = {
  id: string;
  type: NodeType;
  kind: string;
  days?: number | null;
  amount?: string | null;
  x?: number | null;
  y?: number | null;
};

export type Link = { source: string; target: string; branch?: Branch | null };

export type Definition = { nodes: Rule[]; edges: Link[] };

export type Workflow = {
  id: string;
  name: string;
  status: string;
  publishedVersion?: number;
  definition: Definition;
  revision: number;
};

export type Run = {
  id: string;
  version: number;
  status: string;
  triggerKind: string;
  sourceId: string;
  startedAt: string;
  errorCode?: string;
  attempts: number;
};

export type GraphNode = Node<Rule, 'rule'>;

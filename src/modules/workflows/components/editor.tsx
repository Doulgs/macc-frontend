'use client';
import {
  updateWorkflow,
  createWorkflow,
  changeWorkflowPublication,
} from '../services/workflows.service';
import { List } from '@/components/ui/list';
import { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
} from '@xyflow/react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { Field, Input } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { workspaceHeaders, errorMessage } from '@/api';
import { useRefreshWorkspace, useScopedQuery, useWorkspace } from '@/contexts/workspace';
import { RuleNode } from './rule-node';
import {
  type Workflow,
  type NodeType,
  type Branch,
  type GraphNode,
  type Run,
  type Rule,
  type Definition,
} from '../types/workflows-screen.types';
import {
  template,
  kinds,
  workflowStatus,
  typeLabel,
  runStatus,
} from '../constants/workflows-screen.constants';
import { label } from '../utils/label';

export const nodeTypes = { rule: RuleNode };

export const edgeStyle = {
  markerEnd: { type: MarkerType.ArrowClosed },
  type: 'smoothstep',
} as const;

export function Editor({
  initial,
  onCreated,
}: {
  initial?: Workflow;
  onCreated: (id: string) => void;
}) {
  const { workspace, can } = useWorkspace();
  const refresh = useRefreshWorkspace();
  const editable = can('workflows.write');
  const publishable = can('workflows.publish');
  const [current, setCurrent] = useState(initial);
  const [name, setName] = useState(initial?.name ?? '');
  const [dirty, setDirty] = useState(!initial);
  const [busy, setBusy] = useState(false);
  const [focus, setFocus] = useState<string>();
  const [addType, setAddType] = useState<NodeType>('condition');
  const [target, setTarget] = useState('');
  const [branch, setBranch] = useState<Branch>('YES');
  const [nodes, setNodes, changeNodes] = useNodesState<GraphNode>(
    (initial?.definition ?? template).nodes.map((node, index) => ({
      id: node.id,
      type: 'rule',
      data: node,
      position: { x: node.x ?? index * 244, y: node.y ?? 65 },
    })),
  );
  const [edges, setEdges, changeEdges] = useEdgesState<Edge>(
    (initial?.definition ?? template).edges.map((edge) => ({
      ...edgeStyle,
      id: [edge.source, edge.branch ?? '', edge.target].join(':'),
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.branch ?? null,
      label: edge.branch === 'YES' ? 'Sim' : edge.branch === 'NO' ? 'Não' : undefined,
    })),
  );
  const chosen = nodes.find((node) => node.id === focus);
  const destinations = useMemo(
    () => nodes.filter((node) => node.id !== focus && node.data.type !== 'trigger'),
    [nodes, focus],
  );
  const runs = useScopedQuery<Run[]>(`/workflows/${current?.id ?? ''}/runs`, undefined, {
    enabled: !!current?.id,
  });

  function connect(connection: Connection) {
    const source = nodes.find((node) => node.id === connection.source);
    const destination = nodes.find((node) => node.id === connection.target);
    if (
      !editable ||
      !source ||
      !destination ||
      source.id === destination.id ||
      source.data.type === 'end' ||
      destination.data.type === 'trigger'
    )
      return;
    if (
      edges.some(
        (edge) =>
          edge.source === source.id &&
          (edge.sourceHandle ?? null) === (connection.sourceHandle ?? null),
      )
    ) {
      toast.error('Remova a conexão existente para usar essa saída.');
      return;
    }
    const visited = new Set<string>();
    function reachesSource(id: string): boolean {
      if (id === source?.id) return true;
      if (visited.has(id)) return false;
      visited.add(id);
      return edges.some((edge) => edge.source === id && reachesSource(edge.target));
    }
    if (reachesSource(destination.id)) {
      toast.error('Fluxos não podem conter ciclos.');
      return;
    }
    setDirty(true);
    setEdges((old) =>
      addEdge(
        {
          ...connection,
          ...edgeStyle,
          label:
            connection.sourceHandle === 'YES'
              ? 'Sim'
              : connection.sourceHandle === 'NO'
                ? 'Não'
                : undefined,
        },
        old,
      ),
    );
  }

  function add() {
    if (nodes.length >= 32) {
      toast.error('O fluxo comporta até 32 etapas.');
      return;
    }
    const id = crypto.randomUUID();
    const kind = Object.keys(kinds[addType])[0];
    const data: Rule = {
      id,
      type: addType,
      kind,
      ...(kind === 'PAYABLE_DUE' ? { days: 3 } : {}),
    };
    setNodes((old) => [
      ...old,
      {
        id,
        type: 'rule',
        data,
        position: {
          x: (old.length % 3) * 264,
          y: Math.floor(old.length / 3) * 144 + 65,
        },
      },
    ]);
    setFocus(id);
    setDirty(true);
  }

  function edit(data: Partial<Rule>) {
    setNodes((old) =>
      old.map((node) => (node.id === focus ? { ...node, data: { ...node.data, ...data } } : node)),
    );
    setDirty(true);
  }

  async function save() {
    setBusy(true);
    try {
      const definition: Definition = {
        nodes: nodes.map((node) => ({
          ...node.data,
          x: node.position.x,
          y: node.position.y,
        })),
        edges: edges.map((edge) => ({
          source: edge.source,
          target: edge.target,
          branch: (edge.sourceHandle ?? undefined) as Branch | undefined,
        })),
      };
      const config = { headers: workspaceHeaders(workspace.id) };
      const payload = {
        name: name.trim(),
        definition,
        revision: current?.revision,
      };
      const response = current
        ? await updateWorkflow<Workflow>(current.id, payload, config)
        : await createWorkflow<Workflow>(payload, config);
      setCurrent(response.data);
      setDirty(false);
      await refresh();
      if (!current) onCreated(response.data.id);
      toast.success('Fluxo salvo.');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function changePublication(action: 'publish' | 'pause') {
    if (!current || dirty) return;
    setBusy(true);
    try {
      const { data } = await changeWorkflowPublication<Workflow>(
        current.id,
        action,
        {},
        { headers: workspaceHeaders(workspace.id) },
      );
      setCurrent(data);
      await refresh();
      toast.success(action === 'publish' ? 'Versão publicada.' : 'Fluxo pausado.');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-w-0 gap-5">
      <section
        className="min-w-0 overflow-hidden rounded-2xl bg-card text-foreground shadow-card"
        aria-label="Editor de fluxo"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 p-5 [&_h2]:text-base [&_h2]:font-semibold">
          <Field label="Nome do fluxo">
            {(props) => (
              <Input
                {...props}
                value={name}
                maxLength={120}
                disabled={!editable || busy}
                placeholder="Ex.: Avisar sobre contas a vencer"
                onChange={(event) => {
                  setName(event.target.value);
                  setDirty(true);
                }}
              />
            )}
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex min-h-6 items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
              {workflowStatus[current?.status ?? 'DRAFT']}
              {current?.publishedVersion ? ` · v${current.publishedVersion}` : ''}
            </span>
            {editable && (
              <Button
                variant="outline"
                disabled={!name.trim() || !dirty || busy}
                onClick={() => void save()}
              >
                Salvar rascunho
              </Button>
            )}
            {publishable && current && (
              <>
                {current.status === 'PUBLISHED' && (
                  <Button
                    variant="ghost"
                    disabled={dirty || busy}
                    onClick={() => void changePublication('pause')}
                  >
                    Pausar
                  </Button>
                )}
                <Button disabled={dirty || busy} onClick={() => void changePublication('publish')}>
                  Publicar versão
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="grid min-w-0 grid-cols-1 border-t border-border xl:grid-cols-[minmax(0,1fr)_280px]">
          <div
            className="h-[clamp(390px,52vh,700px)] min-w-0 bg-surface-subtle text-foreground [--xy-background-color:var(--surface-subtle)] [--xy-controls-button-background-color:var(--card)] [--xy-controls-button-background-color-hover:var(--accent)] [--xy-controls-button-color:var(--foreground)] [--xy-controls-button-border-color:var(--border)] [--xy-attribution-background-color:var(--card)] [--xy-controls-button-color-props:var(--foreground)] [--xy-edge-stroke:var(--muted-foreground)] [&_.react-flow__edge-textbg]:fill-card [&_.react-flow__edge-text]:fill-foreground [&_.react-flow__attribution]:bg-card [&_.react-flow__attribution]:text-muted-foreground"
            aria-label="Diagrama de automação"
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onConnect={connect}
              onNodesChange={(changes) => {
                changeNodes(changes);
                if (
                  changes.some(
                    (change) =>
                      change.type === 'remove' ||
                      (change.type === 'position' && change.dragging === false),
                  )
                )
                  setDirty(true);
              }}
              onEdgesChange={(changes) => {
                changeEdges(changes);
                if (changes.some((change) => change.type === 'remove')) setDirty(true);
              }}
              nodesDraggable={editable && !busy}
              nodesConnectable={editable && !busy}
              deleteKeyCode={editable && !busy ? 'Delete' : null}
              onNodeClick={(_, node) => {
                setFocus(node.id);
                setTarget('');
              }}
              fitView
              minZoom={0.2}
              fitViewOptions={{ padding: 0.18 }}
              ariaLabelConfig={{
                'node.a11yDescription.default': 'Use Tab para navegar pelas etapas do fluxo.',
                'controls.ariaLabel': 'Controles do diagrama',
              }}
            >
              <Background color="var(--border)" gap={21} size={1} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
          <aside className="flex min-w-0 flex-col gap-4 border-t border-border p-5 xl:border-t-0 xl:border-l [&_h2]:text-base [&_h2]:font-semibold">
            <h2>Etapas do fluxo</h2>
            {editable && (
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                <Field label="Nova etapa">
                  {(props) => (
                    <Select
                      className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
                      {...props}
                      value={addType}
                      onValueChange={(event) => setAddType(event as NodeType)}
                    >
                      {Object.entries(typeLabel).map(([id, text]) => (
                        <option key={id} value={id}>
                          {text}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label="Adicionar etapa"
                  onClick={add}
                  disabled={busy}
                >
                  <Plus size={17} />
                </Button>
              </div>
            )}
            <Field label="Etapa selecionada">
              {(props) => (
                <Select
                  className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
                  {...props}
                  value={focus ?? ''}
                  onValueChange={(event) => {
                    setFocus(event);
                    setTarget('');
                  }}
                >
                  <option value="">Selecione uma etapa</option>
                  {nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      {typeLabel[node.data.type]}: {label(node.data)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            {chosen && (
              <>
                <Field label="Regra">
                  {(props) => (
                    <Select
                      className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
                      {...props}
                      disabled={!editable || busy}
                      value={chosen.data.kind}
                      onValueChange={(event) =>
                        edit({
                          kind: event,
                          days: event === 'PAYABLE_DUE' ? 3 : undefined,
                          amount: undefined,
                        })
                      }
                    >
                      {Object.entries(kinds[chosen.data.type]).map(([id, text]) => (
                        <option key={id} value={id}>
                          {text}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                {chosen.data.kind === 'PAYABLE_DUE' && (
                  <Field label="Dias antes do vencimento">
                    {(props) => (
                      <Input
                        {...props}
                        disabled={!editable || busy}
                        type="number"
                        min={0}
                        max={90}
                        value={chosen.data.days ?? ''}
                        onChange={(event) =>
                          edit({
                            days: event.target.value ? Number(event.target.value) : null,
                          })
                        }
                      />
                    )}
                  </Field>
                )}
                {chosen.data.kind === 'AMOUNT_AT_LEAST' && (
                  <Field label="Valor mínimo em reais">
                    {(props) => (
                      <Input
                        {...props}
                        disabled={!editable || busy}
                        type="number"
                        min={0}
                        step="0.01"
                        value={chosen.data.amount ?? ''}
                        onChange={(event) => edit({ amount: event.target.value || null })}
                      />
                    )}
                  </Field>
                )}
                {editable && chosen.data.type !== 'end' && (
                  <>
                    {chosen.data.type === 'condition' && (
                      <Field label="Saída">
                        {(props) => (
                          <Select
                            className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
                            {...props}
                            value={branch}
                            onValueChange={(event) => setBranch(event as Branch)}
                          >
                            <option value="YES">Sim</option>
                            <option value="NO">Não</option>
                          </Select>
                        )}
                      </Field>
                    )}
                    <Field label="Conectar à etapa">
                      {(props) => (
                        <Select
                          className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
                          {...props}
                          value={target}
                          onValueChange={(event) => setTarget(event)}
                        >
                          <option value="">Selecione o destino</option>
                          {destinations.map((node) => (
                            <option key={node.id} value={node.id}>
                              {label(node.data)}
                            </option>
                          ))}
                        </Select>
                      )}
                    </Field>
                    <Button
                      variant="outline"
                      size="small"
                      disabled={!target || busy}
                      onClick={() =>
                        connect({
                          source: chosen.id,
                          target,
                          sourceHandle: chosen.data.type === 'condition' ? branch : null,
                          targetHandle: null,
                        })
                      }
                    >
                      Conectar
                    </Button>
                  </>
                )}
                {editable &&
                  edges
                    .filter((edge) => edge.source === chosen.id)
                    .map((edge) => (
                      <Button
                        key={edge.id}
                        variant="ghost"
                        size="small"
                        disabled={busy}
                        onClick={() => {
                          setEdges((old) => old.filter((link) => link.id !== edge.id));
                          setDirty(true);
                        }}
                      >
                        Remover conexão {edge.label ? String(edge.label).toLowerCase() : ''}
                      </Button>
                    ))}
                {editable && (
                  <Button
                    variant="danger"
                    size="small"
                    disabled={busy}
                    onClick={() => {
                      setNodes((old) => old.filter((node) => node.id !== chosen.id));
                      setEdges((old) =>
                        old.filter(
                          (edge) => edge.source !== chosen.id && edge.target !== chosen.id,
                        ),
                      );
                      setFocus(undefined);
                      setDirty(true);
                    }}
                  >
                    Remover etapa
                  </Button>
                )}
              </>
            )}
          </aside>
        </div>
      </section>
      {current && (
        <section className="min-w-0 overflow-hidden rounded-2xl bg-card text-foreground [&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_th]:bg-surface-subtle [&_th]:font-medium [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_small]:block">
          <div className="flex flex-wrap items-end justify-between gap-4 p-5 [&_h2]:text-base [&_h2]:font-semibold">
            <h2>Histórico de execução</h2>
            <Button variant="outline" size="small" onClick={() => void runs.refetch()}>
              Atualizar
            </Button>
          </div>
          {runs.isPending ? (
            <LoadingState rows={2} />
          ) : runs.isError ? (
            <ErrorState error={runs.error} retry={() => void runs.refetch()} />
          ) : !runs.data.length ? (
            <EmptyState
              title="Nenhuma execução"
              detail="O histórico aparece depois que um evento aciona uma versão publicada."
            />
          ) : (
            <div className="min-w-0 overflow-x-auto">
              <List.Table>
                <thead>
                  <tr>
                    <th>Versão</th>
                    <th>Resultado</th>
                    <th>Início</th>
                    <th>Tentativas</th>
                        <th scope="col" className="w-12"><span className="sr-only">Menu de opções</span></th>
                  </tr>
                </thead>
                <tbody>
                  {runs.data.map((run) => (
                    <List.Item asChild key={run.id}>
                      <tr key={run.id}>
                        <td>v{run.version}</td>
                        <td>
                          {runStatus[run.status] ?? run.status}
                          {run.errorCode === 'NO_ACTIVE_RECIPIENT' && (
                            <small>Nenhum destinatário ativo</small>
                          )}
                        </td>
                        <td>
                          {new Intl.DateTimeFormat('pt-BR', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                            timeZone: workspace.timezone,
                          }).format(new Date(run.startedAt))}
                        </td>
                        <td>{run.attempts}</td>
                        <td className="w-12 text-right" data-label="Menu de opções"><List.Actions id={run.id} /></td>
                      </tr>
                    </List.Item>
                  ))}
                </tbody>
              </List.Table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

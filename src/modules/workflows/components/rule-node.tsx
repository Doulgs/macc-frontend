'use client';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { type GraphNode } from '../types/workflows-screen.types';
import { typeIcon, typeLabel } from '../constants/workflows-screen.constants';
import { label } from '../utils/label';

export function RuleNode({ data, selected }: NodeProps<GraphNode>) {
  const Icon = typeIcon[data.type];
  return (
    <div
      className="grid min-h-[84px] w-[202px] content-center rounded-xl bg-card px-4 py-3 text-foreground shadow-card data-[selected=true]:outline-2 data-[selected=true]:outline-offset-3 data-[selected=true]:outline-ring [&_span]:flex [&_span]:items-center [&_span]:gap-1.5 [&_span]:text-xs [&_span]:font-medium [&_span]:text-primary [&_strong]:mt-1.5 [&_strong]:text-sm [&_small]:mt-1 [&_small]:text-xs [&_small]:text-muted-foreground [&_.react-flow__handle]:size-2.5 [&_.react-flow__handle]:bg-primary"
      data-type={data.type}
      data-selected={selected}
    >
      {data.type !== 'trigger' && <Handle type="target" position={Position.Left} />}
      <span>
        <Icon size={15} aria-hidden /> {typeLabel[data.type]}
      </span>
      <strong>{label(data)}</strong>
      {data.kind === 'PAYABLE_DUE' && <small>{data.days ?? 0} dia(s) antes</small>}
      {data.kind === 'AMOUNT_AT_LEAST' && <small>R$ {data.amount ?? '0'}</small>}
      {data.type === 'condition' ? (
        <>
          <Handle type="source" position={Position.Right} id="YES" style={{ top: '34%' }} />
          <Handle type="source" position={Position.Right} id="NO" style={{ top: '69%' }} />
        </>
      ) : (
        data.type !== 'end' && <Handle type="source" position={Position.Right} />
      )}
    </div>
  );
}

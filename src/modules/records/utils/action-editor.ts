import { type ApiRow } from '@/api';
import { rowName } from './row-name';
import { type ActionSpec, type ResourceSpec } from '../types/resource-definitions.types';

import { type Editor } from '../types/resource-screen.types';

export function actionEditor(spec: ResourceSpec, row: ApiRow, action: ActionSpec): Editor {
  return {
    path: spec.path + '/' + row.id + '/' + action.command,
    title: action.label,
    description: action.destructive
      ? 'Confirme a alteração para registrar a operação no histórico.'
      : rowName(row),
    fields: action.fields ?? [],
    row,
    submitLabel: action.label,
    destructive: action.destructive,
    includeVersion: spec.path === '/budgets' || spec.path === '/sales',
    defaults: action.command === 'payments' ? { amount: row.outstandingAmount } : undefined,
  };
}

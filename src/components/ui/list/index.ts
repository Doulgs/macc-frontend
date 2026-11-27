'use client';
import { ListActions, ListAction, ListSeparator } from './parts/list-actions';
import { ListRoot } from './core/list-root';
import { ListHeader } from './parts/list-header';
import { ListBody } from './parts/list-body';
import { ListItem } from './parts/list-item';
import { ListFooter } from './parts/list-footer';
import { ListTable } from './parts/list-table';
export const List = Object.assign(ListRoot, {
  Header: ListHeader,
  Body: ListBody,
  Item: ListItem,
  Footer: ListFooter,
  Table: ListTable,
  Actions: ListActions,
  Action: ListAction,
  Separator: ListSeparator,
});
export type { ListSlotProps } from './core/list-root';

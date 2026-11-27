'use client';
import { AlertCircle, Inbox, ShieldAlert } from 'lucide-react';
import { errorMessage, errorStatus, errorTraceId } from '@/api';
import { FeedbackRoot } from '../core/feedback-root';
import { Button } from '../../button';

export function EmptyState({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: React.ReactNode;
}) {
  return (
    <FeedbackRoot>
      <Inbox size={27} aria-hidden="true" />
      <strong>{title}</strong>
      {detail && <p>{detail}</p>}
      {action}
    </FeedbackRoot>
  );
}

export function ErrorState({ error, retry }: { error: unknown; retry?: () => void }) {
  const forbidden = errorStatus(error) === 403;
  const Icon = forbidden ? ShieldAlert : AlertCircle;
  const trace = errorTraceId(error);
  return (
    <FeedbackRoot role="alert">
      <Icon size={27} aria-hidden="true" />
      <strong>{forbidden ? 'Acesso restrito' : 'Não foi possível carregar'}</strong>
      <p>{errorMessage(error)}</p>
      {trace && (
        <small>
          Referência: <code>{trace}</code>
        </small>
      )}
      {!forbidden && retry && (
        <Button variant="outline" size="small" onClick={retry}>
          Tentar novamente
        </Button>
      )}
    </FeedbackRoot>
  );
}

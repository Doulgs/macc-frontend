'use client';
import { updateMembership } from '../services/workspaces.service';
import { Pagination } from '@/components/ui/pagination';
import { List } from '@/components/ui/list';
import { useState } from 'react';
import { Pencil, MailPlus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeading } from '@/components/layout/page-heading';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogClose,
  ModalPresence,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { ErrorState, EmptyState, LoadingState } from '@/components/ui/feedback';
import { workspaceHeaders, errorMessage, normalizePage, type ApiPage } from '@/api';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';
import { type Member } from '../types/workspace-screens.types';
import { readableRole } from '../utils/readable-role';
import { InviteMember } from '../components/invite-member';
import { roles } from '../constants/workspace-screens.constants';

export function TeamScreen() {
  const { session, workspace, can } = useWorkspace();
  const [invite, setInvite] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [editing, setEditing] = useState<Member>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const members = useScopedQuery<ApiPage<Member> | Member[]>('/memberships', {
    page,
    size: pageSize,
  });
  async function change(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const status = form.get('status');
    const payload = status === 'REVOKED' ? { status } : { role: form.get('role'), status };
    try {
      await updateMembership(editing.id, payload, {
        headers: workspaceHeaders(workspace.id),
      });
      setEditing(undefined);
      await members.refetch();
      toast.success('Acesso atualizado.');
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  const result = members.data ? normalizePage(members.data) : undefined;
  return (
    <section data-layout="list-page" className="flex min-h-0 flex-col lg:h-full">
      <PageHeading
        eyebrow="Configurações"
        title="Equipe"
        actions={
          can('users.invite') && (
            <Button onClick={() => setInvite(true)}>
              <MailPlus size={18} /> Convidar pessoa
            </Button>
          )
        }
      />
      <List className="flex-1">
        <List.Header>
          <h2 className="text-sm font-semibold">Pessoas do workspace</h2>
        </List.Header>
        {members.isPending ? (
          <LoadingState />
        ) : members.isError ? (
          <ErrorState error={members.error} retry={() => void members.refetch()} />
        ) : !result?.items.length ? (
          <EmptyState title="Nenhum membro encontrado" />
        ) : (
          <List.Body className="table-overflow">
            <List.Table>
              <thead>
                <tr>
                  <th scope="col">Pessoa</th>
                  <th scope="col">Papel</th>
                  <th scope="col">Situação</th>
                  <th scope="col" className="w-12"><span className="sr-only">Menu de opções</span></th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((member) => (
                  <List.Item asChild key={member.id}>
                    <tr key={member.id}>
                      <td>
                        <strong>
                          {member.fullName ?? member.user?.fullName ?? member.name ?? 'Membro'}
                        </strong>
                        <small className="muted text-muted-foreground">
                          {member.email ?? member.user?.email}
                        </small>
                      </td>
                      <td>{readableRole(member.workspaceRole ?? member.role)}</td>
                      <td>
                        {member.status === 'REVOKED'
                          ? 'Revogado'
                          : member.status === 'INVITED'
                            ? 'Convidado'
                            : 'Ativo'}
                      </td>
                      <td className="text-right">
                        <List.Actions id={member.id} label={'Menu de opções de ' + (member.fullName ?? member.email ?? 'membro')}>
                          {(can('users.manage') || can('users.invite')) &&
                            member.role !== 'OWNER' &&
                            member.user?.email !== session.user.email &&
                            member.email !== session.user.email && (
                              <List.Action onSelect={() => {
                                setError('');
                                setEditing(member);
                              }}>
                                <Pencil aria-hidden="true" /> Editar acesso
                              </List.Action>
                            )}
                        </List.Actions>
                      </td>
                    </tr>
                  </List.Item>
                ))}
              </tbody>
            </List.Table>
          </List.Body>
        )}
        {result && (
          <List.Footer>
            <Pagination
              page={page + 1}
              pageSize={pageSize}
              totalItems={result.totalItems}
              disabled={members.isFetching}
              onPageChange={(page) => setPage(page - 1)}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(0);
              }}
            />
          </List.Footer>
        )}
      </List>
      <ModalPresence>{invite && <InviteMember onClose={() => setInvite(false)} />}</ModalPresence>
      <ModalPresence>
        {editing && (
          <Dialog
            open
            onOpenChange={() => setEditing(undefined)}
            title="Editar acesso"
            description="Altere o papel ou revogue o acesso a este workspace."
            busy={busy}
            composed
          >
            <form className="contents" onSubmit={change}>
              <DialogBody className="grid gap-5">
                <Field label="Papel">
                  {(props) => (
                    <Select
                      {...props}
                      className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
                      name="role"
                      defaultValue={editing.workspaceRole ?? editing.role}
                    >
                      {roles.map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Acesso">
                  {(props) => (
                    <Select
                      {...props}
                      className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
                      name="status"
                      defaultValue={editing.status ?? 'ACTIVE'}
                    >
                      <option value="ACTIVE">Ativo</option>
                      <option value="REVOKED">Revogado</option>
                    </Select>
                  )}
                </Field>
                {error && (
                  <p
                    className="inline-error rounded-lg border border-danger/30 bg-danger-surface px-3 py-2 text-sm text-danger"
                    role="alert"
                  >
                    {error}
                  </p>
                )}
              </DialogBody>
              <DialogFooter>
                <DialogClose asChild>
                  <Button
                    variant="outline"
                    type="button"

                    disabled={busy}
                  >
                    Cancelar
                  </Button>
                </DialogClose>
                <Button disabled={busy}>Salvar acesso</Button>
              </DialogFooter>
            </form>
          </Dialog>
        )}
      </ModalPresence>
    </section>
  );
}

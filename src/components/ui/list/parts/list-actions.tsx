'use client';
import { forwardRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { DropdownMenu } from 'radix-ui';
import { Copy, EllipsisVertical, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Dialog, DialogBody, DialogFooter } from '@/components/ui/dialog';
import { MenuContent } from '@/components/ui/dropdown-menu';
export { MenuSeparator as ListSeparator } from '@/components/ui/dropdown-menu';
import { cn } from '@/utils';
export function ListActions({
  id,
  label = 'Menu de opções',
  children,
  onDelete,
}: {
  id?: string;
  label?: string;
  children?: ReactNode;
  onDelete?: () => void | Promise<void>;
}) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function copyId() {
    if (!id) return;
    try {
      await navigator.clipboard.writeText(id);
      toast.success('ID copiado.');
    } catch {
      toast.error('Não foi possível copiar o ID.');
    }
  }

  async function remove() {
    if (!onDelete || busy) return;
    setBusy(true);
    try {
      await onDelete();
      setConfirm(false);
      toast.success('Registro excluído.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível excluir o registro.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            className="shrink-0 rounded-xl"
          >
            <EllipsisVertical size={18} aria-hidden="true" />
          </Button>
        </DropdownMenu.Trigger>
        <MenuContent title="Menu de opções" align="end" sideOffset={8} collisionPadding={12}>
          {children}
          <ListAction disabled={!id} onSelect={() => void copyId()}>
            <Copy aria-hidden="true" /> Copiar ID
          </ListAction>
          <ListAction disabled={!onDelete} className="text-danger [&_svg]:text-current" onSelect={() => setConfirm(true)}>
            <Trash2 aria-hidden="true" /> Excluir
          </ListAction>
        </MenuContent>
      </DropdownMenu.Root>
      {confirm && (
        <Dialog open onOpenChange={setConfirm} busy={busy} title="Excluir registro" icon={<Trash2 />} composed>
          <DialogBody>Confirme a exclusão permanente deste registro.</DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirm(false)}>
              Cancelar
            </Button>
            <Button type="button" variant="danger" loading={busy} onClick={() => void remove()}>
              Excluir
            </Button>
          </DialogFooter>
        </Dialog>
      )}
    </>
  );
}
export const ListAction = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof DropdownMenu.Item>
>(function ListAction({ className, ...props }, ref) {
  return (
    <DropdownMenu.Item
      ref={ref}
      className={cn(
        'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-3 outline-none transition-colors data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
});

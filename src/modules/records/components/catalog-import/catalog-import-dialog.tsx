'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, FileUp, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ModalBody, ModalContent, ModalFooter, ModalHeader, ModalOverlay, ModalPortal, ModalRoot } from '@/components/ui/dialog';
import { errorMessage } from '@/api';
import { useRefreshWorkspace, useWorkspace } from '@/contexts/workspace';
import { autoMap, itemsFromSheet, type ColumnMap } from './core/column-mapping';
import { importRequest, previewImport, runImport, type ImportResult } from './core/catalog-import.service';
import { newKey } from './core/import-values';
import { invoiceCost, withPrice } from './core/pricing';
import { validateItems } from './core/validate-item';
import type {
  CatalogKind, ExistingPolicy, ImportItem, ImportSource, PreviewAction, PricingMethod, SupplierChoice,
} from './core/catalog-import.types';
import { FileStep } from './parts/file-step';
import { ImportStepper } from './parts/import-stepper';
import { MappingStep } from './parts/mapping-step';
import { ResultStep } from './parts/result-step';
import { ReviewStep, type CostOptions } from './parts/review-step';
import { SupplierStep, supplierError } from './parts/supplier-step';

type Step = 'file' | 'mapping' | 'supplier' | 'review' | 'result';

export type CatalogImportDialogProps = {
  /** Kind used for rows without a "Tipo" column; follows the page the import was opened from. */
  defaultKind: CatalogKind;
  onClose: () => void;
};

export function CatalogImportDialog({ defaultKind, onClose }: CatalogImportDialogProps) {
  const { workspace } = useWorkspace();
  const refresh = useRefreshWorkspace();
  const [step, setStep] = useState<Step>('file');
  const [source, setSource] = useState<ImportSource>();
  const [columns, setColumns] = useState<ColumnMap>({});
  const [kind, setKind] = useState<CatalogKind>(defaultKind);
  const [supplier, setSupplier] = useState<SupplierChoice>({ mode: 'none' });
  const [items, setItems] = useState<ImportItem[]>([]);
  const [method, setMethod] = useState<PricingMethod>('markup');
  const [existing, setExisting] = useState<ExistingPolicy>('UPDATE');
  const [costOptions, setCostOptions] = useState<CostOptions>({ includeIpi: true, includeSt: true });
  const [preview, setPreview] = useState<Map<string, PreviewAction>>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ImportResult>();
  // One key per review, so a retry after a network failure does not import twice.
  const [idempotencyKey, setIdempotencyKey] = useState(newKey);

  const steps: Step[] = source?.type === 'sheet' ? ['file', 'mapping', 'supplier', 'review', 'result'] : ['file', 'supplier', 'review', 'result'];
  const labels: Record<Step, string> = { file: 'Arquivo', mapping: 'Colunas', supplier: 'Fornecedor', review: 'Revisão', result: 'Conclusão' };
  const selected = items.filter((item) => item.selected);
  const errors = useMemo(() => validateItems(items.filter((item) => item.selected)), [items]);
  const index = steps.indexOf(step);

  function loaded(next: ImportSource) {
    setSource(next);
    setPreview(undefined);
    setError('');
    if (next.type === 'sheet') {
      setColumns(autoMap(next.headers));
      setSupplier({ mode: 'none' });
      setStep('mapping');
    } else {
      setItems(next.items.map((item) => withPrice({ ...item, costPrice: invoiceCost(item, costOptions) }, method)));
      setSupplier({ mode: 'new', draft: next.supplier });
      setStep('supplier');
    }
  }

  async function review() {
    setBusy(true);
    setError('');
    try {
      const response = await previewImport(importRequest(items, supplier, existing), workspace.id);
      setPreview(new Map(response.items.map((entry) => [items[entry.index].key, entry.action])));
    } catch {
      // The preview only labels rows as new or existing; the review works without it.
      setPreview(undefined);
    } finally {
      setBusy(false);
      setStep('review');
    }
  }

  async function submit() {
    setBusy(true);
    setError('');
    try {
      setResult(await runImport(importRequest(selected, supplier, existing), workspace.id, idempotencyKey));
      setStep('result');
      await refresh();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  function next() {
    setError('');
    if (step === 'mapping') {
      if (columns.name === undefined) {
        setError('Escolha a coluna com o nome dos itens.');
        return;
      }
      if (source?.type === 'sheet') setItems(itemsFromSheet(source, columns, kind).map((item) => withPrice(item, method)));
      setStep('supplier');
      return;
    }
    if (step === 'supplier') {
      const message = supplierError(supplier);
      if (message) {
        setError(message);
        return;
      }
      void review();
    }
  }

  function back() {
    setError('');
    setIdempotencyKey(newKey());
    setStep(steps[Math.max(0, index - 1)]);
  }

  const canSubmit = step === 'review' && selected.length > 0 && errors.size === 0;
  const description: Record<Step, string> = {
    file: 'Traga itens de uma planilha, CSV ou XML de NF-e de compra.',
    mapping: 'Diga qual coluna do arquivo corresponde a cada campo.',
    supplier: 'Vincule os itens a um fornecedor para reconhecer compras futuras.',
    review: 'Confira os itens, defina margens e tributos antes de importar.',
    result: 'Os itens já estão disponíveis no catálogo.',
  };

  return (
    <ModalRoot open onOpenChange={(open) => !open && !busy && onClose()} busy={busy} hasDescription>
      <ModalPortal>
        <ModalOverlay />
        <ModalContent size={step === 'review' ? 'full' : 'xl'} className="max-w-[1280px]">
          <ModalHeader title="Importar itens" subtitle={description[step]} icon={<FileUp />} />
          {step !== 'result' && (
            <div className="border-b border-border bg-modal-chrome">
              <ImportStepper steps={steps.slice(0, -1).map((item) => labels[item])} current={index} />
            </div>
          )}
          <ModalBody className="min-h-[360px]">
            {step === 'file' && <FileStep source={source} onLoaded={loaded} />}
            {step === 'mapping' && source?.type === 'sheet' && (
              <MappingStep source={source} map={columns} onMapChange={setColumns} defaultKind={kind} onDefaultKindChange={setKind} />
            )}
            {step === 'supplier' && source && <SupplierStep source={source} choice={supplier} onChange={setSupplier} />}
            {step === 'review' && (
              <ReviewStep
                items={items} onItemsChange={(next) => { setItems(next); setIdempotencyKey(newKey()); }}
                errors={errors} preview={preview}
                method={method} onMethodChange={setMethod} existing={existing} onExistingChange={setExisting}
                costOptions={costOptions} onCostOptionsChange={setCostOptions}
                hasSupplier={supplier.mode !== 'none'} invoice={source?.type === 'nfe'}
              />
            )}
            {step === 'result' && result && <ResultStep result={result} />}
          </ModalBody>
          <ModalFooter className="justify-between">
            <p role="alert" className="min-w-0 flex-1 text-sm text-danger">
              {error || (step === 'review' && errors.size > 0
                ? `${errors.size} ${errors.size === 1 ? 'item tem' : 'itens têm'} pendências. Corrija ou desmarque para importar.` : '')}
            </p>
            <div className="flex gap-3">
              {step === 'result' ? (
                <Button type="button" onClick={onClose}>Concluir</Button>
              ) : (
                <>
                  {index > 0 ? (
                    <Button type="button" variant="outline" onClick={back} disabled={busy}><ArrowLeft size={16} /> Voltar</Button>
                  ) : (
                    <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                  )}
                  {step === 'review' ? (
                    <Button type="button" onClick={() => void submit()} disabled={!canSubmit || busy}>
                      {busy && <LoaderCircle size={16} className="animate-spin" />}
                      Importar {selected.length} {selected.length === 1 ? 'item' : 'itens'}
                    </Button>
                  ) : step !== 'file' ? (
                    <Button type="button" onClick={next} disabled={busy}>
                      {busy && <LoaderCircle size={16} className="animate-spin" />} Continuar <ArrowRight size={16} />
                    </Button>
                  ) : null}
                </>
              )}
            </div>
          </ModalFooter>
        </ModalContent>
      </ModalPortal>
    </ModalRoot>
  );
}

'use client';

import { useRef, useState } from 'react';
import { Download, FileCode2, FileSpreadsheet, LoaderCircle, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils';
import { NfeReadError, readNfe } from '../core/read-nfe';
import { downloadTemplate, maxFileSize, readSpreadsheet, SpreadsheetReadError } from '../core/read-spreadsheet';
import type { ImportSource } from '../core/catalog-import.types';

const accept = '.xlsx,.xls,.ods,.csv,.txt,.xml';

export function FileStep({ source, onLoaded }: { source?: ImportSource; onLoaded: (source: ImportSource) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load(file: File | undefined) {
    if (!file) return;
    setError('');
    if (file.size > maxFileSize) {
      setError('O arquivo passa de 10 MB.');
      return;
    }
    setLoading(true);
    try {
      onLoaded(/\.xml$/i.test(file.name) ? readNfe(await file.text(), file.name) : await readSpreadsheet(file));
    } catch (reason) {
      setError(reason instanceof NfeReadError || reason instanceof SpreadsheetReadError
        ? reason.message : 'Não foi possível ler o arquivo. Confira o formato.');
    } finally {
      setLoading(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="grid gap-5">
      <label
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => { event.preventDefault(); setDragging(false); void load(event.dataTransfer.files[0]); }}
        className={cn('flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors',
          dragging ? 'border-primary bg-primary/5' : 'border-control-border bg-card hover:border-primary/60 hover:bg-surface-subtle',
          'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring')}
      >
        <input ref={input} type="file" accept={accept} className="sr-only" disabled={loading}
          onChange={(event) => void load(event.target.files?.[0])} />
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
          {loading ? <LoaderCircle size={22} className="animate-spin" /> : <Upload size={22} />}
        </span>
        <span className="text-sm font-semibold">{loading ? 'Lendo arquivo…' : 'Arraste o arquivo aqui ou clique para escolher'}</span>
        <span className="text-xs text-muted-foreground">XLSX, XLS, ODS, CSV ou XML de NF-e · até 1.000 itens e 10 MB</span>
        {source && !loading && (
          <span className="rounded-full bg-success-surface px-3 py-1 text-xs font-medium text-success">
            {source.fileName} carregado · escolha outro para substituir
          </span>
        )}
      </label>
      {error && <p role="alert" className="rounded-xl bg-danger-surface px-4 py-3 text-sm text-danger">{error}</p>}

      <div className="grid gap-3 md:grid-cols-2">
        <article className="flex gap-3 rounded-2xl border border-border bg-card p-4">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary"><FileSpreadsheet size={19} /></span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold">Planilha ou CSV</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              A primeira linha deve ter os nomes das colunas. Você escolhe a correspondência de cada coluna na próxima etapa.
            </p>
            <Button type="button" variant="link" size="small" className="mt-1 h-auto min-h-0 px-0" onClick={() => void downloadTemplate()}>
              <Download size={14} aria-hidden="true" /> Baixar modelo
            </Button>
          </div>
        </article>
        <article className="flex gap-3 rounded-2xl border border-border bg-card p-4">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary"><FileCode2 size={19} /></span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold">XML da NF-e de compra</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              O emitente vira o fornecedor e os itens chegam com código, NCM, CFOP, impostos e custo da nota.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}

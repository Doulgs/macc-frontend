import type { SheetSource } from './catalog-import.types';

export class SpreadsheetReadError extends Error {}

export const maxRows = 1_000;
export const maxFileSize = 10 * 1024 * 1024;

// The CSV delimiter is the separator that appears most often in the first line (Brazilian files use ";").
function delimiter(text: string) {
  const line = text.split(/\r?\n/, 1)[0] ?? '';
  return [';', ',', '\t'].map((candidate) => [candidate, line.split(candidate).length] as const)
    .sort((a, b) => b[1] - a[1])[0][0];
}

// Spreadsheet exports from Brazilian systems are often Windows-1252 instead of UTF-8.
function decode(buffer: ArrayBuffer) {
  const utf8 = new TextDecoder('utf-8').decode(buffer);
  return utf8.includes('�') ? new TextDecoder('windows-1252').decode(buffer) : utf8;
}

const cell = (value: unknown) => value === null || value === undefined ? '' : String(value).trim();

/** Reads the first sheet of an XLSX/XLS/ODS file, or a CSV, as a header row plus data rows. */
export async function readSpreadsheet(file: File): Promise<SheetSource> {
  // SheetJS is large; it loads only when the user picks a spreadsheet.
  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const csv = /\.csv$|\.txt$/i.test(file.name) || file.type === 'text/csv';
  const workbook = csv
    ? (() => {
        const text = decode(buffer);
        return XLSX.read(text, { type: 'string', FS: delimiter(text), raw: true });
      })()
    : XLSX.read(buffer, { type: 'array', cellDates: false });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new SpreadsheetReadError('A planilha está vazia.');
  // Numbers stay as numbers (raw), so "1234.5" is not reformatted by the file locale.
  const table = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: '', blankrows: false });
  const [headerRow, ...dataRows] = table;
  const headers = (headerRow ?? []).map(cell);
  if (!headers.some(Boolean)) throw new SpreadsheetReadError('A primeira linha deve conter os nomes das colunas.');
  const rows = dataRows.map((row) => headers.map((_, index) => cell(row[index]))).filter((row) => row.some(Boolean));
  if (!rows.length) throw new SpreadsheetReadError('A planilha não possui linhas de itens.');
  if (rows.length > maxRows) throw new SpreadsheetReadError(`Importe até ${maxRows} itens por vez. O arquivo tem ${rows.length}.`);
  return { type: 'sheet', fileName: file.name, headers, rows };
}

/** Downloads a template with every supported column and two sample rows. */
export async function downloadTemplate() {
  const XLSX = await import('xlsx');
  const sheet = XLSX.utils.aoa_to_sheet([
    ['Nome', 'Tipo', 'SKU', 'Unidade', 'Código de barras', 'Código no fornecedor', 'Custo', 'Margem (%)',
      'Preço de venda', 'NCM', 'CEST', 'CFOP', 'Origem', 'ICMS (%)', 'IPI (%)', 'PIS (%)', 'COFINS (%)', 'ISS (%)'],
    ['Cabo HDMI 2m', 'Produto', 'CAB-HDMI-2', 'UN', '7891234567895', 'HD200', 18.5, 60, '', '85444200', '',
      '5102', 0, 18, 0, 1.65, 7.6, ''],
    ['Instalação técnica', 'Serviço', 'SRV-INST', 'H', '', '', 80, 50, '', '', '', '', '', '', '', 0.65, 3, 5],
  ]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Itens');
  XLSX.writeFile(workbook, 'modelo-importacao-itens.xlsx');
}

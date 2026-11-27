import type { ChartDataProps } from '../core/chart-data-types';
export function ChartDataTable({ columns, rows }: ChartDataProps) {
  return (
    <div className="mt-3 max-h-64 overflow-auto rounded-lg border border-border">
      <table className="w-full border-collapse text-left text-xs">
        <caption className="sr-only">Dados completos do gráfico</caption>
        <thead className="sticky top-0 bg-surface-subtle">
          <tr>
            {columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                className={index ? 'px-3 py-2 text-right font-medium' : 'px-3 py-2 font-medium'}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-border">
              {row.map((value, col) => (
                <td
                  key={col}
                  className={
                    col
                      ? 'px-3 py-2 text-right whitespace-nowrap tabular-nums text-foreground'
                      : 'px-3 py-2'
                  }
                >
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

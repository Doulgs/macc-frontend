import { ChartDataRoot } from './core/chart-data-root';
import { ChartDataTrigger } from './parts/chart-data-trigger';
import { ChartDataTable } from './parts/chart-data-table';
export const ChartDataDisclosure = Object.assign(ChartDataRoot, {
  Root: ChartDataRoot,
  Trigger: ChartDataTrigger,
  Table: ChartDataTable,
});
export { ChartData } from './integrations/legacy-chart-data';

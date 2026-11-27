export function isCivilDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(value + 'T12:00:00Z');
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
}
export function shiftDate(value: string, days: number) {
  const day = new Date(value + 'T12:00:00Z');
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}
export function monthDays(month: string) {
  const date = new Date(month + '-01T12:00:00Z');
  const start = date.getUTCDay();
  const days = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  return [
    ...Array.from({ length: start }, () => null),
    ...Array.from({ length: days }, (_, index) => month + '-' + String(index + 1).padStart(2, '0')),
  ];
}
export function shiftMonth(month: string, delta: number) {
  const day = new Date(month + '-01T12:00:00Z');
  day.setUTCMonth(day.getUTCMonth() + delta);
  return day.toISOString().slice(0, 7);
}
export function validDateRange(start: string, end: string, maxDays = 366) {
  return (
    isCivilDate(start) &&
    isCivilDate(end) &&
    start <= end &&
    (Date.parse(end) - Date.parse(start)) / 86400000 < maxDays
  );
}
export function formatCivilDate(value: string) {
  return isCivilDate(value) ? value.split('-').reverse().join('/') : 'Selecionar';
}

export const encodeSelectValue = (value: string) => 'option:' + value;
export const decodeSelectValue = (value: string) =>
  value.startsWith('option:') ? value.slice(7) : value;

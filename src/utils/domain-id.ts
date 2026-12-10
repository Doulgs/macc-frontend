export function isDomainId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9A-F]{32}$/.test(value);
}

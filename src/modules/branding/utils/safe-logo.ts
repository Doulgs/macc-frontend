export function safeLogo(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {
    if (/^\/brand\/[a-z0-9._-]+$/i.test(value)) return value;
  }
  return undefined;
}

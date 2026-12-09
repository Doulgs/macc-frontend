export function grantConfig(grant: string, signal?: AbortSignal) {
  return { headers: { 'X-Almach-Platform-Grant': grant }, signal };
}

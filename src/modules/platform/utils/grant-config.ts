export function grantConfig(grant: string, signal?: AbortSignal) {
  return { headers: { 'X-MACC-Platform-Grant': grant }, signal };
}

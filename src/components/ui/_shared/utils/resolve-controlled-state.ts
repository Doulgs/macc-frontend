export function resolveControlledState<T>(controlled: T | undefined, fallback: T): T {
  return controlled !== undefined ? controlled : fallback;
}

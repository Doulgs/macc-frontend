export function scopedQueryKey(
  accountId: string,
  workspaceId: string,
  userId: string,
  path: string,
  params?: object,
) {
  return ['scope', accountId, workspaceId, userId, path, params] as const;
}

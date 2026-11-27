export function scopedQueryKey(
  accountId: string,
  companyId: string,
  userId: string,
  path: string,
  params?: object,
) {
  return ['scope', accountId, companyId, userId, path, params] as const;
}

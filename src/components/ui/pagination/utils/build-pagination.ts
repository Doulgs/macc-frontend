export function buildPagination(totalItems: number, page: number, pageSize: number, range = 5) {
  const count = Number.isFinite(totalItems) ? Math.max(0, Math.floor(totalItems)) : 0;
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 25;
  const totalPages = Math.max(1, Math.ceil(count / size));
  const currentPage = Math.min(
    totalPages,
    Math.max(1, Number.isFinite(page) ? Math.floor(page) : 1),
  );
  const windowSize = Math.min(7, Math.max(1, Math.floor(range) || 5));
  const firstPage = Math.max(
    1,
    Math.min(currentPage - Math.floor(windowSize / 2), totalPages - windowSize + 1),
  );
  const lastPage = Math.min(totalPages, firstPage + windowSize - 1);
  return {
    count,
    pageSize: size,
    currentPage,
    totalPages,
    pages: Array.from({ length: lastPage - firstPage + 1 }, (_, index) => firstPage + index),
    firstResult: count ? (currentPage - 1) * size + 1 : 0,
    lastResult: Math.min(count, currentPage * size),
    hasPrevious: currentPage > 1,
    hasNext: currentPage < totalPages,
  };
}

'use client';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePaginationContext } from '../core/pagination-context';
export function PaginationNavigation() {
  const { currentPage, totalPages, pages, hasPrevious, hasNext, goToPage, disabled } =
    usePaginationContext();
  return (
    <nav
      aria-label="Paginação"
      className="flex min-w-0 flex-wrap items-center justify-center gap-1"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Primeira página"
        disabled={disabled || !hasPrevious}
        onClick={() => goToPage(1)}
      >
        <ChevronsLeft size={17} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Página anterior"
        disabled={disabled || !hasPrevious}
        onClick={() => goToPage(currentPage - 1)}
      >
        <ChevronLeft size={17} />
      </Button>
      <div className="flex items-center gap-1 border-x border-border/50 px-1">
        {pages.map((page) => (
          <Button
            key={page}
            type="button"
            variant={page === currentPage ? 'primary' : 'ghost'}
            size="icon"
            aria-label={`Página ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
            disabled={disabled}
            onClick={() => goToPage(page)}
          >
            {page}
          </Button>
        ))}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Próxima página"
        disabled={disabled || !hasNext}
        onClick={() => goToPage(currentPage + 1)}
      >
        <ChevronRight size={17} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Última página"
        disabled={disabled || !hasNext}
        onClick={() => goToPage(totalPages)}
      >
        <ChevronsRight size={17} />
      </Button>
    </nav>
  );
}

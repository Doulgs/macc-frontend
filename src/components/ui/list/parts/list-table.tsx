import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ListTable({ className, ...props }: ComponentPropsWithoutRef<'table'>) {
  return (
    <table
      className={cn(
        'entity-table w-full min-w-[640px] border-collapse text-left text-sm [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10 [&_thead]:bg-card [&_th]:h-14 [&_th]:bg-transparent [&_th]:px-3 [&_th]:py-4 [&_th]:text-[11px] [&_th]:font-semibold [&_th]:tracking-[.1em] [&_th]:text-muted-foreground [&_th]:uppercase [&_td]:px-3 [&_td]:py-5 [&_td]:leading-6 [&_td]:align-middle [&_td:first-child]:font-medium [&_td_small]:block [&_td_small]:text-xs [&_td_small]:font-normal [&_td_small]:text-muted-foreground [&_a]:font-medium [&_a:hover]:underline',
        className,
      )}
      {...props}
    />
  );
}

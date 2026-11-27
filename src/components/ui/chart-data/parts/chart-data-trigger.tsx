import type { ComponentPropsWithoutRef } from 'react';
export function ChartDataTrigger(props: ComponentPropsWithoutRef<'summary'>) {
  return (
    <summary
      className="w-fit cursor-pointer rounded-sm py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      {...props}
    />
  );
}

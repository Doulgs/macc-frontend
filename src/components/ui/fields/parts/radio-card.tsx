'use client';
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { RadioGroup } from 'radix-ui';
import { Check } from 'lucide-react';
import { cn } from '@/utils';
export const RadioCardGroup = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof RadioGroup.Root>
>(function RadioCardGroup({ className, ...props }, ref) {
  return (
    <RadioGroup.Root
      ref={ref}
      className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2', className)}
      {...props}
    />
  );
});
export function RadioCard({
  title,
  description,
  icon,
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<typeof RadioGroup.Item>, 'title'> & {
  title: string;
  description?: string;
  icon?: ReactNode;
}) {
  const id = useId();
  return (
    <RadioGroup.Item
      aria-labelledby={id}
      aria-describedby={description ? id + '-description' : undefined}
      className={cn(
        'group/radio relative min-w-0 rounded-2xl border-0 bg-card p-4 text-left shadow-card transition-colors hover:bg-surface-subtle data-[state=checked]:bg-accent motion-reduce:transition-none',
        className,
      )}
      {...props}
    >
      <span className="flex items-center gap-3 pr-5">
        {icon && (
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary group-data-[state=checked]/radio:bg-primary group-data-[state=checked]/radio:text-primary-foreground [&_svg]:size-5">
            {icon}
          </span>
        )}
        <span id={id} className="text-sm leading-5 font-semibold text-foreground">
          {title}
        </span>
      </span>
      {description && (
        <span
          id={id + '-description'}
          className="mt-3 block text-xs leading-5 text-muted-foreground"
        >
          {description}
        </span>
      )}
      <RadioGroup.Indicator className="absolute top-4 right-3 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
        <Check size={13} />
      </RadioGroup.Indicator>
    </RadioGroup.Item>
  );
}

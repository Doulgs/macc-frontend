import { cva } from 'class-variance-authority';

const neutralSurface =
  'bg-button-background! text-button-foreground! [&:hover:not(:disabled):not([aria-disabled=true])]:bg-button-hover! [&:hover:not(:disabled):not([aria-disabled=true])]:text-button-hover-foreground!';
export const buttonVariants = cva(
  'button relative inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-xl border-0! px-4 py-2 text-sm leading-5 font-medium whitespace-nowrap select-none transition-[background-color,color,opacity,transform] duration-150 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100',
  {
    variants: {
      variant: {
        primary:
          'button-primary bg-primary! text-primary-foreground! [&:hover:not(:disabled):not([aria-disabled=true])]:bg-primary-hover! [&:hover:not(:disabled):not([aria-disabled=true])]:text-primary-foreground!',
        secondary: neutralSurface,
        outline: `button-outline ${neutralSurface}`,
        ghost: `button-ghost ${neutralSurface}`,
        danger: `button-danger ${neutralSurface}`,
        destructive: `button-danger ${neutralSurface}`,
        link: `min-h-0 border-0 px-2 py-1 underline-offset-4 hover:underline ${neutralSurface}`,
      },
      size: {
        default: '',
        md: '',
        small: 'button-small min-h-8 px-3 py-1.5 text-xs',
        sm: 'min-h-8 px-3 py-1.5 text-xs',
        icon: 'button-icon size-10 min-h-10 shrink-0 p-0',
        lg: 'min-h-12 px-5 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
);

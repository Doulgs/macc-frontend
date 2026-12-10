export const modalSizeClasses = {
  sm: 'w-[360px]',
  md: 'w-[480px]',
  lg: 'w-[640px]',
  xl: 'w-[960px]',
  full: 'w-[calc(100vw-24px)]',
} as const;
export const modalContentClass =
  'dialog-content group/modal pointer-events-auto flex max-h-[calc(100dvh-32px)] min-h-0 max-w-full flex-col overflow-hidden rounded-[1.4rem] border border-border bg-modal-chrome text-foreground shadow-dialog outline-none';
export const modalBodyClass =
  'dialog-body min-h-0 flex-1 overflow-y-auto overscroll-contain bg-modal-body px-5 py-6 sm:px-6';
export const modalFooterClass =
  'dialog-actions flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-border bg-modal-chrome px-5 py-4 sm:px-6 [&_.button-outline]:border-transparent [&_.button-outline]:bg-transparent [&_.button-outline]:text-muted-foreground [&_.button-outline:hover]:bg-muted';

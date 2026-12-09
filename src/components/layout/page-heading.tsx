export function PageHeading({
  eyebrow,
  title,
  actions,
}: {
  eyebrow?: string;
  title: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="page-heading mb-6 flex shrink-0 flex-col items-start justify-between gap-4 xl:flex-row xl:items-center">
      <div className="min-w-0">
        {eyebrow && (
          <p className="eyebrow mb-1 text-xs leading-5 font-medium tracking-normal normal-case text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[clamp(1.75rem,2.4vw,2rem)] leading-[1.2] font-semibold tracking-[-.035em]">
          {title}
        </h1>
      </div>
      {actions && (
        <div className="page-actions flex w-full flex-wrap items-center gap-2 xl:w-auto">
          {actions}
        </div>
      )}
    </div>
  );
}

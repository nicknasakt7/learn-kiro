import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: string;
  title?: string;
  text: string;
  children?: ReactNode;
}

export function EmptyState({ icon, title, text, children }: EmptyStateProps) {
  return (
    <div className="border-border-strong bg-card grid justify-items-center gap-2 rounded-xl border-[length:var(--ds-border-width)] border-dashed p-6 text-center">
      {icon ? (
        <div className="text-4xl" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      {title ? <h2 className="text-lg font-bold">{title}</h2> : null}
      <p className="text-muted-foreground m-0">{text}</p>
      {children}
    </div>
  );
}

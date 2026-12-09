import type { ReactNode } from 'react';

/** คอลัมน์เดียวกว้างสูงสุด 480px อยู่กลางจอ (NFR1, --ds-container) */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background relative mx-auto flex min-h-screen w-full max-w-[var(--ds-container)] flex-col">
      {children}
    </div>
  );
}

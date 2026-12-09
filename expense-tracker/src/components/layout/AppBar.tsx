import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AppBarProps {
  title: string;
  onBack?: () => void;
  action?: ReactNode;
}

export function AppBar({ title, onBack, action }: AppBarProps) {
  return (
    <header className="bg-card sticky top-0 z-10 flex min-h-14 items-center gap-2 px-3 py-2 shadow-[0_1px_0_var(--ds-border)]">
      {onBack ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 shrink-0"
          aria-label="ย้อนกลับ"
          onClick={onBack}
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
        </Button>
      ) : null}
      <h1 tabIndex={-1} className="min-w-0 flex-1 truncate text-lg font-bold outline-none">
        {title}
      </h1>
      {action}
    </header>
  );
}

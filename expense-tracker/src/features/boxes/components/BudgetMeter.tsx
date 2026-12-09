import { budgetStatus } from '@/domain/queries';
import type { Satang } from '@/domain/types';
import { Progress } from '@/components/ui/progress';
import { formatAmount } from '@/lib/format';
import { cn } from '@/lib/utils';

interface BudgetMeterProps {
  spent: Satang;
  budget: Satang;
}

const INDICATOR = {
  under: '[&>[data-slot=progress-indicator]]:bg-primary',
  full: '[&>[data-slot=progress-indicator]]:bg-warning',
  over: '[&>[data-slot=progress-indicator]]:bg-destructive',
} as const;

/** ใช้ไปวันนี้เทียบงบ แสดงสถานะด้วยข้อความและแถบ ไม่ใช้สีอย่างเดียว (BR3.4, WCAG 1.4.1) */
export function BudgetMeter({ spent, budget }: BudgetMeterProps) {
  const status = budgetStatus(spent, budget);
  const percent = Math.min(100, Math.round((spent / budget) * 100));
  return (
    <div className="grid gap-1 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span>
          ใช้ไปวันนี้ <span className="tabular-nums">{formatAmount(spent)}</span> / งบ{' '}
          <span className="tabular-nums">{formatAmount(budget)}</span>
        </span>
        {status === 'over' ? (
          <span className="bg-destructive-soft text-destructive rounded-sm px-2 py-0.5 text-xs font-bold whitespace-nowrap">
            ⚠ เกินงบ {formatAmount(spent - budget)}
          </span>
        ) : null}
        {status === 'full' ? (
          <span className="bg-warning-soft text-warning rounded-sm px-2 py-0.5 text-xs font-bold whitespace-nowrap">
            ครบงบแล้ว
          </span>
        ) : null}
      </div>
      <Progress
        value={percent}
        aria-label={`ใช้ไป ${percent} เปอร์เซ็นต์ของงบวันนี้`}
        className={cn('h-2 bg-muted', INDICATOR[status])}
      />
    </div>
  );
}

import { effectOf } from '@/domain/queries';
import type { Entry, Wallet } from '@/domain/types';
import { formatAmount, formatWhen } from '@/lib/format';
import { cn } from '@/lib/utils';
import { counterpartLabel, kindLabel } from '../entry-label';

interface EntryRowProps {
  entry: Entry;
  wallet: Wallet;
  now: Date;
  onOpen: (entryId: number) => void;
}

/** หนึ่งรายการในกล่อง แสดง + หรือ - ตามผลของชนิด (BR4.4, WCAG 1.4.1) */
export function EntryRow({ entry, wallet, now, onOpen }: EntryRowProps) {
  const positive = effectOf(entry.kind) > 0;
  const details = [entry.note, counterpartLabel(entry)].filter(Boolean).join(' · ');
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(entry.id)}
        className="hover:bg-muted flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-medium">
            {kindLabel(entry, wallet)}
            {details ? ` · ${details}` : ''}
          </span>
          <span className="text-muted-foreground block text-sm">{formatWhen(entry.at, now)}</span>
        </span>
        <strong className={cn('tabular-nums', positive ? 'text-success' : 'text-destructive')}>
          {positive ? '+' : '-'}
          {formatAmount(entry.amount)}
        </strong>
      </button>
    </li>
  );
}

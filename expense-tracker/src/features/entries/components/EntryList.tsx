import { entriesOfBox } from '@/domain/queries';
import type { Wallet } from '@/domain/types';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/EmptyState';
import { EntryRow } from './EntryRow';

interface EntryListProps {
  wallet: Wallet;
  boxId: number;
  now: Date;
  onOpen: (entryId: number) => void;
}

export function EntryList({ wallet, boxId, now, onOpen }: EntryListProps) {
  const entries = entriesOfBox(wallet, boxId);
  if (entries.length === 0) return <EmptyState text="ยังไม่มีรายการในกล่องนี้" />;
  return (
    <Card className="divide-border gap-0 divide-y overflow-hidden p-0">
      <ul className="m-0 list-none p-0">
        {entries.map((entry) => (
          <EntryRow key={entry.id} entry={entry} wallet={wallet} now={now} onOpen={onOpen} />
        ))}
      </ul>
    </Card>
  );
}

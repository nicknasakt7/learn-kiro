import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { notifySaved } from '@/lib/notify';
import type { Navigate } from '@/app/router';
import { BottomBar } from '@/components/layout/BottomBar';
import { Screen } from '@/components/layout/Screen';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { deleteBox } from '@/domain/commands';
import { boxBalance, canTransfer, entriesOfBox, findBox, spentToday } from '@/domain/queries';
import { BOX_TYPE_LABEL } from '@/domain/types';
import { EntryList } from '@/features/entries/components/EntryList';
import { useWallet } from '@/hooks/use-wallet';
import { formatAmount, formatBaht } from '@/lib/format';
import { BudgetMeter } from '../components/BudgetMeter';

interface BoxDetailScreenProps {
  boxId: number;
  navigate: Navigate;
  openMove: (fromId?: number, toId?: number) => void;
}

/** S3 รายละเอียดกล่อง: ยอด งบวันนี้ รายการ และปุ่มลบกล่อง (WF5) */
export function BoxDetailScreen({ boxId, navigate, openMove }: BoxDetailScreenProps) {
  const { wallet, run } = useWallet();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const box = findBox(wallet, boxId);

  useEffect(() => {
    if (!box) navigate({ name: 'home' });
  }, [box, navigate]);
  if (!box) return null;

  const now = new Date();
  const balance = boxBalance(wallet, box.id);
  const isDebt = box.type === 'debt';

  const remove = () => {
    const result = run((w) => deleteBox(w, box.id));
    setConfirmDelete(false);
    if (result.error) return toast.error(result.error.message);
    notifySaved(result.persisted, `ลบกล่อง ${box.name} แล้ว`);
    navigate({ name: 'home' });
  };

  return (
    <Screen
      title={box.name}
      onBack={() => navigate({ name: 'home' })}
      action={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => navigate({ name: 'boxForm', boxId: box.id })}
        >
          แก้ไข
        </Button>
      }
      bottom={
        <BottomBar>
          <Button type="button" onClick={() => navigate({ name: 'record', boxId: box.id })}>
            + บันทึกรายการ
          </Button>
          {canTransfer(wallet) && !isDebt ? (
            <Button type="button" variant="outline" onClick={() => openMove(box.id)}>
              ย้ายเงิน
            </Button>
          ) : null}
        </BottomBar>
      }
    >
      <Card className="from-primary to-primary-strong text-primary-foreground shadow-raised bg-linear-to-br px-4">
        <div>
          <span className="rounded-sm bg-white/20 px-2 py-0.5 text-xs font-bold">
            {BOX_TYPE_LABEL[box.type]}
          </span>
        </div>
        <div className="text-sm text-white/85">{isDebt ? 'หนี้คงเหลือ' : 'ยอดคงเหลือ'}</div>
        <div className="-mt-3 text-3xl font-bold tabular-nums" aria-label={formatBaht(balance)}>
          {formatAmount(balance)}
        </div>
      </Card>

      {box.type === 'daily' && box.dailyBudget ? (
        <Card className="border-l-box-daily border-l-4 px-4">
          <BudgetMeter spent={spentToday(wallet, box.id, now)} budget={box.dailyBudget} />
        </Card>
      ) : null}

      <div className="mt-2 flex items-baseline justify-between">
        <h2 className="text-base font-bold">รายการล่าสุด</h2>
        {entriesOfBox(wallet, box.id).length > 0 ? (
          <span className="text-muted-foreground text-sm">แตะรายการเพื่อแก้ไขหรือลบ</span>
        ) : null}
      </div>
      <EntryList
        wallet={wallet}
        boxId={box.id}
        now={now}
        onOpen={(entryId) => navigate({ name: 'entryEdit', entryId })}
      />

      <Button
        type="button"
        variant="ghost"
        className="text-destructive"
        onClick={() => setConfirmDelete(true)}
      >
        ลบกล่อง
      </Button>

      <ConfirmDialog
        open={confirmDelete}
        title={`ลบกล่อง "${box.name}"?`}
        body={`ยอด ${formatBaht(balance)} และ ${entriesOfBox(wallet, box.id).length} รายการจะหายไป รายการย้ายเงินในกล่องอื่นยังอยู่`}
        okLabel="ลบกล่อง"
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}

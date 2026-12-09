import { useRef, useState, type FormEvent } from 'react';
import { Info, TriangleAlert } from 'lucide-react';
import { notifySaved } from '@/lib/notify';
import { MoneyInput } from '@/components/shared/MoneyInput';
import { OptionSelect } from '@/components/shared/OptionSelect';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { moveMoney } from '@/domain/commands';
import { MSG } from '@/domain/errors';
import { parseMoney } from '@/domain/money';
import { balances, findBox, sortedBoxes } from '@/domain/queries';
import { useFocusFirstInvalid } from '@/hooks/use-focus-first-invalid';
import { useWallet } from '@/hooks/use-wallet';
import { formatAmount, formatBaht } from '@/lib/format';

interface MoveSheetProps {
  fromId?: number;
  toId?: number;
  onClose: () => void;
}

/** S5 ย้ายเงินระหว่างกล่อง: แผ่นเลื่อนขึ้นจากล่าง (WF3, BR6) */
export function MoveSheet({ fromId, toId, onClose }: MoveSheetProps) {
  const { wallet, run } = useWallet();
  const boxes = sortedBoxes(wallet);
  const all = balances(wallet);

  const [from, setFrom] = useState<number>(
    fromId ?? boxes.find((b) => b.type !== 'debt')?.id ?? boxes[0]?.id ?? 0,
  );
  const [to, setTo] = useState<number>(
    toId ?? boxes.find((b) => b.id !== (fromId ?? from))?.id ?? 0,
  );
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const bodyRef = useRef<HTMLFormElement>(null);
  useFocusFirstInvalid(bodyRef, errors);

  const fromBox = findBox(wallet, from);
  const toBox = findBox(wallet, to);
  const fromIsDebt = fromBox?.type === 'debt';

  const changeFrom = (value: string) => {
    const next = Number(value);
    setFrom(next);
    if (next === to) setTo(boxes.find((b) => b.id !== next)?.id ?? 0);
    setErrors({});
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = run((w) => moveMoney(w, { fromId: from, toId: to, amount }));
    if (result.error) return setErrors({ [result.error.field]: result.error.message });
    const moved = parseMoney(amount).ok ?? 0;
    onClose();
    notifySaved(result.persisted, `ย้าย ${formatBaht(moved)} ไป ${toBox?.name ?? ''} แล้ว`);
  };

  return (
    <Drawer open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DrawerContent className="mx-auto w-full max-w-[var(--ds-container)] overflow-y-auto rounded-t-2xl">
        <DrawerHeader className="text-left">
          <DrawerTitle className="text-lg font-bold">ย้ายเงินระหว่างกล่อง</DrawerTitle>
          <DrawerDescription>เลือกกล่องต้นทางและปลายทาง แล้วใส่จำนวนเงิน</DrawerDescription>
        </DrawerHeader>
        <form ref={bodyRef} noValidate onSubmit={submit} className="grid gap-4 px-4 pb-6">
          {fromIsDebt ? (
            <Alert variant="destructive" className="bg-destructive-soft">
              <TriangleAlert aria-hidden="true" />
              <AlertDescription className="text-destructive">
                {MSG.fromDebt} เลือกกล่องต้นทางใหม่
              </AlertDescription>
            </Alert>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <OptionSelect
              id="move-from"
              label="จากกล่อง"
              value={String(from)}
              onChange={changeFrom}
              error={errors.from}
              options={boxes.map((b) => ({
                value: String(b.id),
                label: `${b.name} (${formatAmount(all[b.id])})`,
              }))}
            />
            <OptionSelect
              id="move-to"
              label="ไปกล่อง"
              value={String(to)}
              onChange={(v) => {
                setTo(Number(v));
                setErrors({});
              }}
              error={errors.to}
              options={boxes
                .filter((b) => b.id !== from)
                .map((b) => ({ value: String(b.id), label: `${b.name} (${formatAmount(all[b.id])})` }))}
            />
          </div>

          {toBox?.type === 'debt' ? (
            <Alert className="bg-info-soft text-info border-info/40" role="note">
              <Info aria-hidden="true" />
              <AlertDescription className="text-info">
                ย้ายเข้ากล่องหนี้สิน = นำเงินไปจ่ายหนี้ (หนี้คงเหลือ {formatBaht(all[toBox.id])})
              </AlertDescription>
            </Alert>
          ) : null}

          <MoneyInput
            id="move-amount"
            label="จำนวนเงิน (บาท)"
            autoFocus
            value={amount}
            onChange={setAmount}
            error={errors.amount}
          />

          <div className="flex gap-2 *:flex-1">
            <Button type="button" variant="outline" onClick={onClose}>
              ยกเลิก
            </Button>
            <Button type="submit" disabled={fromIsDebt}>
              ย้ายเงิน
            </Button>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}

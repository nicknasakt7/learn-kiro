import { useEffect, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { notifySaved } from '@/lib/notify';
import type { Navigate } from '@/app/router';
import { Screen } from '@/components/layout/Screen';
import { Field } from '@/components/shared/Field';
import { MoneyInput } from '@/components/shared/MoneyInput';
import { OptionSelect } from '@/components/shared/OptionSelect';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { NOTE_MAX, kindsFor, recordEntry, type RecordKind } from '@/domain/commands';
import { overBudgetWarning } from '@/domain/errors';
import { balances, findBox, sortedBoxes, spentToday } from '@/domain/queries';
import { useFocusFirstInvalid } from '@/hooks/use-focus-first-invalid';
import { useWallet } from '@/hooks/use-wallet';
import { formatAmount } from '@/lib/format';
import { KindToggle } from '../components/KindToggle';
import { SourceSelect } from '../components/SourceSelect';

interface EntryFormScreenProps {
  /** ส่งมา = กล่องถูกเลือกไว้แล้ว (เปิดจาก S3) ไม่ส่ง = เลือกกล่องเอง (เปิดจาก S1) */
  boxId?: number;
  navigate: Navigate;
}

/** S4 บันทึกรายการ (WF2) */
export function EntryFormScreen({ boxId: fixedBoxId, navigate }: EntryFormScreenProps) {
  const { wallet, run } = useWallet();
  const fixedBox = fixedBoxId === undefined ? undefined : findBox(wallet, fixedBoxId);
  const boxes = sortedBoxes(wallet);

  const [chosenId, setChosenId] = useState<number>(fixedBox?.id ?? boxes[0]?.id ?? 0);
  const [kind, setKind] = useState<RecordKind | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [source, setSource] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const busy = useRef(false);
  useFocusFirstInvalid(formRef, errors);

  const box = fixedBox ?? findBox(wallet, chosenId);
  const missing = !box || (fixedBoxId !== undefined && !fixedBox);
  useEffect(() => {
    if (missing) navigate({ name: 'home' });
  }, [missing, navigate]);
  if (!box || missing) return null;

  const kinds = kindsFor(box.type);
  const activeKind = kind && kinds.includes(kind) ? kind : kinds[0];
  const all = balances(wallet);
  const back = () =>
    fixedBox ? navigate({ name: 'detail', boxId: fixedBox.id }) : navigate({ name: 'home' });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy.current) return; // BR4.5: หนึ่งการกดได้รายการเดียว
    busy.current = true;
    const result = run((w) =>
      recordEntry(w, { boxId: box.id, kind: activeKind, amount, note, source }),
    );
    if (result.error) {
      busy.current = false;
      setErrors({ [result.error.field]: result.error.message });
      return;
    }
    notifySaved(result.persisted, 'บันทึกแล้ว');
    // BR3.5: เตือนทันทีเมื่อรายการนี้ทำให้ใช้ไปวันนี้เกินงบ
    if (activeKind === 'spend' && box.dailyBudget) {
      const over = spentToday(result.ok, box.id, new Date()) - box.dailyBudget;
      if (over > 0) setTimeout(() => toast.warning(overBudgetWarning(over)), 400);
    }
    navigate({ name: 'detail', boxId: box.id });
  };

  return (
    <Screen title="บันทึกรายการ" onBack={back}>
      <Card className="gap-4 px-4">
        <form ref={formRef} noValidate onSubmit={submit} className="grid gap-4">
          {fixedBox ? (
            <Field id="box" label="กล่อง">
              <Input id="box" readOnly value={fixedBox.name} />
            </Field>
          ) : (
            <OptionSelect
              id="box"
              label="กล่อง"
              value={String(box.id)}
              options={boxes.map((b) => ({
                value: String(b.id),
                label: `${b.name} (${formatAmount(all[b.id])})`,
              }))}
              onChange={(v) => {
                setChosenId(Number(v));
                setSource('');
                setErrors({});
              }}
            />
          )}

          <KindToggle kinds={kinds} value={activeKind} onChange={setKind} />

          {activeKind === 'debtPayment' ? (
            <SourceSelect
              boxes={boxes.filter((b) => b.type !== 'debt')}
              balances={all}
              value={source}
              onChange={setSource}
              error={errors.source}
            />
          ) : null}

          <MoneyInput
            id="amount"
            label="จำนวนเงิน (บาท)"
            autoFocus
            value={amount}
            onChange={setAmount}
            error={errors.amount}
          />

          <Field id="note" label="บันทึกช่วยจำ" optional>
            <Input
              id="note"
              maxLength={NOTE_MAX}
              autoComplete="off"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>

          <div className="flex gap-2 *:flex-1">
            <Button type="button" variant="outline" onClick={back}>
              ยกเลิก
            </Button>
            <Button type="submit">บันทึก</Button>
          </div>
        </form>
      </Card>
    </Screen>
  );
}

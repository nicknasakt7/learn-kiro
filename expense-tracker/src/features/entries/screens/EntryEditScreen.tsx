import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Info, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { notifySaved } from '@/lib/notify';
import type { Navigate } from '@/app/router';
import { Screen } from '@/components/layout/Screen';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Field } from '@/components/shared/Field';
import { MoneyInput } from '@/components/shared/MoneyInput';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { NOTE_MAX, deleteEntry, editEntry } from '@/domain/commands';
import { findBox, findEntry } from '@/domain/queries';
import { useFocusFirstInvalid } from '@/hooks/use-focus-first-invalid';
import { useWallet } from '@/hooks/use-wallet';
import { formatBaht, formatWhen, satangToInput } from '@/lib/format';
import { counterpartLabel, kindLabel } from '../entry-label';

interface EntryEditScreenProps {
  entryId: number;
  navigate: Navigate;
}

/** S4 แก้ไขหรือลบรายการ (WF6) */
export function EntryEditScreen({ entryId, navigate }: EntryEditScreenProps) {
  const { wallet, run } = useWallet();
  const entry = findEntry(wallet, entryId);
  const [amount, setAmount] = useState(entry ? satangToInput(entry.amount) : '');
  const [note, setNote] = useState(entry?.note ?? '');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstInvalid(formRef, errors);

  const missing = !entry;
  useEffect(() => {
    if (missing) navigate({ name: 'home' });
  }, [missing, navigate]);
  if (!entry) return null;

  const box = findBox(wallet, entry.boxId);
  const pair = entry.pairId === null ? undefined : findEntry(wallet, entry.pairId);
  const pairBox = pair ? findBox(wallet, pair.boxId) : undefined;
  const back = () => navigate({ name: 'detail', boxId: entry.boxId });
  const label = kindLabel(entry, wallet);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = run((w) => editEntry(w, { entryId: entry.id, amount, note }));
    if (result.error) return setErrors({ [result.error.field]: result.error.message });
    notifySaved(result.persisted, 'บันทึกแล้ว');
    back();
  };

  const remove = () => {
    const result = run((w) => deleteEntry(w, entry.id));
    setConfirmDelete(false);
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    notifySaved(result.persisted, 'ลบรายการแล้ว');
    back();
  };

  return (
    <Screen title="แก้ไขรายการ" onBack={back}>
      <p className="m-0">
        <span className="bg-primary-soft text-primary-strong rounded-sm px-2 py-0.5 text-xs font-bold">
          {label}
        </span>{' '}
        <span className="text-muted-foreground">
          {box?.name} · {formatWhen(entry.at, new Date())}
        </span>
      </p>

      {pair ? (
        <Alert className="bg-info-soft text-info border-info/40" role="note">
          <Info aria-hidden="true" />
          <AlertDescription className="text-info">
            รายการนี้คู่กับกล่อง {pairBox?.name ?? ''} แก้หรือลบแล้วจะเปลี่ยนทั้งสองฝั่ง
          </AlertDescription>
        </Alert>
      ) : entry.counterpartDeleted ? (
        <Alert className="bg-warning-soft text-warning border-warning/40" role="note">
          <TriangleAlert aria-hidden="true" />
          <AlertDescription className="text-warning">
            คู่ของรายการนี้อยู่ใน{counterpartLabel(entry)} แก้หรือลบแล้วจะเปลี่ยนเฉพาะกล่องนี้
          </AlertDescription>
        </Alert>
      ) : null}

      <Card className="gap-4 px-4">
        <form ref={formRef} noValidate onSubmit={submit} className="grid gap-4">
          <MoneyInput
            id="amount"
            label="จำนวนเงิน (บาท)"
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
          {entry.kind === 'opening' ? null : (
            <Button
              type="button"
              variant="ghost"
              className="text-destructive"
              onClick={() => setConfirmDelete(true)}
            >
              ลบรายการ
            </Button>
          )}
        </form>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="ลบรายการนี้?"
        body={`${label} ${formatBaht(entry.amount)}${pair ? ' และรายการคู่ในอีกกล่อง' : ''} จะถูกลบ ยอดจะคำนวณใหม่`}
        okLabel="ลบรายการ"
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}

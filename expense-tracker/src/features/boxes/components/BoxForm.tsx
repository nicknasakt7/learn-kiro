import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Field, fieldAria } from '@/components/shared/Field';
import { MoneyInput } from '@/components/shared/MoneyInput';
import { OptionSelect } from '@/components/shared/OptionSelect';
import { BOX_TYPE_LABEL, type Box, type BoxType } from '@/domain/types';
import { NAME_MAX } from '@/domain/commands';
import { useFocusFirstInvalid } from '@/hooks/use-focus-first-invalid';
import { satangToInput } from '@/lib/format';

export interface BoxFormValues {
  name: string;
  type: BoxType;
  opening: string;
  dailyBudget: string;
}

interface BoxFormProps {
  /** ถ้ามี = โหมดแก้ไข (ประเภทอ่านอย่างเดียว ไม่มีช่องยอดเริ่มต้น) */
  editing?: Box;
  errors: Record<string, string | undefined>;
  onSubmit: (values: BoxFormValues) => void;
  onCancel: () => void;
}

const TYPE_OPTIONS = (Object.keys(BOX_TYPE_LABEL) as BoxType[]).map((type) => ({
  value: type,
  label: BOX_TYPE_LABEL[type],
}));

/** ฟอร์มสร้างหรือแก้ไขกล่อง (S2) ตรวจกฎที่ Domain เมื่อกดบันทึก ไม่ตรวจทุกครั้งที่พิมพ์ */
export function BoxForm({ editing, errors, onSubmit, onCancel }: BoxFormProps) {
  const [values, setValues] = useState<BoxFormValues>({
    name: editing?.name ?? '',
    type: editing?.type ?? 'daily',
    opening: editing ? '' : '0',
    dailyBudget: editing?.dailyBudget ? satangToInput(editing.dailyBudget) : '',
  });
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstInvalid(formRef, errors);

  const set = <K extends keyof BoxFormValues>(key: K, value: BoxFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  return (
    <Card className="gap-4 px-4">
      <form ref={formRef} noValidate onSubmit={submit} className="grid gap-4">
        <Field id="name" label="ชื่อกล่อง" error={errors.name}>
          <Input
            {...fieldAria('name', errors.name)}
            maxLength={NAME_MAX}
            autoComplete="off"
            autoFocus={!Object.values(errors).some(Boolean)}
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
          />
        </Field>

        {editing ? (
          <Field id="type" label="ประเภทกล่อง" hint="เปลี่ยนประเภทหลังสร้างไม่ได้">
            <Input
              id="type"
              readOnly
              aria-describedby="type-hint"
              value={BOX_TYPE_LABEL[editing.type]}
            />
          </Field>
        ) : (
          <OptionSelect
            id="type"
            label="ประเภทกล่อง"
            value={values.type}
            options={TYPE_OPTIONS}
            onChange={(v) => set('type', v as BoxType)}
          />
        )}

        {editing ? null : (
          <MoneyInput
            id="opening"
            label={`${values.type === 'debt' ? 'ยอดหนี้คงค้าง' : 'ยอดเริ่มต้น'} (บาท)`}
            value={values.opening}
            onChange={(v) => set('opening', v)}
            error={errors.opening}
          />
        )}

        {values.type === 'daily' ? (
          <MoneyInput
            id="dailyBudget"
            label="งบต่อวัน (บาท)"
            optional
            hint="เว้นว่างถ้าไม่ต้องการงบ"
            value={values.dailyBudget}
            onChange={(v) => set('dailyBudget', v)}
            error={errors.dailyBudget}
          />
        ) : null}

        <div className="flex gap-2 *:flex-1">
          <Button type="button" variant="outline" onClick={onCancel}>
            ยกเลิก
          </Button>
          <Button type="submit">{editing ? 'บันทึก' : 'สร้างกล่อง'}</Button>
        </div>
      </form>
    </Card>
  );
}

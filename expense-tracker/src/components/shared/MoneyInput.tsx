import type { ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Field, fieldAria } from './Field';

interface MoneyInputProps {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (text: string) => void;
  error?: string;
  hint?: string;
  optional?: boolean;
  autoFocus?: boolean;
}

/**
 * ช่องจำนวนเงินบาท: ส่งเป็นข้อความ แปลงเป็นสตางค์ที่ Domain (parseMoney) ไม่ใช่ที่นี่
 * inputMode decimal เปิดแป้นตัวเลข ขนาดตัวอักษร 16px ขึ้นไปจึงไม่ซูมบน iOS
 */
export function MoneyInput({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  optional,
  autoFocus,
}: MoneyInputProps) {
  return (
    <Field id={id} label={label} error={error} hint={hint} optional={optional}>
      <Input
        {...fieldAria(id, error, Boolean(hint))}
        inputMode="decimal"
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'bg-card h-12 text-lg font-semibold tabular-nums',
          error && 'border-destructive bg-destructive-soft',
        )}
      />
    </Field>
  );
}

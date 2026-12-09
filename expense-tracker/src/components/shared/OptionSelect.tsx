import type { ReactNode } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Field, fieldAria } from './Field';

export interface Option {
  value: string;
  label: string;
}

interface OptionSelectProps {
  id: string;
  label: ReactNode;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
}

/** ช่องเลือกจากรายการ (shadcn Select) พร้อมป้ายชื่อและข้อความผิดพลาด */
export function OptionSelect({
  id,
  label,
  value,
  options,
  onChange,
  placeholder,
  hint,
  error,
}: OptionSelectProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          {...fieldAria(id, error, Boolean(hint))}
          className={cn('w-full', error && 'border-destructive bg-destructive-soft')}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

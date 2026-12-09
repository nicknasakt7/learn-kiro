import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

/** ค่า aria ของช่องกรอกที่มี hint และ error ใต้ช่อง (WCAG 3.3.1, 4.1.2) */
export function fieldAria(id: string, error?: string, hasHint = false) {
  const describedBy = [hasHint ? `${id}-hint` : '', error ? `${id}-error` : '']
    .filter(Boolean)
    .join(' ');
  return {
    id,
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': describedBy || undefined,
  };
}

interface FieldProps {
  id: string;
  label: ReactNode;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

/** ป้ายชื่อด้านบน ช่องกรอก คำแนะนำ และข้อความผิดพลาดใต้ช่อง */
export function Field({ id, label, optional, hint, error, children }: FieldProps) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-sm font-semibold">
        {label}
        {optional ? <span className="text-muted-foreground font-normal"> (ไม่บังคับ)</span> : null}
      </Label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-muted-foreground text-sm">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-destructive text-sm font-semibold">
          <span aria-hidden="true">! </span>
          {error}
        </p>
      ) : null}
    </div>
  );
}

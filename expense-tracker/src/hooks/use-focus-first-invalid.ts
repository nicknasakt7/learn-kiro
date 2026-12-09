import { useEffect, type RefObject } from 'react';

/** ฟอร์มที่ไม่ผ่าน: ย้ายโฟกัสไปที่ช่องแรกที่ผิด (aria-invalid) ตามลำดับบนหน้าจอ (WCAG 3.3.1) */
export function useFocusFirstInvalid(
  formRef: RefObject<HTMLElement | null>,
  errors: Record<string, string | undefined>,
) {
  useEffect(() => {
    if (!Object.values(errors).some(Boolean)) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors, formRef]);
}

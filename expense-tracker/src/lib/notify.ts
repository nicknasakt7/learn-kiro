import { toast } from 'sonner';

/** ข้อความเมื่อเปลี่ยนข้อมูลได้แต่เขียนลงเครื่องไม่ได้ ต้องไม่บอกว่าบันทึกสำเร็จ (BR7.1, AC5.1.2) */
export const NOT_PERSISTED_MESSAGE = 'การเปลี่ยนแปลงนี้อยู่ในหน้านี้เท่านั้น ยังไม่ถูกเก็บในเครื่อง';

/** แสดง toast สำเร็จเฉพาะเมื่อบันทึกลงเครื่องแล้ว มิฉะนั้นแจ้งว่ายังไม่ถูกเก็บ */
export function notifySaved(persisted: boolean, message: string): void {
  if (persisted) toast.success(message);
  else toast.warning(NOT_PERSISTED_MESSAGE);
}

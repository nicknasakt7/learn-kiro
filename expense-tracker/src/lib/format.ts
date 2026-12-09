import type { Satang } from '@/domain/types';

/** แสดงสตางค์เป็นบาท 2 ตำแหน่ง คั่นหลักพัน เช่น 350000 -> "3,500.00" (BR2.2) ไม่ผ่านเลขทศนิยม */
export function formatAmount(value: Satang): string {
  const negative = value < 0;
  const abs = Math.abs(Math.trunc(value));
  const baht = Math.floor(abs / 100);
  const satang = String(abs % 100).padStart(2, '0');
  const grouped = String(baht).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${negative ? '-' : ''}${grouped}.${satang}`;
}

/** เช่น "3,500.00 บาท" */
export function formatBaht(value: Satang): string {
  return `${formatAmount(value)} บาท`;
}

/** สตางค์เป็นข้อความที่ใส่กลับในช่องกรอกได้ เช่น 350000 -> "3500", 12050 -> "120.5" */
export function satangToInput(value: Satang): string {
  const baht = Math.floor(value / 100);
  const satang = value % 100;
  if (satang === 0) return String(baht);
  return `${baht}.${String(satang).padStart(2, '0').replace(/0$/, '')}`;
}

/** YYYY-MM-DD ตามเวลาเครื่อง */
export function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSameLocalDay(iso: string, now: Date): boolean {
  return localDateKey(new Date(iso)) === localDateKey(now);
}

/** "วันนี้ 12:10" หรือ "8 ธ.ค. 12:10" */
export function formatWhen(iso: string, now: Date): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  if (isSameLocalDay(iso, now)) return `วันนี้ ${time}`;
  const day = d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
  return `${day} ${time}`;
}

import type { Wallet } from '@/domain/types';

/**
 * ผลการโหลดตอนเปิดแอป (WF9)
 * - ok: อ่านข้อมูลเดิมได้
 * - empty: ยังไม่มีข้อมูล เริ่มด้วย Wallet ว่าง
 * - unavailable: เบราว์เซอร์ไม่ให้อ่านหรือเขียน (BR7.2)
 * - corrupt: มีข้อมูลแต่อ่านไม่ได้ (เสียหรือไม่ผ่านการตรวจ) ข้อมูลดิบถูกเก็บสำเนาไว้
 */
export type LoadStatus = 'ok' | 'empty' | 'unavailable' | 'corrupt';

export interface LoadResult {
  wallet: Wallet;
  status: LoadStatus;
}

/** ช่องทางเก็บ Wallet ทั้งก้อน (ports and adapters) */
export interface StoragePort {
  load(): LoadResult;
  /** คืน true เมื่อบันทึกสำเร็จ false เมื่อเขียนไม่ได้ (BR7.2) */
  save(wallet: Wallet): boolean;
}

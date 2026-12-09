import { createBox, createWallet, recordEntry } from '@/domain/commands';
import type { Result, Wallet } from '@/domain/types';

/** เวลาตายตัวสำหรับ test: 8 ธ.ค. 2026 14:00 ตามเวลาเครื่อง */
export const NOW = new Date(2026, 11, 8, 14, 0, 0);

/** ถอดค่าที่สำเร็จ ถ้า fixture ผิดให้ test ล้มทันที */
export function must(result: Result<Wallet>): Wallet {
  if (result.error) throw new Error(`fixture ผิด: ${result.error.message}`);
  return result.ok;
}

export const BOX_DAILY = 1;
export const BOX_SAVING = 3;
export const BOX_DEBT = 5;

/**
 * กระเป๋าตัวอย่าง: ใช้จ่ายรายวัน 3,500 บาท งบ 300, เงินเก็บฉุกเฉิน 18,000 บาท, ผ่อนบัตรเครดิต หนี้ 12,000 บาท
 * รหัสกล่อง 1, 3, 5 (รายการยอดเริ่มต้นคือ 2, 4, 6)
 */
export function sampleWallet(now: Date = NOW): Wallet {
  let w = createWallet();
  w = must(
    createBox(w, { name: 'ใช้จ่ายรายวัน', type: 'daily', opening: '3500', dailyBudget: '300' }, now),
  );
  w = must(createBox(w, { name: 'เงินเก็บฉุกเฉิน', type: 'saving', opening: '18000' }, now));
  w = must(createBox(w, { name: 'ผ่อนบัตรเครดิต', type: 'debt', opening: '12000' }, now));
  return w;
}

export function withSpend(wallet: Wallet, boxId: number, amount: string, now: Date = NOW): Wallet {
  return must(recordEntry(wallet, { boxId, kind: 'spend', amount }, now));
}

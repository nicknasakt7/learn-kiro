import { isSameLocalDay, localDateKey } from '@/lib/format';
import type { Box, Entry, EntryKind, Satang, Wallet } from './types';

/** ผลของแต่ละชนิดรายการต่อยอดกล่อง (entities.md) */
const EFFECT: Record<EntryKind, 1 | -1> = {
  opening: 1,
  add: 1,
  spend: -1,
  transferOut: -1,
  transferIn: 1,
  debtPayment: -1,
  debtIncrease: 1,
};

export const effectOf = (kind: EntryKind): 1 | -1 => EFFECT[kind];

export function findBox(wallet: Wallet, boxId: number): Box | undefined {
  return wallet.boxes.find((b) => b.id === boxId);
}

export function findEntry(wallet: Wallet, entryId: number): Entry | undefined {
  return wallet.entries.find((e) => e.id === entryId);
}

/** ยอดกล่อง = ผลรวมของรายการในกล่อง (BR2.3) ไม่เก็บยอดซ้ำ */
export function boxBalance(wallet: Wallet, boxId: number): Satang {
  let sum = 0;
  for (const e of wallet.entries) {
    if (e.boxId === boxId) sum += EFFECT[e.kind] * e.amount;
  }
  return sum;
}

export function balances(wallet: Wallet): Record<number, Satang> {
  const result: Record<number, Satang> = {};
  for (const b of wallet.boxes) result[b.id] = 0;
  for (const e of wallet.entries) {
    if (e.boxId in result) result[e.boxId] += EFFECT[e.kind] * e.amount;
  }
  return result;
}

/** เงินที่มีทั้งหมด = ผลรวมยอดกล่องที่ไม่ใช่หนี้ (BR3.1) */
export function totalAvailable(wallet: Wallet): Satang {
  const all = balances(wallet);
  return wallet.boxes.filter((b) => b.type !== 'debt').reduce((sum, b) => sum + all[b.id], 0);
}

/** หนี้คงเหลือ = ผลรวมยอดกล่องหนี้ (BR3.2) */
export function totalDebt(wallet: Wallet): Satang {
  const all = balances(wallet);
  return wallet.boxes.filter((b) => b.type === 'debt').reduce((sum, b) => sum + all[b.id], 0);
}

/** เรียงตามเวลาที่สร้าง เก่าไปใหม่ แล้วตาม id (BR3.6) */
export function sortedBoxes(wallet: Wallet): Box[] {
  return [...wallet.boxes].sort((a, b) =>
    a.createdAt === b.createdAt ? a.id - b.id : a.createdAt < b.createdAt ? -1 : 1,
  );
}

/** รายการของกล่อง ล่าสุดก่อน เวลาเท่ากัน id มากกว่าอยู่บน (BR4.4) */
export function entriesOfBox(wallet: Wallet, boxId: number): Entry[] {
  return wallet.entries
    .filter((e) => e.boxId === boxId)
    .sort((a, b) => (a.at === b.at ? b.id - a.id : a.at < b.at ? 1 : -1));
}

/** ใช้ไปวันนี้ = ผลรวม spend ที่วันของ at ตรงกับวันนี้ การย้ายออกไม่นับ (BR3.3) */
export function spentToday(wallet: Wallet, boxId: number, now: Date): Satang {
  return wallet.entries
    .filter((e) => e.boxId === boxId && e.kind === 'spend' && isSameLocalDay(e.at, now))
    .reduce((sum, e) => sum + e.amount, 0);
}

export type BudgetStatus = 'under' | 'full' | 'over';

/** สถานะงบ: ต่ำกว่า / ครบ (เท่ากันพอดี) / เกิน (BR3.4) */
export function budgetStatus(spent: Satang, budget: Satang): BudgetStatus {
  if (spent > budget) return 'over';
  if (spent === budget) return 'full';
  return 'under';
}

/** ย้ายเงินได้เมื่อมีตั้งแต่ 2 กล่อง (BR6.1) */
export function canTransfer(wallet: Wallet): boolean {
  return wallet.boxes.length >= 2;
}

/** จำนวนวันเต็มระหว่างสองเวลา ตามวันของเครื่อง */
export function daysSince(iso: string, now: Date): number {
  const a = new Date(iso);
  const start = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((end - start) / 86_400_000);
}

/**
 * แถบเตือนสำรองข้อมูล (BR7.5): มีอย่างน้อย 1 กล่อง และ (ยังไม่เคยสำรอง หรือเกิน 30 วัน)
 * และวันนี้เลยวันที่ซ่อนไว้แล้ว
 */
export function backupReminderDue(wallet: Wallet, now: Date): boolean {
  if (wallet.boxes.length < 1) return false;
  const stale = wallet.lastBackupAt === null || daysSince(wallet.lastBackupAt, now) > 30;
  if (!stale) return false;
  const hidden = wallet.backupReminderHiddenUntil;
  return hidden === null || localDateKey(now) > hidden;
}

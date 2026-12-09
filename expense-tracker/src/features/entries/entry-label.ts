import { findBox, findEntry } from '@/domain/queries';
import type { Entry, EntryKind, Wallet } from '@/domain/types';

export const KIND_LABEL: Record<EntryKind, string> = {
  opening: 'ยอดเริ่มต้น',
  add: 'เพิ่มเงิน',
  spend: 'ใช้เงิน',
  transferOut: 'ย้ายออก',
  transferIn: 'ย้ายเข้า',
  debtPayment: 'จ่ายหนี้',
  debtIncrease: 'หนี้เพิ่ม',
};

/** ชื่อชนิดรายการบนหน้าจอ (entities.md) ยอดเริ่มต้นของกล่องหนี้เรียก "ยอดหนี้เริ่มต้น" */
export function kindLabel(entry: Entry, wallet: Wallet): string {
  if (entry.kind === 'opening' && findBox(wallet, entry.boxId)?.type === 'debt') {
    return 'ยอดหนี้เริ่มต้น';
  }
  // การย้ายเงินเข้ากล่องหนี้ ฝั่งต้นทางเรียกว่าจ่ายหนี้
  if (entry.kind === 'transferOut' && entry.pairId !== null) {
    if (findEntry(wallet, entry.pairId)?.kind === 'debtPayment') return 'จ่ายหนี้';
  }
  return KIND_LABEL[entry.kind];
}

/** กล่องคู่ของรายการ เช่น "ไป เงินเก็บ" หรือ "กล่องที่ลบแล้ว (ชื่อเดิม)" (BR5.3) */
export function counterpartLabel(entry: Entry): string | null {
  if (entry.counterpartDeleted) return `กล่องที่ลบแล้ว (${entry.counterpartName ?? ''})`;
  if (entry.kind === 'debtPayment' && entry.source === 'outside') return 'เงินนอกแอป';
  if (!entry.counterpartName) return null;
  return entry.kind === 'transferOut' ? `ไป ${entry.counterpartName}` : `จาก ${entry.counterpartName}`;
}

import { formatBaht } from '@/lib/format';
import type { Satang } from './types';

/** ข้อความ error ตาม error catalog ใน functional-spec.md */
export const MSG = {
  nameEmpty: 'กรุณาใส่ชื่อกล่อง', // E-NAME-EMPTY
  nameLong: 'ชื่อกล่องยาวไม่เกิน 40 ตัวอักษร',
  nameDup: 'มีกล่องชื่อนี้แล้ว ลองใช้ชื่ออื่น', // E-NAME-DUP
  opening: 'ใส่เป็นตัวเลขตั้งแต่ 0 ขึ้นไป', // E-OPENING
  budget: 'งบต้องมากกว่า 0 หรือเว้นว่าง', // E-BUDGET
  amtEmpty: 'ใส่จำนวนเงิน', // E-AMT-EMPTY
  amtFormat: 'ใส่ตัวเลข ทศนิยมไม่เกิน 2 ตำแหน่ง', // E-AMT-FORMAT
  amtZero: 'ใส่จำนวนเงินมากกว่า 0', // E-AMT-ZERO
  amtMax: 'ไม่เกิน 9,999,999.99 บาท', // E-AMT-MAX
  source: 'กรุณาเลือกแหล่งเงิน', // E-SOURCE
  fromDebt: 'ย้ายเงินออกจากกล่องหนี้สินไม่ได้', // E-FROM-DEBT
  sameBox: 'เลือกกล่องปลายทางคนละกล่องกับต้นทาง',
  boxMissing: 'ไม่พบกล่องนี้',
  entryMissing: 'ไม่พบรายการนี้',
  kindNotAllowed: 'ชนิดรายการนี้ใช้กับกล่องนี้ไม่ได้',
  openingNoDelete: 'ลบรายการยอดเริ่มต้นไม่ได้',
  importFile: 'ไฟล์นี้ไม่ใช่ไฟล์สำรองของกล่องเงิน', // E-IMPORT-FILE
  storageWarning: 'ข้อมูลจะไม่ถูกบันทึกในเครื่องนี้', // W-STORAGE
} as const;

export const insufficient = (boxName: string, balance: Satang): string =>
  `ยอดในกล่อง ${boxName} ไม่พอ (มี ${formatBaht(balance)})`; // E-INSUFFICIENT

export const overpay = (balance: Satang): string =>
  `จ่ายเกินยอดหนี้คงเหลือ (${formatBaht(balance)})`; // E-OVERPAY

export const boxMax = (boxName: string): string =>
  `ยอดกล่อง ${boxName} จะเกิน 9,999,999.99 บาท`; // E-BOX-MAX

export const editNegative = (boxName: string): string =>
  `แก้แล้วยอดกล่อง ${boxName} จะติดลบ`; // E-EDIT-NEG

export const deleteNegative = (boxName: string): string =>
  `ลบไม่ได้: ยอดกล่อง ${boxName} จะติดลบ`; // E-DEL-NEG

export const importData = (reason: string): string => `นำเข้าไม่ได้: ${reason}`; // E-IMPORT-DATA

export const overBudgetWarning = (over: Satang): string =>
  `⚠ เกินงบวันนี้ ${formatBaht(over)}`; // W-BUDGET

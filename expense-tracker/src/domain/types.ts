/** จำนวนเงินทั้งหมดเก็บเป็นสตางค์ (จำนวนเต็ม) BR2.2 */
export type Satang = number;

/** เพดานของจำนวนเงินและยอดกล่อง 9,999,999.99 บาท (BR2.1, BR2.4) */
export const MAX_SATANG: Satang = 999_999_999;

export const SCHEMA_VERSION = 1;
export const APP_ID = 'kluengngoen';

export type BoxType = 'daily' | 'saving' | 'debt' | 'other';

export type EntryKind =
  | 'opening'
  | 'add'
  | 'spend'
  | 'transferOut'
  | 'transferIn'
  | 'debtPayment'
  | 'debtIncrease';

export interface Box {
  id: number;
  name: string;
  type: BoxType;
  /** งบต่อวัน มีได้เฉพาะ type = daily (BR1.5) */
  dailyBudget: Satang | null;
  createdAt: string;
}

export interface Entry {
  id: number;
  boxId: number;
  kind: EntryKind;
  amount: Satang;
  note: string;
  at: string;
  /** รายการคู่ของการย้ายเงินหรือจ่ายหนี้จากกล่อง (BR6.4, BR4.2) */
  pairId: number | null;
  /** ชื่อกล่องคู่ เก็บไว้แสดงเมื่อกล่องคู่ถูกลบ (BR5.3) */
  counterpartName: string | null;
  counterpartDeleted: boolean;
  /** มีเฉพาะ kind = debtPayment (BR4.2) */
  source?: 'box' | 'outside';
}

export interface Wallet {
  schemaVersion: number;
  nextId: number;
  lastBackupAt: string | null;
  /** ซ่อนแถบเตือนสำรองถึงวันนี้ (รูปแบบ YYYY-MM-DD ตามเวลาเครื่อง) */
  backupReminderHiddenUntil: string | null;
  boxes: Box[];
  entries: Entry[];
}

export interface BackupFile {
  app: typeof APP_ID;
  schemaVersion: number;
  exportedAt: string;
  wallet: Wallet;
}

export interface DomainError {
  field: string;
  message: string;
}

/** ผลของคำสั่งทุกตัว: สำเร็จคืน ok หรือผิดคืน error (ไม่โยน exception) */
export type Result<T> = { ok: T; error?: undefined } | { ok?: undefined; error: DomainError };

export const ok = <T>(value: T): Result<T> => ({ ok: value });
export const fail = <T = never>(field: string, message: string): Result<T> => ({
  error: { field, message },
});

export const BOX_TYPE_LABEL: Record<BoxType, string> = {
  daily: 'เงินใช้รายวัน',
  saving: 'เงินเก็บ',
  debt: 'หนี้สิน',
  other: 'อื่น ๆ',
};

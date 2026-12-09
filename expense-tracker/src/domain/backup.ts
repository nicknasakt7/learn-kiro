import { localDateKey } from '@/lib/format';
import { findBalanceViolation } from './commands';
import { MSG, importData } from './errors';
import {
  APP_ID,
  MAX_SATANG,
  SCHEMA_VERSION,
  fail,
  ok,
  type BackupFile,
  type Box,
  type Entry,
  type EntryKind,
  type Result,
  type Wallet,
} from './types';

const BOX_TYPES = ['daily', 'saving', 'debt', 'other'];
const ENTRY_KINDS: EntryKind[] = [
  'opening',
  'add',
  'spend',
  'transferOut',
  'transferIn',
  'debtPayment',
  'debtIncrease',
];
const DEBT_KINDS: EntryKind[] = ['opening', 'debtPayment', 'debtIncrease'];
const NON_DEBT_KINDS: EntryKind[] = ['opening', 'add', 'spend', 'transferOut', 'transferIn'];

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isIsoDate = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));
const isNullableString = (v: unknown): boolean => v === null || typeof v === 'string';

/** ชื่อไฟล์สำรอง kluengngoen-YYYY-MM-DD.json ตามวันที่เครื่อง (BR7.3) */
export function backupFileName(now: Date): string {
  return `kluengngoen-${localDateKey(now)}.json`;
}

export function exportBackup(wallet: Wallet, now: Date): BackupFile {
  return { app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: now.toISOString(), wallet };
}

/**
 * ตรวจรูปร่างและความถูกต้องของ Wallet ที่มาจากไฟล์หรือที่เก็บในเครื่อง (BR7.4)
 * คืน Wallet ที่ผ่านการตรวจ หรือเหตุผลที่ใช้ไม่ได้
 */
export function validateWallet(raw: unknown): Result<Wallet> {
  const bad = (reason: string): Result<Wallet> => fail('wallet', importData(reason));
  if (!isObject(raw)) return bad('รูปแบบข้อมูลไม่ถูกต้อง');

  if (!isInt(raw.schemaVersion)) return bad('ไม่พบเลขรุ่นของรูปแบบข้อมูล');
  if (raw.schemaVersion > SCHEMA_VERSION) return bad('ไฟล์นี้สร้างจากแอปรุ่นใหม่กว่า');
  if (raw.schemaVersion < 1) return bad('เลขรุ่นของรูปแบบข้อมูลไม่ถูกต้อง');
  if (!isInt(raw.nextId) || raw.nextId < 1) return bad('ตัวนับรหัสไม่ถูกต้อง');
  if (!isNullableString(raw.lastBackupAt)) return bad('วันที่สำรองไม่ถูกต้อง');
  if (!isNullableString(raw.backupReminderHiddenUntil ?? null)) return bad('วันที่ซ่อนแถบเตือนไม่ถูกต้อง');
  if (!Array.isArray(raw.boxes) || !Array.isArray(raw.entries)) return bad('ไม่พบรายการกล่องหรือรายการเงิน');

  const boxes: Box[] = [];
  const boxIds = new Set<number>();
  const names = new Set<string>();
  for (const item of raw.boxes) {
    if (!isObject(item)) return bad('ข้อมูลกล่องไม่ถูกต้อง');
    const { id, name, type, dailyBudget, createdAt } = item;
    if (!isInt(id) || id < 1) return bad('รหัสกล่องไม่ถูกต้อง');
    if (boxIds.has(id)) return bad(`รหัสกล่อง ${id} ซ้ำ`);
    if (typeof name !== 'string' || name.trim() === '') return bad('ชื่อกล่องว่าง');
    if (names.has(name.trim().toLowerCase())) return bad(`ชื่อกล่อง ${name} ซ้ำ`);
    if (typeof type !== 'string' || !BOX_TYPES.includes(type)) return bad(`ประเภทกล่อง ${name} ไม่ถูกต้อง`);
    const budget = dailyBudget ?? null;
    if (budget !== null && (!isInt(budget) || budget < 1 || budget > MAX_SATANG)) {
      return bad(`งบต่อวันของกล่อง ${name} ไม่ถูกต้อง`);
    }
    if (budget !== null && type !== 'daily') return bad(`กล่อง ${name} ไม่ใช่เงินใช้รายวันแต่มีงบ`);
    if (!isIsoDate(createdAt)) return bad(`วันที่สร้างกล่อง ${name} ไม่ถูกต้อง`);
    boxIds.add(id);
    names.add(name.trim().toLowerCase());
    boxes.push({ id, name, type: type as Box['type'], dailyBudget: budget, createdAt });
  }

  const entries: Entry[] = [];
  const entryIds = new Set<number>();
  for (const item of raw.entries) {
    if (!isObject(item)) return bad('ข้อมูลรายการไม่ถูกต้อง');
    const { id, boxId, kind, amount, note, at, pairId, counterpartName, counterpartDeleted, source } = item;
    if (!isInt(id) || id < 1) return bad('รหัสรายการไม่ถูกต้อง');
    if (entryIds.has(id) || boxIds.has(id)) return bad(`รหัส ${id} ซ้ำ`);
    if (!isInt(boxId) || !boxIds.has(boxId)) return bad(`รายการ ${id} อ้างถึงกล่องที่ไม่มีอยู่`);
    if (typeof kind !== 'string' || !ENTRY_KINDS.includes(kind as EntryKind)) {
      return bad(`ชนิดของรายการ ${id} ไม่ถูกต้อง`);
    }
    const box = boxes.find((b) => b.id === boxId)!;
    const allowed = box.type === 'debt' ? DEBT_KINDS : NON_DEBT_KINDS;
    if (!allowed.includes(kind as EntryKind)) return bad(`ชนิดของรายการ ${id} ใช้กับกล่อง ${box.name} ไม่ได้`);
    if (!isInt(amount) || amount < 0 || amount > MAX_SATANG) return bad(`จำนวนเงินของรายการ ${id} ไม่ถูกต้อง`);
    if (amount === 0 && kind !== 'opening') return bad(`จำนวนเงินของรายการ ${id} ต้องมากกว่า 0`);
    if (typeof (note ?? '') !== 'string') return bad(`บันทึกของรายการ ${id} ไม่ถูกต้อง`);
    if (!isIsoDate(at)) return bad(`วันที่ของรายการ ${id} ไม่ถูกต้อง`);
    if (pairId !== null && pairId !== undefined && !isInt(pairId)) return bad(`รายการคู่ของ ${id} ไม่ถูกต้อง`);
    if (!isNullableString(counterpartName ?? null)) return bad(`ชื่อกล่องคู่ของ ${id} ไม่ถูกต้อง`);
    if (counterpartDeleted !== undefined && typeof counterpartDeleted !== 'boolean') {
      return bad(`สถานะกล่องคู่ของ ${id} ไม่ถูกต้อง`);
    }
    if (source !== undefined && source !== 'box' && source !== 'outside') return bad(`แหล่งเงินของ ${id} ไม่ถูกต้อง`);
    entryIds.add(id);
    const entry: Entry = {
      id,
      boxId,
      kind: kind as EntryKind,
      amount,
      note: String(note ?? ''),
      at,
      pairId: (pairId as number | null | undefined) ?? null,
      counterpartName: (counterpartName as string | null | undefined) ?? null,
      counterpartDeleted: counterpartDeleted === true,
    };
    if (source !== undefined) entry.source = source;
    entries.push(entry);
  }

  // คู่ต้องอ้างถึงกันและจำนวนเท่ากัน (BR5.2)
  for (const e of entries) {
    if (e.pairId === null) continue;
    const pair = entries.find((p) => p.id === e.pairId);
    if (!pair) return bad(`รายการ ${e.id} อ้างถึงรายการคู่ที่ไม่มีอยู่`);
    if (pair.pairId !== e.id) return bad(`รายการ ${e.id} และคู่ไม่ได้อ้างถึงกัน`);
    if (pair.amount !== e.amount) return bad(`จำนวนเงินของรายการคู่ ${e.id} ไม่เท่ากัน`);
  }
  // แต่ละกล่องมีรายการ opening ได้ไม่เกินหนึ่งรายการ (BR5.1)
  for (const b of boxes) {
    if (entries.filter((e) => e.boxId === b.id && e.kind === 'opening').length > 1) {
      return bad(`กล่อง ${b.name} มียอดเริ่มต้นเกินหนึ่งรายการ`);
    }
  }
  const maxId = Math.max(0, ...boxIds, ...entryIds);
  if ((raw.nextId as number) <= maxId) return bad('ตัวนับรหัสต่ำกว่ารหัสที่ใช้อยู่แล้ว');

  const wallet: Wallet = {
    schemaVersion: SCHEMA_VERSION,
    nextId: raw.nextId as number,
    lastBackupAt: (raw.lastBackupAt as string | null) ?? null,
    backupReminderHiddenUntil: (raw.backupReminderHiddenUntil as string | null | undefined) ?? null,
    boxes,
    entries,
  };

  // BR2.4: ทุกกล่องต้องมียอดอยู่ในช่วง
  const violation = findBalanceViolation(wallet);
  if (violation) {
    return bad(
      violation.problem === 'negative'
        ? `ยอดกล่อง ${violation.box.name} ติดลบ`
        : `ยอดกล่อง ${violation.box.name} เกิน 9,999,999.99 บาท`,
    );
  }
  return ok(wallet);
}

/** อ่านไฟล์สำรอง: ไม่ใช่ไฟล์ของแอปคืน E-IMPORT-FILE ข้อมูลผิดคืน E-IMPORT-DATA (BR7.4) */
export function parseBackup(text: string): Result<Wallet> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return fail('file', MSG.importFile);
  }
  if (!isObject(parsed) || parsed.app !== APP_ID || !('wallet' in parsed)) {
    return fail('file', MSG.importFile);
  }
  if (!isInt(parsed.schemaVersion)) return fail('file', MSG.importFile);
  return validateWallet(parsed.wallet);
}

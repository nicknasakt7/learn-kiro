import { localDateKey } from '@/lib/format';
import {
  MSG,
  boxMax,
  deleteNegative,
  editNegative,
  insufficient,
  overpay,
} from './errors';
import { parseMoney } from './money';
import { balances, findBox, findEntry } from './queries';
import {
  MAX_SATANG,
  SCHEMA_VERSION,
  fail,
  ok,
  type Box,
  type BoxType,
  type Entry,
  type EntryKind,
  type Result,
  type Satang,
  type Wallet,
} from './types';

export const NAME_MAX = 40;
export const NOTE_MAX = 60;

export function createWallet(): Wallet {
  return {
    schemaVersion: SCHEMA_VERSION,
    nextId: 1,
    lastBackupAt: null,
    backupReminderHiddenUntil: null,
    boxes: [],
    entries: [],
  };
}

/** ทุกคำสั่งทำงานบนสำเนา แล้วคืน Wallet ใหม่เมื่อผ่านกฎทั้งหมดเท่านั้น (BR2.5) */
const clone = (wallet: Wallet): Wallet => JSON.parse(JSON.stringify(wallet)) as Wallet;

type CheckMode = 'default' | 'edit' | 'delete';

export interface BalanceViolation {
  box: Box;
  problem: 'negative' | 'max';
}

/** BR2.4: ยอดของทุกกล่องต้องอยู่ระหว่าง 0 ถึง MAX คืนกล่องแรกที่ผิด หรือ null เมื่อผ่าน */
export function findBalanceViolation(wallet: Wallet): BalanceViolation | null {
  const all = balances(wallet);
  for (const box of wallet.boxes) {
    if (all[box.id] < 0) return { box, problem: 'negative' };
    if (all[box.id] > MAX_SATANG) return { box, problem: 'max' };
  }
  return null;
}

/**
 * BR2.4 ตรวจแบบมีบริบทของคำสั่ง: ข้อความ "ไม่พอ (มี Y บาท)" ต้องใช้ยอดก่อนทำคำสั่ง
 * จึงรับ wallet เดิมมาเทียบ (BR6.3) ไม่ผ่านแล้วไม่มีอะไรเปลี่ยน (BR2.5)
 */
function verify(before: Wallet, after: Wallet, mode: CheckMode = 'default'): Result<Wallet> {
  const afterBalances = balances(after);
  const beforeBalances = balances(before);
  for (const box of after.boxes) {
    const balance = afterBalances[box.id];
    const prior = beforeBalances[box.id] ?? 0;
    if (balance < 0) {
      if (mode === 'edit') return fail('amount', editNegative(box.name));
      if (mode === 'delete') return fail('amount', deleteNegative(box.name));
      return fail('amount', box.type === 'debt' ? overpay(prior) : insufficient(box.name, prior));
    }
    if (balance > MAX_SATANG) return fail('amount', boxMax(box.name));
  }
  return ok(after);
}

const normalizeName = (name: string): string => name.trim().toLowerCase();
const nowIso = (now: Date): string => now.toISOString();

function clipNote(note: string): string {
  return note.trim().slice(0, NOTE_MAX);
}

// ---------- WF1 สร้างกล่อง ----------

export interface CreateBoxInput {
  name: string;
  type: BoxType;
  /** ข้อความยอดเริ่มต้น (บาท) รับ 0 ได้ */
  opening: string;
  /** ข้อความงบต่อวัน (บาท) ใช้เฉพาะ type = daily ว่างได้ */
  dailyBudget?: string;
}

function validateName(wallet: Wallet, rawName: string, exceptId?: number): Result<string> {
  const name = rawName.trim();
  if (name === '') return fail('name', MSG.nameEmpty);
  if (name.length > NAME_MAX) return fail('name', MSG.nameLong);
  const key = normalizeName(name);
  if (wallet.boxes.some((b) => b.id !== exceptId && normalizeName(b.name) === key)) {
    return fail('name', MSG.nameDup);
  }
  return ok(name);
}

function parseBudget(text: string | undefined): Result<Satang | null> {
  if (text === undefined || text.trim() === '') return ok(null);
  const parsed = parseMoney(text);
  if (parsed.error) return fail('dailyBudget', MSG.budget);
  return ok(parsed.ok);
}

export function createBox(wallet: Wallet, input: CreateBoxInput, now = new Date()): Result<Wallet> {
  const name = validateName(wallet, input.name);
  if (name.error) return fail(name.error.field, name.error.message);

  const opening = parseMoney(input.opening, { allowZero: true });
  if (opening.error) return fail('opening', MSG.opening);

  let dailyBudget: Satang | null = null;
  if (input.type === 'daily') {
    const budget = parseBudget(input.dailyBudget);
    if (budget.error) return fail(budget.error.field, budget.error.message);
    dailyBudget = budget.ok;
  }

  const next = clone(wallet);
  const boxId = next.nextId++;
  const entryId = next.nextId++;
  next.boxes.push({
    id: boxId,
    name: name.ok,
    type: input.type,
    dailyBudget,
    createdAt: nowIso(now),
  });
  // BR1.4: ยอดเริ่มต้นเป็นรายการ opening ที่สร้างพร้อมกล่องในคำสั่งเดียว
  next.entries.push({
    id: entryId,
    boxId,
    kind: 'opening',
    amount: opening.ok,
    note: '',
    at: nowIso(now),
    pairId: null,
    counterpartName: null,
    counterpartDeleted: false,
  });
  return verify(wallet, next);
}

// ---------- WF4 แก้ไขกล่อง (BR1.7) ----------

export interface UpdateBoxInput {
  boxId: number;
  name: string;
  dailyBudget?: string;
}

export function updateBox(wallet: Wallet, input: UpdateBoxInput): Result<Wallet> {
  const box = findBox(wallet, input.boxId);
  if (!box) return fail('boxId', MSG.boxMissing);
  const name = validateName(wallet, input.name, box.id);
  if (name.error) return fail(name.error.field, name.error.message);

  let dailyBudget = box.dailyBudget;
  if (box.type === 'daily') {
    const budget = parseBudget(input.dailyBudget);
    if (budget.error) return fail(budget.error.field, budget.error.message);
    dailyBudget = budget.ok;
  }

  const next = clone(wallet);
  const target = next.boxes.find((b) => b.id === box.id)!;
  const oldName = target.name;
  target.name = name.ok;
  target.dailyBudget = dailyBudget;
  // ชื่อกล่องคู่ที่เก็บไว้ในรายการต้องตามชื่อใหม่ (ยกเว้นกล่องที่ลบแล้ว)
  if (oldName !== name.ok) {
    for (const e of next.entries) {
      if (!e.counterpartDeleted && e.counterpartName === oldName && e.pairId !== null) {
        const pair = next.entries.find((p) => p.id === e.pairId);
        if (pair && pair.boxId === target.id) e.counterpartName = name.ok;
      }
    }
  }
  return ok(next);
}

// ---------- WF5 ลบกล่อง (BR1.6) ----------

export function deleteBox(wallet: Wallet, boxId: number): Result<Wallet> {
  const box = findBox(wallet, boxId);
  if (!box) return fail('boxId', MSG.boxMissing);
  const next = clone(wallet);
  next.boxes = next.boxes.filter((b) => b.id !== boxId);
  next.entries = next.entries.filter((e) => e.boxId !== boxId);
  for (const e of next.entries) {
    const lostPair = e.pairId !== null && !next.entries.some((p) => p.id === e.pairId);
    if (lostPair) {
      e.pairId = null;
      e.counterpartDeleted = true;
      e.counterpartName = box.name;
    }
  }
  return ok(next);
}

// ---------- WF2 บันทึกรายการ ----------

export type RecordKind = 'add' | 'spend' | 'debtPayment' | 'debtIncrease';

/** ชนิดรายการที่บันทึกเองได้ตามประเภทกล่อง (BR4.1) */
export function kindsFor(type: BoxType): RecordKind[] {
  return type === 'debt' ? ['debtPayment', 'debtIncrease'] : ['spend', 'add'];
}

export interface RecordEntryInput {
  boxId: number;
  kind: RecordKind;
  amount: string;
  note?: string;
  /** สำหรับ debtPayment: รหัสกล่องต้นทางเป็นข้อความ หรือ 'outside' (เงินนอกแอป) */
  source?: string;
}

function newEntry(
  id: number,
  boxId: number,
  kind: EntryKind,
  amount: Satang,
  note: string,
  now: Date,
  extra: Partial<Entry> = {},
): Entry {
  return {
    id,
    boxId,
    kind,
    amount,
    note,
    at: nowIso(now),
    pairId: null,
    counterpartName: null,
    counterpartDeleted: false,
    ...extra,
  };
}

export function recordEntry(
  wallet: Wallet,
  input: RecordEntryInput,
  now = new Date(),
): Result<Wallet> {
  const box = findBox(wallet, input.boxId);
  if (!box) return fail('boxId', MSG.boxMissing);
  if (!kindsFor(box.type).includes(input.kind)) return fail('kind', MSG.kindNotAllowed);

  // ตรวจตามลำดับช่องบนหน้าจอ: แหล่งเงินอยู่เหนือจำนวนเงิน
  let sourceBox: Box | undefined;
  const wantsSource = input.kind === 'debtPayment';
  if (wantsSource) {
    const source = input.source ?? '';
    if (source === '') return fail('source', MSG.source);
    if (source !== 'outside') {
      sourceBox = findBox(wallet, Number(source));
      if (!sourceBox || sourceBox.type === 'debt') return fail('source', MSG.source);
    }
  }

  const amount = parseMoney(input.amount);
  if (amount.error) return fail('amount', amount.error.message);
  const note = clipNote(input.note ?? '');

  const next = clone(wallet);
  if (input.kind === 'debtPayment' && sourceBox) {
    const debtId = next.nextId++;
    const outId = next.nextId++;
    next.entries.push(
      newEntry(debtId, box.id, 'debtPayment', amount.ok, note, now, {
        pairId: outId,
        counterpartName: sourceBox.name,
        source: 'box',
      }),
      newEntry(outId, sourceBox.id, 'transferOut', amount.ok, note, now, {
        pairId: debtId,
        counterpartName: box.name,
      }),
    );
  } else {
    const id = next.nextId++;
    next.entries.push(
      newEntry(id, box.id, input.kind, amount.ok, note, now, wantsSource ? { source: 'outside' } : {}),
    );
  }
  return verify(wallet, next);
}

// ---------- WF3 ย้ายเงิน ----------

export interface MoveMoneyInput {
  fromId: number;
  toId: number;
  amount: string;
}

export function moveMoney(wallet: Wallet, input: MoveMoneyInput, now = new Date()): Result<Wallet> {
  const from = findBox(wallet, input.fromId);
  const to = findBox(wallet, input.toId);
  if (!from) return fail('from', MSG.boxMissing);
  if (!to) return fail('to', MSG.boxMissing);
  if (from.type === 'debt') return fail('from', MSG.fromDebt); // BR6.2
  if (from.id === to.id) return fail('to', MSG.sameBox);

  const amount = parseMoney(input.amount);
  if (amount.error) return fail('amount', amount.error.message);

  const next = clone(wallet);
  const outId = next.nextId++;
  const inId = next.nextId++;
  const toDebt = to.type === 'debt';
  next.entries.push(
    newEntry(outId, from.id, 'transferOut', amount.ok, '', now, {
      pairId: inId,
      counterpartName: to.name,
    }),
    newEntry(inId, to.id, toDebt ? 'debtPayment' : 'transferIn', amount.ok, '', now, {
      pairId: outId,
      counterpartName: from.name,
      ...(toDebt ? { source: 'box' as const } : {}),
    }),
  );
  return verify(wallet, next);
}

// ---------- WF6 แก้ไขและลบรายการ ----------

export interface EditEntryInput {
  entryId: number;
  amount: string;
  note?: string;
}

export function editEntry(wallet: Wallet, input: EditEntryInput): Result<Wallet> {
  const entry = findEntry(wallet, input.entryId);
  if (!entry) return fail('entryId', MSG.entryMissing);
  const amount = parseMoney(input.amount, { allowZero: entry.kind === 'opening' });
  if (amount.error) return fail('amount', amount.error.message);

  const next = clone(wallet);
  const target = next.entries.find((e) => e.id === entry.id)!;
  target.amount = amount.ok;
  target.note = clipNote(input.note ?? '');
  // BR5.2: รายการคู่เปลี่ยนจำนวนทั้งสองฝั่งในคำสั่งเดียว
  if (target.pairId !== null) {
    const pair = next.entries.find((e) => e.id === target.pairId);
    if (pair) pair.amount = amount.ok;
  }
  return verify(wallet, next, 'edit');
}

export function deleteEntry(wallet: Wallet, entryId: number): Result<Wallet> {
  const entry = findEntry(wallet, entryId);
  if (!entry) return fail('entryId', MSG.entryMissing);
  if (entry.kind === 'opening') return fail('entryId', MSG.openingNoDelete); // BR5.1

  const next = clone(wallet);
  next.entries = next.entries.filter((e) => e.id !== entry.id && e.id !== entry.pairId);
  return verify(wallet, next, 'delete');
}

// ---------- WF7 สำรองข้อมูล และแถบเตือน ----------

export function markBackedUp(wallet: Wallet, now = new Date()): Wallet {
  return { ...wallet, lastBackupAt: nowIso(now) };
}

/** ปิดแถบเตือนสำรองข้อมูล ซ่อนจนถึงวันถัดไป (BR7.5) */
export function dismissBackupReminder(wallet: Wallet, now = new Date()): Wallet {
  return { ...wallet, backupReminderHiddenUntil: localDateKey(now) };
}

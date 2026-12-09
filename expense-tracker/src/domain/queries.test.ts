import { BOX_DAILY, BOX_DEBT, BOX_SAVING, NOW, must, sampleWallet } from '@/test/fixtures';
import { dismissBackupReminder, markBackedUp, moveMoney, recordEntry } from './commands';
import {
  backupReminderDue,
  balances,
  budgetStatus,
  canTransfer,
  entriesOfBox,
  sortedBoxes,
  spentToday,
  totalAvailable,
  totalDebt,
} from './queries';
import { createWallet } from './commands';

const spendAt = (hour: number, day: number, amount: string) =>
  recordEntry(
    sampleWallet(),
    { boxId: BOX_DAILY, kind: 'spend', amount },
    new Date(2026, 11, day, hour),
  );

describe('queries: ยอดและงบ (BR3)', () => {
  it('ยอดกล่อง เงินที่มี และหนี้คงเหลือคำนวณจากรายการ แยกหนี้ออกจากเงินที่มี (BR3.1, BR3.2)', () => {
    const w = sampleWallet();
    expect(balances(w)).toEqual({ 1: 350000, 3: 1800000, 5: 1200000 });
    expect(totalAvailable(w)).toBe(2_150_000);
    expect(totalDebt(w)).toBe(1_200_000);
  });

  it('ย้ายเงินแล้วยอดรวมตามรายการยังตรงกัน ไม่มียอดเก็บแยก (BR2.3)', () => {
    const w = must(moveMoney(sampleWallet(), { fromId: BOX_SAVING, toId: BOX_DAILY, amount: '10' }, NOW));
    expect(Object.values(balances(w)).reduce((a, b) => a + b, 0)).toBe(2_150_000 + 1_200_000);
  });

  it('ใช้ไปวันนี้นับเฉพาะ spend ของวันนี้ ไม่นับการย้ายออกและรายการเมื่อวาน (BR3.3)', () => {
    let w = must(spendAt(9, 8, '50'));
    w = must(recordEntry(w, { boxId: BOX_DAILY, kind: 'spend', amount: '70' }, new Date(2026, 11, 7, 23)));
    w = must(moveMoney(w, { fromId: BOX_DAILY, toId: BOX_SAVING, amount: '100' }, NOW));
    expect(spentToday(w, BOX_DAILY, NOW)).toBe(5000);
    expect(spentToday(w, BOX_DAILY, new Date(2026, 11, 9, 8))).toBe(0);
  });

  it('สถานะงบ: ต่ำกว่า ครบ เกิน (BR3.4)', () => {
    expect(budgetStatus(29999, 30000)).toBe('under');
    expect(budgetStatus(30000, 30000)).toBe('full');
    expect(budgetStatus(30001, 30000)).toBe('over');
  });

  it('กล่องเรียงตามเวลาที่สร้าง เก่าไปใหม่ และรายการเรียงล่าสุดก่อน (BR3.6, BR4.4)', () => {
    const w = sampleWallet();
    expect(sortedBoxes(w).map((b) => b.id)).toEqual([1, 3, 5]);
    // เวลาเท่ากัน: รายการที่ id มากกว่าอยู่บน
    let x = must(spendAt(15, 8, '1'));
    x = must(recordEntry(x, { boxId: BOX_DAILY, kind: 'spend', amount: '2' }, new Date(2026, 11, 8, 15)));
    const list = entriesOfBox(x, BOX_DAILY);
    expect(list[0].amount).toBe(200);
    expect(list[1].amount).toBe(100);
    expect(list.at(-1)!.kind).toBe('opening');
  });

  it('ย้ายเงินได้เมื่อมีตั้งแต่ 2 กล่อง (BR6.1)', () => {
    expect(canTransfer(createWallet())).toBe(false);
    expect(canTransfer(sampleWallet())).toBe(true);
  });

  it('แถบเตือนสำรอง: ไม่มีกล่องไม่เตือน ยังไม่เคยสำรองเตือน สำรองเกิน 30 วันเตือน (BR7.5)', () => {
    expect(backupReminderDue(createWallet(), NOW)).toBe(false);
    const w = sampleWallet();
    expect(backupReminderDue(w, NOW)).toBe(true);
    expect(backupReminderDue(markBackedUp(w, new Date(2026, 10, 20)), NOW)).toBe(false);
    expect(backupReminderDue(markBackedUp(w, new Date(2026, 10, 7)), NOW)).toBe(true);
  });

  it('ปิดแถบเตือนแล้วซ่อนถึงสิ้นวัน วันถัดไปกลับมาเตือน (BR7.5)', () => {
    const hidden = dismissBackupReminder(sampleWallet(), NOW);
    expect(backupReminderDue(hidden, new Date(2026, 11, 8, 23, 59))).toBe(false);
    expect(backupReminderDue(hidden, new Date(2026, 11, 9, 0, 1))).toBe(true);
  });

  it('กล่องหนี้ไม่มีงบและนับเฉพาะหนี้', () => {
    expect(balances(sampleWallet())[BOX_DEBT]).toBe(1_200_000);
  });
});

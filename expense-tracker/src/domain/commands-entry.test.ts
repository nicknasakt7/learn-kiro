import { BOX_DAILY, BOX_DEBT, BOX_SAVING, NOW, must, sampleWallet } from '@/test/fixtures';
import { recordEntry } from './commands';
import { MSG, insufficient, overpay } from './errors';
import { boxBalance, totalAvailable, totalDebt } from './queries';
import type { RecordEntryInput } from './commands';

const record = (input: RecordEntryInput, w = sampleWallet()) => recordEntry(w, input, NOW);

describe('คำสั่งบันทึกรายการและหนี้ (WF2)', () => {
  it('ใช้เงินลดยอด เพิ่มเงินเพิ่มยอด', () => {
    const spent = record({ boxId: BOX_DAILY, kind: 'spend', amount: '120.50', note: 'ข้าว' }).ok!;
    expect(boxBalance(spent, BOX_DAILY)).toBe(350000 - 12050);
    const added = must(recordEntry(spent, { boxId: BOX_DAILY, kind: 'add', amount: '1000' }, NOW));
    expect(boxBalance(added, BOX_DAILY)).toBe(350000 - 12050 + 100000);
    expect(added.entries.at(-1)).toMatchObject({ kind: 'add', note: '', at: NOW.toISOString() });
  });

  it('ใช้เงินเกินยอดถูกปฏิเสธพร้อมบอกยอดที่มี (BR2.4)', () => {
    const r = record({ boxId: BOX_DAILY, kind: 'spend', amount: '3500.01' });
    expect(r.error).toEqual({ field: 'amount', message: insufficient('ใช้จ่ายรายวัน', 350000) });
  });

  it('ใช้เงินพอดียอดได้ ยอดเหลือ 0', () => {
    const r = record({ boxId: BOX_DAILY, kind: 'spend', amount: '3500' }).ok!;
    expect(boxBalance(r, BOX_DAILY)).toBe(0);
  });

  it('จำนวนเงินผิดรูปแบบหรือเกินเพดานถูกปฏิเสธ (BR2.1) และยอดกล่องเกินเพดานถูกปฏิเสธ (BR2.4)', () => {
    expect(record({ boxId: BOX_DAILY, kind: 'spend', amount: '' }).error?.message).toBe(MSG.amtEmpty);
    expect(record({ boxId: BOX_DAILY, kind: 'spend', amount: '0' }).error?.message).toBe(MSG.amtZero);
    expect(record({ boxId: BOX_DAILY, kind: 'add', amount: '9999999.99' }).error?.message).toBe(
      'ยอดกล่อง ใช้จ่ายรายวัน จะเกิน 9,999,999.99 บาท',
    );
  });

  it('บันทึกช่วยจำถูกตัดช่องว่างและยาวไม่เกิน 60 ตัว (BR4.3)', () => {
    const r = record({ boxId: BOX_DAILY, kind: 'spend', amount: '1', note: `  ${'ก'.repeat(80)}  ` }).ok!;
    expect(r.entries.at(-1)!.note).toHaveLength(60);
  });

  it('ชนิดรายการที่ไม่ตรงกับประเภทกล่องถูกปฏิเสธ (BR4.1)', () => {
    expect(record({ boxId: BOX_DEBT, kind: 'spend', amount: '1' }).error?.message).toBe(MSG.kindNotAllowed);
    expect(record({ boxId: BOX_SAVING, kind: 'debtIncrease', amount: '1' }).error?.message).toBe(
      MSG.kindNotAllowed,
    );
  });

  it('หนี้เพิ่มเพิ่มยอดหนี้โดยไม่กระทบกล่องอื่น (BR4.6)', () => {
    const w = sampleWallet();
    const r = record({ boxId: BOX_DEBT, kind: 'debtIncrease', amount: '500' }, w).ok!;
    expect(totalDebt(r)).toBe(1_250_000);
    expect(totalAvailable(r)).toBe(totalAvailable(w));
  });

  it('จ่ายหนี้จากกล่อง: สร้างรายการคู่ ลดทั้งหนี้และกล่องต้นทาง (BR4.2)', () => {
    const r = record({ boxId: BOX_DEBT, kind: 'debtPayment', amount: '2000', source: String(BOX_SAVING) }).ok!;
    expect(boxBalance(r, BOX_DEBT)).toBe(1_000_000);
    expect(boxBalance(r, BOX_SAVING)).toBe(1_600_000);
    const [pay, out] = r.entries.slice(-2);
    expect(pay).toMatchObject({ kind: 'debtPayment', source: 'box', pairId: out.id, counterpartName: 'เงินเก็บฉุกเฉิน' });
    expect(out).toMatchObject({ kind: 'transferOut', pairId: pay.id, amount: pay.amount });
  });

  it('จ่ายหนี้จากเงินนอกแอป: ลดหนี้อย่างเดียว ไม่มีรายการคู่ (BR4.2)', () => {
    const w = sampleWallet();
    const r = record({ boxId: BOX_DEBT, kind: 'debtPayment', amount: '1000', source: 'outside' }, w).ok!;
    expect(boxBalance(r, BOX_DEBT)).toBe(1_100_000);
    expect(totalAvailable(r)).toBe(totalAvailable(w));
    expect(r.entries.at(-1)).toMatchObject({ source: 'outside', pairId: null });
  });

  it('จ่ายหนี้ต้องเลือกแหล่งเงิน และห้ามจ่ายเกินหนี้คงเหลือ (BR4.2, BR2.4)', () => {
    expect(record({ boxId: BOX_DEBT, kind: 'debtPayment', amount: '10' }).error).toEqual({
      field: 'source',
      message: MSG.source,
    });
    const over = record({ boxId: BOX_DEBT, kind: 'debtPayment', amount: '12000.01', source: 'outside' });
    expect(over.error).toEqual({ field: 'amount', message: overpay(1_200_000) });
  });

  it('จ่ายหนี้จากกล่องที่เงินไม่พอ ถูกปฏิเสธและไม่มีรายการครึ่งเดียว (BR2.5)', () => {
    const w = sampleWallet();
    const r = record({ boxId: BOX_DEBT, kind: 'debtPayment', amount: '5000', source: String(BOX_DAILY) }, w);
    expect(r.error?.message).toBe(insufficient('ใช้จ่ายรายวัน', 350000));
    expect(w.entries).toHaveLength(3);
  });
});

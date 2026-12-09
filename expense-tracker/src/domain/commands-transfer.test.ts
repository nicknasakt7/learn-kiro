import { BOX_DAILY, BOX_DEBT, BOX_SAVING, NOW, sampleWallet } from '@/test/fixtures';
import { moveMoney } from './commands';
import { MSG, insufficient, overpay } from './errors';
import { boxBalance, totalAvailable, totalDebt } from './queries';

const move = (fromId: number, toId: number, amount: string, w = sampleWallet()) =>
  moveMoney(w, { fromId, toId, amount }, NOW);

describe('คำสั่งย้ายเงิน (WF3, BR6)', () => {
  it('ย้ายเงินสร้างรายการคู่ ยอดสองกล่องเปลี่ยน (BR6.4)', () => {
    const r = move(BOX_SAVING, BOX_DAILY, '1000.25').ok!;
    expect(boxBalance(r, BOX_SAVING)).toBe(1_800_000 - 100_025);
    expect(boxBalance(r, BOX_DAILY)).toBe(350_000 + 100_025);
    const [out, inn] = r.entries.slice(-2);
    expect(out).toMatchObject({ kind: 'transferOut', pairId: inn.id, counterpartName: 'ใช้จ่ายรายวัน' });
    expect(inn).toMatchObject({ kind: 'transferIn', pairId: out.id, counterpartName: 'เงินเก็บฉุกเฉิน' });
  });

  it('เงินที่มีทั้งหมดไม่เปลี่ยนเมื่อย้ายระหว่างกล่องที่ไม่ใช่หนี้ (BR6.7)', () => {
    const w = sampleWallet();
    expect(totalAvailable(move(BOX_DAILY, BOX_SAVING, '777.77', w).ok!)).toBe(totalAvailable(w));
  });

  it('ย้ายเกินยอดต้นทางถูกปฏิเสธพร้อมบอกยอดที่มี (BR6.3)', () => {
    const w = sampleWallet();
    const r = move(BOX_DAILY, BOX_SAVING, '3500.01', w);
    expect(r.error).toEqual({ field: 'amount', message: insufficient('ใช้จ่ายรายวัน', 350000) });
    expect(w.entries).toHaveLength(3);
  });

  it('ย้ายพอดียอดได้', () => {
    expect(boxBalance(move(BOX_DAILY, BOX_SAVING, '3500').ok!, BOX_DAILY)).toBe(0);
  });

  it('ย้ายเข้ากล่องเดิมถูกปฏิเสธ (BR6.2)', () => {
    expect(move(BOX_DAILY, BOX_DAILY, '10').error).toEqual({ field: 'to', message: MSG.sameBox });
  });

  it('ย้ายออกจากกล่องหนี้ไม่ได้ (BR6.2)', () => {
    expect(move(BOX_DEBT, BOX_DAILY, '10').error).toEqual({ field: 'from', message: MSG.fromDebt });
  });

  it('ย้ายเข้ากล่องหนี้คือการจ่ายหนี้ และห้ามเกินหนี้คงเหลือ (BR6.3, BR6.4)', () => {
    const w = sampleWallet();
    const paid = move(BOX_SAVING, BOX_DEBT, '2000', w).ok!;
    expect(paid.entries.at(-1)).toMatchObject({ kind: 'debtPayment', source: 'box' });
    expect(totalDebt(paid)).toBe(1_000_000);
    expect(move(BOX_SAVING, BOX_DEBT, '12000.01', w).error?.message).toBe(overpay(1_200_000));
  });

  it('จำนวนเงินผิดรูปแบบหรือกล่องที่ไม่มีอยู่ถูกปฏิเสธ', () => {
    expect(move(BOX_SAVING, BOX_DAILY, '').error?.message).toBe(MSG.amtEmpty);
    expect(move(BOX_SAVING, BOX_DAILY, '1.234').error?.message).toBe(MSG.amtFormat);
    expect(move(BOX_SAVING, 999, '1').error?.field).toBe('to');
  });
});

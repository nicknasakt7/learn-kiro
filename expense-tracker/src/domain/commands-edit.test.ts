import { BOX_DAILY, BOX_DEBT, BOX_SAVING, NOW, must, sampleWallet, withSpend } from '@/test/fixtures';
import { deleteBox, deleteEntry, editEntry, moveMoney, recordEntry } from './commands';
import { MSG, deleteNegative, editNegative } from './errors';
import { boxBalance } from './queries';
import type { Wallet } from './types';

const OPENING_DAILY = 2;

function withMove(): { wallet: Wallet; outId: number; inId: number } {
  const wallet = must(moveMoney(sampleWallet(), { fromId: BOX_SAVING, toId: BOX_DAILY, amount: '1000' }, NOW));
  const [out, inn] = wallet.entries.slice(-2);
  return { wallet, outId: out.id, inId: inn.id };
}

describe('คำสั่งแก้และลบรายการ (WF6, BR5)', () => {
  it('แก้จำนวนและบันทึกช่วยจำของรายการเดี่ยว ยอดคำนวณใหม่', () => {
    const w = withSpend(sampleWallet(), BOX_DAILY, '100');
    const spendId = w.entries.at(-1)!.id;
    const r = editEntry(w, { entryId: spendId, amount: '150.50', note: ' แก้แล้ว ' }).ok!;
    expect(boxBalance(r, BOX_DAILY)).toBe(350000 - 15050);
    expect(r.entries.at(-1)).toMatchObject({ amount: 15050, note: 'แก้แล้ว' });
  });

  it('รายการคู่: แก้จำนวนเปลี่ยนทั้งสองฝั่ง (BR5.2)', () => {
    const { wallet, outId, inId } = withMove();
    const r = editEntry(wallet, { entryId: outId, amount: '400' }).ok!;
    expect(r.entries.find((e) => e.id === outId)!.amount).toBe(40000);
    expect(r.entries.find((e) => e.id === inId)!.amount).toBe(40000);
    expect(boxBalance(r, BOX_DAILY)).toBe(350000 + 40000);
  });

  it('แก้แล้วทำให้ยอดกล่องติดลบถูกปฏิเสธ และไม่มีอะไรเปลี่ยนทั้งคู่ (BR5.4)', () => {
    const { wallet, inId } = withMove();
    const w = withSpend(wallet, BOX_DAILY, '4000');
    const r = editEntry(w, { entryId: inId, amount: '100' });
    expect(r.error).toEqual({ field: 'amount', message: editNegative('ใช้จ่ายรายวัน') });
    expect(w.entries.find((e) => e.id === inId)!.amount).toBe(100000);
  });

  it('รายการ opening แก้เป็น 0 ได้ แต่รายการอื่นแก้เป็น 0 ไม่ได้ (BR5.1)', () => {
    const w = sampleWallet();
    expect(boxBalance(editEntry(w, { entryId: OPENING_DAILY, amount: '0' }).ok!, BOX_DAILY)).toBe(0);
    const spent = withSpend(w, BOX_DAILY, '10');
    expect(editEntry(spent, { entryId: spent.entries.at(-1)!.id, amount: '0' }).error?.message).toBe(MSG.amtZero);
  });

  it('ลบรายการ opening ไม่ได้ (BR5.1)', () => {
    expect(deleteEntry(sampleWallet(), OPENING_DAILY).error?.message).toBe(MSG.openingNoDelete);
  });

  it('ลบรายการคู่ ลบทั้งสองฝั่ง (BR5.2)', () => {
    const { wallet, outId, inId } = withMove();
    const r = deleteEntry(wallet, inId).ok!;
    expect(r.entries.some((e) => e.id === outId || e.id === inId)).toBe(false);
    expect(boxBalance(r, BOX_SAVING)).toBe(1_800_000);
    expect(boxBalance(r, BOX_DAILY)).toBe(350_000);
  });

  it('ลบรายการที่ทำให้ยอดกล่องติดลบถูกปฏิเสธ (BR5.4)', () => {
    const w = withSpend(
      must(recordEntry(sampleWallet(), { boxId: BOX_DAILY, kind: 'add', amount: '500' }, NOW)),
      BOX_DAILY,
      '4000',
    );
    const addId = w.entries.find((e) => e.kind === 'add')!.id;
    expect(deleteEntry(w, addId).error).toEqual({
      field: 'amount',
      message: deleteNegative('ใช้จ่ายรายวัน'),
    });
  });

  it('รายการที่คู่ถูกลบแล้ว แก้และลบได้ฝั่งเดียว (BR5.3)', () => {
    const { wallet, outId } = withMove();
    const orphaned = deleteBox(wallet, BOX_DAILY).ok!;
    const edited = editEntry(orphaned, { entryId: outId, amount: '200' }).ok!;
    expect(boxBalance(edited, BOX_SAVING)).toBe(1_800_000 - 20000);
    const removed = deleteEntry(orphaned, outId).ok!;
    expect(boxBalance(removed, BOX_SAVING)).toBe(1_800_000);
  });

  it('จ่ายหนี้ที่ลบแล้วหนี้กลับมา ถ้าเกินเพดานถูกปฏิเสธ', () => {
    const paid = must(recordEntry(sampleWallet(), { boxId: BOX_DEBT, kind: 'debtPayment', amount: '100', source: 'outside' }, NOW));
    const r = deleteEntry(paid, paid.entries.at(-1)!.id).ok!;
    expect(boxBalance(r, BOX_DEBT)).toBe(1_200_000);
  });

  it('รายการที่ไม่มีอยู่ถูกปฏิเสธ', () => {
    expect(editEntry(sampleWallet(), { entryId: 999, amount: '1' }).error?.message).toBe(MSG.entryMissing);
    expect(deleteEntry(sampleWallet(), 999).error?.message).toBe(MSG.entryMissing);
  });
});

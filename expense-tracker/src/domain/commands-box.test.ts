import { BOX_DAILY, BOX_DEBT, BOX_SAVING, NOW, must, sampleWallet } from '@/test/fixtures';
import { createBox, createWallet, deleteBox, moveMoney, updateBox } from './commands';
import { MSG } from './errors';
import { boxBalance, totalAvailable } from './queries';

describe('คำสั่งกล่อง: สร้าง แก้ชื่อ ลบ (WF1, WF4, WF5)', () => {
  it('สร้างกล่องพร้อมรายการยอดเริ่มต้นในคำสั่งเดียว (BR1.4)', () => {
    const result = createBox(
      createWallet(),
      { name: '  ใช้จ่ายรายวัน ', type: 'daily', opening: '3,500', dailyBudget: '300' },
      NOW,
    );
    const wallet = result.ok!;
    expect(wallet.boxes).toHaveLength(1);
    expect(wallet.boxes[0]).toMatchObject({ name: 'ใช้จ่ายรายวัน', type: 'daily', dailyBudget: 30000 });
    expect(wallet.entries).toHaveLength(1);
    expect(wallet.entries[0]).toMatchObject({ kind: 'opening', amount: 350000, boxId: wallet.boxes[0].id });
    expect(boxBalance(wallet, wallet.boxes[0].id)).toBe(350000);
  });

  it('ยอดเริ่มต้น 0 ได้ แต่ค่าติดลบหรือไม่ใช่ตัวเลขถูกปฏิเสธ (BR1.4)', () => {
    const base = createWallet();
    expect(createBox(base, { name: 'A', type: 'saving', opening: '0' }, NOW).ok).toBeDefined();
    for (const bad of ['-1', 'abc', '']) {
      const r = createBox(base, { name: 'A', type: 'saving', opening: bad }, NOW);
      expect(r.error).toEqual({ field: 'opening', message: MSG.opening });
    }
  });

  it('ชื่อว่างหรือซ้ำ (ไม่สนตัวพิมพ์และช่องว่างหน้าหลัง) ถูกปฏิเสธ (BR1.1, BR1.2)', () => {
    const w = must(createBox(createWallet(), { name: 'Food', type: 'other', opening: '0' }, NOW));
    expect(createBox(w, { name: '   ', type: 'other', opening: '0' }, NOW).error?.message).toBe(MSG.nameEmpty);
    expect(createBox(w, { name: ' food ', type: 'other', opening: '0' }, NOW).error).toEqual({
      field: 'name',
      message: MSG.nameDup,
    });
    expect(createBox(w, { name: 'x'.repeat(41), type: 'other', opening: '0' }, NOW).error?.message).toBe(
      MSG.nameLong,
    );
  });

  it('งบต่อวันต้องมากกว่า 0 หรือว่าง และมีได้เฉพาะกล่องเงินใช้รายวัน (BR1.5)', () => {
    const base = createWallet();
    const daily = (budget: string) =>
      createBox(base, { name: 'D', type: 'daily', opening: '10', dailyBudget: budget }, NOW);
    expect(daily('0').error).toEqual({ field: 'dailyBudget', message: MSG.budget });
    expect(daily('abc').error?.message).toBe(MSG.budget);
    expect(daily('').ok?.boxes[0].dailyBudget).toBeNull();
    const saving = createBox(base, { name: 'S', type: 'saving', opening: '10', dailyBudget: '50' }, NOW);
    expect(saving.ok?.boxes[0].dailyBudget).toBeNull();
  });

  it('คำสั่งที่ไม่ผ่านไม่เปลี่ยน Wallet เดิม (BR2.5)', () => {
    const original = sampleWallet();
    const snapshot = JSON.stringify(original);
    createBox(original, { name: 'ใช้จ่ายรายวัน', type: 'other', opening: '1' }, NOW);
    expect(JSON.stringify(original)).toBe(snapshot);
  });

  it('แก้ชื่อและงบได้ ประเภทและยอดไม่เปลี่ยน (BR1.7, BR1.3)', () => {
    const w = sampleWallet();
    const r = updateBox(w, { boxId: BOX_DAILY, name: 'เงินกินข้าว', dailyBudget: '250.50' }).ok!;
    expect(r.boxes[0]).toMatchObject({ name: 'เงินกินข้าว', type: 'daily', dailyBudget: 25050 });
    expect(boxBalance(r, BOX_DAILY)).toBe(350000);
    expect(updateBox(w, { boxId: BOX_DAILY, name: 'เงินเก็บฉุกเฉิน' }).error?.message).toBe(MSG.nameDup);
    expect(updateBox(w, { boxId: BOX_DAILY, name: 'ใช้จ่ายรายวัน' }).ok).toBeDefined();
  });

  it('ลบกล่อง: รายการของกล่องหาย รายการคู่ในกล่องอื่นกลายเป็นรายการที่คู่ถูกลบและยอดไม่เปลี่ยน (BR1.6)', () => {
    const moved = must(moveMoney(sampleWallet(), { fromId: BOX_SAVING, toId: BOX_DAILY, amount: '1000' }, NOW));
    const savingBefore = boxBalance(moved, BOX_SAVING);
    const after = deleteBox(moved, BOX_DAILY).ok!;
    expect(after.boxes.map((b) => b.id)).toEqual([BOX_SAVING, BOX_DEBT]);
    expect(after.entries.some((e) => e.boxId === BOX_DAILY)).toBe(false);
    const orphan = after.entries.find((e) => e.kind === 'transferOut')!;
    expect(orphan).toMatchObject({ counterpartDeleted: true, pairId: null, counterpartName: 'ใช้จ่ายรายวัน' });
    expect(boxBalance(after, BOX_SAVING)).toBe(savingBefore);
    expect(totalAvailable(after)).toBe(savingBefore);
  });

  it('ลบกล่องที่ไม่มีอยู่คืน error', () => {
    expect(deleteBox(sampleWallet(), 999).error?.message).toBe(MSG.boxMissing);
  });
});

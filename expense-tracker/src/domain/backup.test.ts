import { BOX_SAVING, NOW, sampleWallet, withSpend } from '@/test/fixtures';
import { backupFileName, exportBackup, parseBackup, validateWallet } from './backup';
import { MSG } from './errors';
import type { Wallet } from './types';

const roundTrip = (wallet: Wallet) => parseBackup(JSON.stringify(exportBackup(wallet, NOW)));
const mutate = (fn: (w: Wallet) => void): unknown => {
  const w = JSON.parse(JSON.stringify(sampleWallet())) as Wallet;
  fn(w);
  return w;
};

describe('backup (BR7.3, BR7.4)', () => {
  it('ตั้งชื่อไฟล์ตามวันที่เครื่อง', () => {
    expect(backupFileName(new Date(2026, 0, 5, 23, 30))).toBe('kluengngoen-2026-01-05.json');
  });

  it('ส่งออกแล้วนำเข้ากลับได้ข้อมูลเท่าเดิม', () => {
    const wallet = withSpend(sampleWallet(), 1, '120.50');
    const result = roundTrip(wallet);
    expect(result.ok).toEqual(wallet);
  });

  it('ไฟล์ที่ไม่ใช่ JSON หรือไม่ใช่ไฟล์ของแอปคืน E-IMPORT-FILE', () => {
    expect(parseBackup('ไม่ใช่ json').error?.message).toBe(MSG.importFile);
    expect(parseBackup('{"app":"other","schemaVersion":1,"wallet":{}}').error?.message).toBe(
      MSG.importFile,
    );
    expect(parseBackup('[1,2,3]').error?.message).toBe(MSG.importFile);
  });

  it('ไฟล์ของแอปแต่ข้อมูลขาดหรือชนิดผิดคืน E-IMPORT-DATA', () => {
    const noBoxes = parseBackup('{"app":"kluengngoen","schemaVersion":1,"wallet":{"schemaVersion":1,"nextId":1}}');
    expect(noBoxes.error?.message).toMatch(/^นำเข้าไม่ได้: /);
    const text = JSON.stringify({
      ...exportBackup(sampleWallet(), NOW),
      wallet: mutate((w) => {
        w.entries[0].amount = 12.5;
      }),
    });
    expect(parseBackup(text).error?.message).toMatch(/จำนวนเงิน/);
  });

  it('ปฏิเสธรุ่นของรูปแบบข้อมูลที่ใหม่กว่าแอป', () => {
    const result = validateWallet(mutate((w) => void (w.schemaVersion = 99)));
    expect(result.error?.message).toMatch(/รุ่นใหม่กว่า/);
  });

  it('ปฏิเสธรายการที่อ้างถึงกล่องที่ไม่มี', () => {
    const result = validateWallet(mutate((w) => void (w.entries[0].boxId = 999)));
    expect(result.error?.message).toMatch(/กล่องที่ไม่มีอยู่/);
  });

  it('ปฏิเสธจำนวนเงินเกินเพดานและยอดกล่องที่ติดลบ', () => {
    const tooBig = validateWallet(mutate((w) => void (w.entries[0].amount = 1_000_000_000)));
    expect(tooBig.error?.message).toMatch(/จำนวนเงิน/);
    const negative = validateWallet(
      mutate((w) => {
        w.entries.push({
          id: 50,
          boxId: BOX_SAVING,
          kind: 'spend',
          amount: 99_999_900,
          note: '',
          at: NOW.toISOString(),
          pairId: null,
          counterpartName: null,
          counterpartDeleted: false,
        });
        w.nextId = 51;
      }),
    );
    expect(negative.error?.message).toMatch(/ติดลบ/);
  });

  it('ปฏิเสธรายการคู่ที่อ้างถึงกันไม่ครบ', () => {
    const result = validateWallet(mutate((w) => void (w.entries[0].pairId = 4)));
    expect(result.error?.message).toMatch(/คู่/);
  });
});

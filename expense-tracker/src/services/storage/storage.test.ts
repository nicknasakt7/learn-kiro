import { exportBackup, parseBackup } from '@/domain/backup';
import { createWallet } from '@/domain/commands';
import { MSG } from '@/domain/errors';
import { NOW, sampleWallet, withSpend } from '@/test/fixtures';
import { LocalStorageAdapter, STORAGE_KEY } from './local-storage-adapter';
import { MemoryAdapter } from './memory-adapter';

describe('LocalStorageAdapter (BR7.1, BR7.2)', () => {
  it('ยังไม่มีข้อมูลเริ่มด้วย Wallet ว่าง', () => {
    const result = new LocalStorageAdapter().load();
    expect(result.status).toBe('empty');
    expect(result.wallet).toEqual(createWallet());
  });

  it('บันทึกแล้วโหลดได้ค่าเดิม', () => {
    const adapter = new LocalStorageAdapter();
    const wallet = withSpend(sampleWallet(), 1, '45.25');
    expect(adapter.save(wallet)).toBe(true);
    const loaded = new LocalStorageAdapter().load();
    expect(loaded.status).toBe('ok');
    expect(loaded.wallet).toEqual(wallet);
  });

  it('เขียนไม่ได้ (โควตาเต็ม) คืน false ไม่โยน exception', () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('quota', 'QuotaExceededError');
      },
      removeItem: () => {},
    } as unknown as Storage;
    expect(new LocalStorageAdapter(() => storage).save(sampleWallet())).toBe(false);
  });

  it('เข้าถึง localStorage ไม่ได้ตอนเปิดแอปคืนสถานะ unavailable', () => {
    const adapter = new LocalStorageAdapter(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const result = adapter.load();
    expect(result.status).toBe('unavailable');
    expect(result.wallet).toEqual(createWallet());
    expect(adapter.save(sampleWallet())).toBe(false);
  });

  it('ข้อมูลเสียคืนสถานะ corrupt และเก็บสำเนาข้อมูลดิบไว้ก่อนถูกทับ', () => {
    localStorage.setItem(STORAGE_KEY, '{"schemaVersion":1,');
    const result = new LocalStorageAdapter().load();
    expect(result.status).toBe('corrupt');
    expect(result.wallet).toEqual(createWallet());
    expect(localStorage.getItem(`${STORAGE_KEY}-corrupt`)).toBe('{"schemaVersion":1,');
  });

  it('ข้อมูลที่รูปแบบถูกแต่ผิดกฎ (ยอดติดลบ) ถือว่า corrupt', () => {
    const wallet = sampleWallet();
    wallet.entries[0].amount = 1; // ทำให้กล่องอื่นผิดไม่ได้ จึงเพิ่มรายการใช้เงินเกินยอด
    wallet.entries.push({ ...wallet.entries[0], id: 99, kind: 'spend', amount: 5 });
    wallet.nextId = 100;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
    expect(new LocalStorageAdapter().load().status).toBe('corrupt');
  });
});

describe('Domain กับ Storage: นำเข้าไฟล์สำรอง (WF8)', () => {
  it('ไฟล์ที่ถูกต้องแทนที่ข้อมูลเดิมทั้งหมดและโหลดกลับมาได้', () => {
    const adapter = new MemoryAdapter(withSpend(sampleWallet(), 1, '10'));
    const incoming = sampleWallet();
    const parsed = parseBackup(JSON.stringify(exportBackup(incoming, NOW)));
    expect(parsed.error).toBeUndefined();
    adapter.save(parsed.ok!);
    expect(adapter.load().wallet).toEqual(incoming);
  });

  it('ไฟล์ผิดรูปแบบถูกปฏิเสธและข้อมูลเดิมไม่เปลี่ยน', () => {
    const original = sampleWallet();
    const adapter = new MemoryAdapter(original);
    const parsed = parseBackup('{"hello":"world"}');
    expect(parsed.error?.message).toBe(MSG.importFile);
    expect(adapter.load().wallet).toEqual(original);
    expect(adapter.saveCount).toBe(0);
  });

  it('MemoryAdapter ที่ตั้งให้เขียนไม่ได้คืน false', () => {
    expect(new MemoryAdapter(null, { failSave: true }).save(createWallet())).toBe(false);
  });
});

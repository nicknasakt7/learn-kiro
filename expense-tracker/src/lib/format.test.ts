import { formatAmount, formatBaht, formatWhen, localDateKey, satangToInput } from './format';

describe('format', () => {
  it('แสดงเป็นบาท 2 ตำแหน่ง คั่นหลักพัน', () => {
    expect(formatAmount(0)).toBe('0.00');
    expect(formatAmount(5)).toBe('0.05');
    expect(formatAmount(350000)).toBe('3,500.00');
    expect(formatAmount(999_999_999)).toBe('9,999,999.99');
  });

  it('formatBaht ต่อหน่วยบาท', () => {
    expect(formatBaht(12050)).toBe('120.50 บาท');
  });

  it('แปลงสตางค์กลับเป็นข้อความในช่องกรอก', () => {
    expect(satangToInput(350000)).toBe('3500');
    expect(satangToInput(12050)).toBe('120.5');
    expect(satangToInput(12005)).toBe('120.05');
  });

  it('localDateKey ใช้เวลาของเครื่อง', () => {
    expect(localDateKey(new Date(2026, 11, 8, 23, 59))).toBe('2026-12-08');
    expect(localDateKey(new Date(2026, 0, 3, 0, 1))).toBe('2026-01-03');
  });

  it('formatWhen บอก "วันนี้" สำหรับรายการของวันนี้', () => {
    const now = new Date(2026, 11, 8, 15, 0);
    const today = new Date(2026, 11, 8, 9, 5).toISOString();
    const older = new Date(2026, 11, 1, 9, 5).toISOString();
    expect(formatWhen(today, now)).toMatch(/^วันนี้/);
    expect(formatWhen(older, now)).not.toMatch(/^วันนี้/);
  });
});

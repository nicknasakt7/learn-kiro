import { MSG } from './errors';
import { parseMoney } from './money';

describe('parseMoney (BR2.1, BR2.2)', () => {
  it('แปลงค่าปกติเป็นสตางค์', () => {
    expect(parseMoney('120')).toEqual({ ok: 12000 });
    expect(parseMoney('120.5')).toEqual({ ok: 12050 });
    expect(parseMoney('0.07')).toEqual({ ok: 7 });
  });

  it('ตัดจุลภาคและช่องว่างออก', () => {
    expect(parseMoney(' 1,234.50 ')).toEqual({ ok: 123450 });
  });

  it('ไม่เกิดเศษทศนิยมจากเลขลอยตัว (19.99 และ 1.15)', () => {
    expect(parseMoney('19.99')).toEqual({ ok: 1999 });
    expect(parseMoney('1.15')).toEqual({ ok: 115 });
    expect(parseMoney('4.35')).toEqual({ ok: 435 });
  });

  it('ปฏิเสธทศนิยมเกิน 2 ตำแหน่ง และรูปแบบที่ไม่ใช่ตัวเลข', () => {
    expect(parseMoney('1.234').error?.message).toBe(MSG.amtFormat);
    expect(parseMoney('abc').error?.message).toBe(MSG.amtFormat);
    expect(parseMoney('1e3').error?.message).toBe(MSG.amtFormat);
  });

  it('ปฏิเสธค่าว่าง', () => {
    expect(parseMoney('').error?.message).toBe(MSG.amtEmpty);
    expect(parseMoney('   ').error?.message).toBe(MSG.amtEmpty);
  });

  it('ปฏิเสธค่าติดลบ', () => {
    expect(parseMoney('-5').error?.message).toBe(MSG.amtFormat);
  });

  it('ปฏิเสธ 0 ยกเว้นอนุญาตให้เป็น 0 (ยอดเริ่มต้น)', () => {
    expect(parseMoney('0').error?.message).toBe(MSG.amtZero);
    expect(parseMoney('0.00').error?.message).toBe(MSG.amtZero);
    expect(parseMoney('0', { allowZero: true })).toEqual({ ok: 0 });
  });

  it('รับ 9,999,999.99 พอดี และปฏิเสธที่เกินเพดาน', () => {
    expect(parseMoney('9999999.99')).toEqual({ ok: 999_999_999 });
    expect(parseMoney('10000000').error?.message).toBe(MSG.amtMax);
    expect(parseMoney('99999999999999999999').error?.message).toBe(MSG.amtMax);
  });
});

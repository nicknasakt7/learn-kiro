import { MSG } from './errors';
import { MAX_SATANG, fail, ok, type Result, type Satang } from './types';

interface ParseOptions {
  /** ยอดเริ่มต้นรับ 0 ได้ (BR1.4) */
  allowZero?: boolean;
}

/**
 * แปลงข้อความจำนวนเงินบาทเป็นสตางค์ครั้งเดียว ไม่ผ่านเลขทศนิยม (BR2.2)
 * กฎตาม BR2.1: ว่าง, รูปแบบผิด, ไม่เกิน 0, เกินเพดาน
 */
export function parseMoney(text: string, options: ParseOptions = {}): Result<Satang> {
  const cleaned = text.replace(/,/g, '').trim();
  if (cleaned === '') return fail('amount', MSG.amtEmpty);
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(cleaned);
  if (!match) return fail('amount', MSG.amtFormat);

  const wholeText = match[1].replace(/^0+(?=\d)/, '');
  // ตัวเลขยาวเกินเพดานแน่นอน ไม่ต้องแปลง กันค่าเกินช่วงจำนวนเต็มปลอดภัย
  if (wholeText.length > 10) return fail('amount', MSG.amtMax);

  const decimals = (match[2] ?? '').padEnd(2, '0');
  const satang = Number(wholeText) * 100 + Number(decimals);
  if (satang === 0 && !options.allowZero) return fail('amount', MSG.amtZero);
  if (satang > MAX_SATANG) return fail('amount', MSG.amtMax);
  return ok(satang);
}

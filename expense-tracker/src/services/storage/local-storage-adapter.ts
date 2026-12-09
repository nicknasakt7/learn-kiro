import { validateWallet } from '@/domain/backup';
import { createWallet } from '@/domain/commands';
import type { Wallet } from '@/domain/types';
import type { LoadResult, StoragePort } from './storage-port';

export const STORAGE_KEY = 'kluengngoen-wallet-v1';
const PROBE_KEY = `${STORAGE_KEY}-probe`;
const CORRUPT_KEY = `${STORAGE_KEY}-corrupt`;

type StorageGetter = () => Storage;

/**
 * เก็บใน localStorage ของเบราว์เซอร์ จับ error ตอนอ่านหรือเขียนไม่ได้ (BR7.1, BR7.2)
 * รับ getter เพื่อให้การเข้าถึง localStorage (ที่อาจโยน SecurityError) เกิดในบล็อก try
 */
export class LocalStorageAdapter implements StoragePort {
  constructor(
    private readonly getStorage: StorageGetter = () => window.localStorage,
    private readonly key: string = STORAGE_KEY,
  ) {}

  load(): LoadResult {
    let storage: Storage;
    let raw: string | null;
    try {
      storage = this.getStorage();
      raw = storage.getItem(this.key);
      // ลองเขียนจริงหนึ่งครั้ง เพราะบางเบราว์เซอร์อ่านได้แต่เขียนไม่ได้ (โหมดส่วนตัว)
      storage.setItem(PROBE_KEY, '1');
      storage.removeItem(PROBE_KEY);
    } catch {
      return { wallet: createWallet(), status: 'unavailable' };
    }
    if (raw === null) return { wallet: createWallet(), status: 'empty' };

    try {
      const checked = validateWallet(JSON.parse(raw));
      if (checked.ok) return { wallet: checked.ok, status: 'ok' };
    } catch {
      // ตกไปที่ corrupt ด้านล่าง
    }
    // เก็บสำเนาข้อมูลดิบไว้ก่อนที่การบันทึกครั้งถัดไปจะทับ
    try {
      storage.setItem(CORRUPT_KEY, raw);
    } catch {
      // เก็บสำเนาไม่ได้ก็ข้าม
    }
    return { wallet: createWallet(), status: 'corrupt' };
  }

  save(wallet: Wallet): boolean {
    try {
      this.getStorage().setItem(this.key, JSON.stringify(wallet));
      return true;
    } catch {
      return false;
    }
  }
}

import { createWallet } from '@/domain/commands';
import type { Wallet } from '@/domain/types';
import type { LoadResult, LoadStatus, StoragePort } from './storage-port';

/** ที่เก็บในหน่วยความจำ ใช้ใน test ให้ไม่ขึ้นกับเบราว์เซอร์จริง */
export class MemoryAdapter implements StoragePort {
  saved: Wallet | null;
  saveCount = 0;

  constructor(
    initial: Wallet | null = null,
    private readonly options: { status?: LoadStatus; failSave?: boolean } = {},
  ) {
    this.saved = initial;
  }

  load(): LoadResult {
    if (this.options.status === 'unavailable' || this.options.status === 'corrupt') {
      return { wallet: createWallet(), status: this.options.status };
    }
    if (this.saved === null) return { wallet: createWallet(), status: 'empty' };
    return { wallet: this.saved, status: 'ok' };
  }

  save(wallet: Wallet): boolean {
    if (this.options.failSave) return false;
    this.saved = wallet;
    this.saveCount += 1;
    return true;
  }
}

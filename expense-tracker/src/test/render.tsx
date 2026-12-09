import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { AppProviders } from '@/app/providers';
import type { Wallet } from '@/domain/types';
import { MemoryAdapter } from '@/services/storage/memory-adapter';
import type { StoragePort } from '@/services/storage/storage-port';

interface RenderAppOptions {
  wallet?: Wallet;
  storage?: StoragePort;
  /** ลิงก์ตรงตอนเปิดแอป เช่น "#detail-1" */
  hash?: string;
}

/** render ทั้งแอปพร้อม WalletProvider และ Toaster โดยใช้ที่เก็บในหน่วยความจำ */
export function renderApp(options: RenderAppOptions = {}) {
  const storage = options.storage ?? new MemoryAdapter(options.wallet ?? null);
  window.location.hash = options.hash ?? '';
  const user = userEvent.setup();
  const utils = render(
    <AppProviders storage={storage}>
      <App />
    </AppProviders>,
  );
  return { user, storage, ...utils };
}

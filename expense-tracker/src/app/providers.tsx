import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Result, Wallet } from '@/domain/types';
import { WalletContext, type RunResult, type WalletContextValue } from '@/hooks/use-wallet';
import { LocalStorageAdapter } from '@/services/storage/local-storage-adapter';
import type { StoragePort } from '@/services/storage/storage-port';
import { Toaster } from '@/components/ui/sonner';

interface WalletProviderProps {
  storage?: StoragePort;
  children: ReactNode;
}

const defaultStorage = new LocalStorageAdapter();

/** ถือ wallet แหล่งเดียวของแอป และบันทึกผ่าน Storage port ทุกครั้งที่คำสั่งสำเร็จ */
export function WalletProvider({ storage = defaultStorage, children }: WalletProviderProps) {
  const [initial] = useState(() => storage.load());
  const [wallet, setWallet] = useState<Wallet>(initial.wallet);
  const [storageOk, setStorageOk] = useState(initial.status !== 'unavailable');
  const walletRef = useRef<Wallet>(initial.wallet);

  const commit = useCallback(
    (next: Wallet) => {
      walletRef.current = next;
      setWallet(next);
      const saved = storage.save(next);
      setStorageOk(saved);
      return saved;
    },
    [storage],
  );

  const run = useCallback(
    (command: (wallet: Wallet) => Result<Wallet>): RunResult => {
      const result = command(walletRef.current);
      const persisted = result.ok ? commit(result.ok) : true;
      return { ...result, persisted };
    },
    [commit],
  );

  const value = useMemo<WalletContextValue>(
    () => ({ wallet, loadStatus: initial.status, storageOk, run, replace: commit }),
    [wallet, initial.status, storageOk, run, commit],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

/** WalletProvider และ Toaster ของทั้งแอป */
export function AppProviders({ storage, children }: WalletProviderProps) {
  return (
    <WalletProvider storage={storage}>
      {children}
      <Toaster position="top-center" duration={3000} />
    </WalletProvider>
  );
}

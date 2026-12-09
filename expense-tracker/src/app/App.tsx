import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { canTransfer } from '@/domain/queries';
import { DataScreen } from '@/features/backup/screens/DataScreen';
import { BoxDetailScreen } from '@/features/boxes/screens/BoxDetailScreen';
import { BoxFormScreen } from '@/features/boxes/screens/BoxFormScreen';
import { HomeScreen } from '@/features/boxes/screens/HomeScreen';
import { EntryEditScreen } from '@/features/entries/screens/EntryEditScreen';
import { EntryFormScreen } from '@/features/entries/screens/EntryFormScreen';
import { MoveSheet } from '@/features/transfer/components/MoveSheet';
import { useHashRoute } from '@/hooks/use-hash-route';
import { useWallet } from '@/hooks/use-wallet';
import type { Route } from './router';

interface MoveRequest {
  key: number;
  fromId?: number;
  toId?: number;
  /** ปุ่มที่เปิดแผ่น เพื่อคืนโฟกัสเมื่อปิด (AC3.2.4) */
  opener?: HTMLElement | null;
}

function routeKey(route: Route): string {
  return JSON.stringify(route);
}

/** ถือหน้าจอ (route จาก hash) และแผ่นย้ายเงิน (overlay) ทีละอัน */
export function App() {
  const { wallet } = useWallet();
  const [route, navigate] = useHashRoute();
  const [move, setMove] = useState<MoveRequest | null>(null);

  const openMove = useCallback((fromId?: number, toId?: number) => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setMove((prev) => ({ key: (prev?.key ?? 0) + 1, fromId, toId, opener }));
  }, []);

  // ย้ายโฟกัสไปหัวข้อของหน้าใหม่ ถ้าหน้านั้นไม่ได้ย้ายโฟกัสไปช่องกรอกเอง (WCAG 2.4.3)
  const key = routeKey(route);
  useEffect(() => {
    const active = document.activeElement;
    if (!active || active === document.body || !document.querySelector('main')?.contains(active)) {
      document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    }
  }, [key]);

  const sheet: MoveRequest | null =
    move ?? (route.name === 'move' && canTransfer(wallet) ? { key: 0 } : null);
  const closeSheet = () => {
    const opener = move?.opener;
    setMove(null);
    // คืนโฟกัสหลังแผ่นปิดเสร็จ ไม่งั้นไลบรารีแผ่นจะย้ายโฟกัสไปที่ body
    if (opener) setTimeout(() => opener.isConnected && opener.focus(), 0);
    if (route.name === 'move') navigate({ name: 'home' });
  };

  let screen;
  switch (route.name) {
    case 'boxForm':
      screen = <BoxFormScreen key={key} boxId={route.boxId} navigate={navigate} />;
      break;
    case 'detail':
      screen = <BoxDetailScreen key={key} boxId={route.boxId} navigate={navigate} openMove={openMove} />;
      break;
    case 'record':
      screen = <EntryFormScreen key={key} boxId={route.boxId} navigate={navigate} />;
      break;
    case 'entryEdit':
      screen = <EntryEditScreen key={key} entryId={route.entryId} navigate={navigate} />;
      break;
    case 'data':
      screen = <DataScreen key={key} navigate={navigate} />;
      break;
    default:
      screen = <HomeScreen key="home" navigate={navigate} openMove={openMove} />;
  }

  return (
    <AppShell>
      {screen}
      {sheet ? (
        <MoveSheet key={sheet.key} fromId={sheet.fromId} toId={sheet.toId} onClose={closeSheet} />
      ) : null}
    </AppShell>
  );
}

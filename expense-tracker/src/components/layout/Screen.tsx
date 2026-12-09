import type { ReactNode } from 'react';
import { AppBar } from './AppBar';

interface ScreenProps {
  title: string;
  onBack?: () => void;
  action?: ReactNode;
  /** แถบปุ่มล่าง (BottomBar) */
  bottom?: ReactNode;
  children: ReactNode;
}

/** โครงหน้าจอ: หัวจอ เนื้อหา แถบปุ่มล่าง */
export function Screen({ title, onBack, action, bottom, children }: ScreenProps) {
  return (
    <>
      <AppBar title={title} onBack={onBack} action={action} />
      <main className="grid flex-1 grid-cols-[minmax(0,1fr)] content-start gap-3 p-4 pb-6">{children}</main>
      {bottom}
    </>
  );
}

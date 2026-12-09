import type { ReactNode } from 'react';

/** แถบปุ่มล่าง รองรับ safe area ของ iPhone ปุ่มข้างในแบ่งความกว้างเท่ากัน */
export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <div className="bg-card sticky bottom-0 z-10 flex gap-2 px-4 pt-3 pb-[calc(var(--ds-space-4)+env(safe-area-inset-bottom))] shadow-[0_-4px_14px_rgba(15,23,42,.08)] *:flex-1">
      {children}
    </div>
  );
}

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';

export const LONG_PRESS_MS = 500;
export const MOVE_TOLERANCE_PX = 8;

export interface DragState {
  fromId: number;
  x: number;
  y: number;
  targetId: number | null;
}

interface Options {
  /** ลากได้เมื่อมีตั้งแต่ 2 กล่อง (BR6.1) */
  enabled: boolean;
  onOpen: (boxId: number) => void;
  onDrop: (fromId: number, toId: number) => void;
}

type Phase = 'idle' | 'pressed' | 'lifted' | 'dragging';

/**
 * กดค้าง 500 ms โดยนิ้วขยับไม่เกิน 8px แล้วลากการ์ดไปวางบนอีกกล่อง (BR6.5)
 * state machine ตาม functional-spec.md: Idle, Pressed, Lifted, Dragging, OverTarget
 * - ขยับเกิน 8px ก่อนครบเวลา = เลื่อนหน้าจอ (กลับ Idle)
 * - ปล่อยก่อนครบเวลา = เปิดหน้ากล่อง
 * - ปล่อยบนกล่องอื่นที่ครบเวลา = onDrop(from, to) ปล่อยบนที่ว่างหรือกล่องเดิม = ไม่มีอะไรเกิด
 */
export function useLongPressDrag({ enabled, onOpen, onDrop }: Options) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const phase = useRef<Phase>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = useRef<{ x: number; y: number; id: number; pointerId: number } | null>(null);
  const target = useRef<number | null>(null);
  const blockScroll = useRef<((e: TouchEvent) => void) | null>(null);

  const reset = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    start.current = null;
    target.current = null;
    phase.current = 'idle';
    if (blockScroll.current) {
      document.removeEventListener('touchmove', blockScroll.current);
      blockScroll.current = null;
    }
    setDrag(null);
  }, []);

  useEffect(() => reset, [reset]);

  const targetAt = (x: number, y: number, fromId: number): number | null => {
    const el = document.elementFromPoint?.(x, y)?.closest<HTMLElement>('[data-box-id]');
    if (!el || el.dataset.ghost === 'true') return null;
    const id = Number(el.dataset.boxId);
    return Number.isNaN(id) || id === fromId ? null : id;
  };

  const handlersFor = useCallback(
    (boxId: number) => ({
      onContextMenu: (e: React.MouseEvent<HTMLElement>) => e.preventDefault(),
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button > 0) return;
        start.current = { x: e.clientX, y: e.clientY, id: boxId, pointerId: e.pointerId };
        phase.current = 'pressed';
        if (!enabled) return;
        const el = e.currentTarget;
        timer.current = setTimeout(() => {
          timer.current = null;
          phase.current = 'lifted';
          navigator.vibrate?.(15);
          // หลังยกการ์ดแล้ว ห้ามหน้าจอเลื่อนตามนิ้ว
          blockScroll.current = (ev: TouchEvent) => ev.preventDefault();
          document.addEventListener('touchmove', blockScroll.current, { passive: false });
          try {
            el.setPointerCapture(e.pointerId);
          } catch {
            // เบราว์เซอร์บางตัวจับ pointer ไม่ได้ ลากต่อได้ด้วย event ของ element
          }
          if (start.current) {
            setDrag({ fromId: boxId, x: start.current.x, y: start.current.y, targetId: null });
          }
        }, LONG_PRESS_MS);
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const s = start.current;
        if (!s) return;
        if (phase.current === 'pressed') {
          if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > MOVE_TOLERANCE_PX) reset(); // เลื่อนหน้าจอ
          return;
        }
        phase.current = 'dragging';
        const over = targetAt(e.clientX, e.clientY, boxId);
        target.current = over;
        setDrag({ fromId: boxId, x: e.clientX, y: e.clientY, targetId: over });
      },
      onPointerUp: () => {
        const current = phase.current;
        const to = target.current;
        const wasPressed = start.current !== null;
        reset();
        if (current === 'dragging' && to !== null) onDrop(boxId, to);
        else if (current === 'pressed' && wasPressed) onOpen(boxId);
      },
      onPointerCancel: () => reset(),
    }),
    [enabled, onDrop, onOpen, reset],
  );

  return { drag, handlersFor };
}

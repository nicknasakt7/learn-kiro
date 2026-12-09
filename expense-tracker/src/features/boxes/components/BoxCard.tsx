import type { KeyboardEvent, PointerEvent } from 'react';
import { BOX_TYPE_LABEL, type Box, type Satang } from '@/domain/types';
import { Card } from '@/components/ui/card';
import { formatAmount, formatBaht } from '@/lib/format';
import { cn } from '@/lib/utils';
import { BOX_ACCENT, BOX_BADGE } from '../box-style';
import { BudgetMeter } from './BudgetMeter';

export interface BoxCardHandlers {
  onPointerDown?: (e: PointerEvent<HTMLElement>) => void;
  onPointerMove?: (e: PointerEvent<HTMLElement>) => void;
  onPointerUp?: (e: PointerEvent<HTMLElement>) => void;
  onPointerCancel?: (e: PointerEvent<HTMLElement>) => void;
  onContextMenu?: (e: React.MouseEvent<HTMLElement>) => void;
}

interface BoxCardProps {
  box: Box;
  balance: Satang;
  spentToday: Satang;
  /** แตะหรือกด Enter/Space เพื่อเปิดหน้ากล่อง */
  onOpen?: (boxId: number) => void;
  handlers?: BoxCardHandlers;
  /** ต้นทางที่กำลังถูกลาก */
  dragging?: boolean;
  /** ปลายทางที่วางได้ */
  dropTarget?: boolean;
  /** สำเนาที่ลอยตามนิ้ว */
  ghost?: boolean;
}

/** การ์ดกล่องบนหน้าแรก (BR3.4, BR6.5) role=button อ่านออกเสียงเป็น "ชื่อ, ประเภท, ยอด" */
export function BoxCard({
  box,
  balance,
  spentToday,
  onOpen,
  handlers,
  dragging,
  dropTarget,
  ghost,
}: BoxCardProps) {
  const isDebt = box.type === 'debt';
  const label = `${box.name}, ${BOX_TYPE_LABEL[box.type]}, ${isDebt ? 'หนี้คงเหลือ' : 'ยอด'} ${formatBaht(balance)}`;

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen?.(box.id);
    }
  };

  return (
    <Card
      role={ghost ? undefined : 'button'}
      tabIndex={ghost ? -1 : 0}
      aria-label={ghost ? undefined : label}
      aria-hidden={ghost ? true : undefined}
      data-box-id={box.id}
      onKeyDown={ghost ? undefined : onKeyDown}
      {...(ghost ? {} : handlers)}
      className={cn(
        'shadow-card cursor-pointer gap-2 border-l-4 py-3 select-none [-webkit-touch-callout:none] touch-pan-y transition-shadow hover:shadow-raised',
        BOX_ACCENT[box.type],
        dragging && 'opacity-40',
        dropTarget && 'bg-primary-soft outline-primary outline-2 -outline-offset-2 outline-dashed',
        ghost && 'shadow-sheet pointer-events-none scale-[1.02] bg-card/95',
      )}
    >
      <div className="flex items-center gap-2 px-4">
        <span
          className={cn(
            'rounded-sm px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white',
            BOX_BADGE[box.type],
          )}
        >
          {BOX_TYPE_LABEL[box.type]}
        </span>
        <span className="min-w-0 flex-1 truncate font-semibold">{box.name}</span>
        <span className="font-bold tabular-nums">{formatAmount(balance)}</span>
      </div>
      {box.type === 'daily' && box.dailyBudget ? (
        <div className="px-4">
          <BudgetMeter spent={spentToday} budget={box.dailyBudget} />
        </div>
      ) : null}
    </Card>
  );
}

import { balances, canTransfer, sortedBoxes, spentToday } from '@/domain/queries';
import type { Wallet } from '@/domain/types';
import { useLongPressDrag } from '@/features/transfer/hooks/use-long-press-drag';
import { BoxCard } from './BoxCard';

interface BoxListProps {
  wallet: Wallet;
  now: Date;
  onOpen: (boxId: number) => void;
  /** ลากการ์ดไปวางบนอีกกล่อง: เปิดแผ่นย้ายเงินพร้อมต้นทางและปลายทาง */
  onDrop: (fromId: number, toId: number) => void;
}

export function BoxList({ wallet, now, onOpen, onDrop }: BoxListProps) {
  const all = balances(wallet);
  const boxes = sortedBoxes(wallet);
  const { drag, handlersFor } = useLongPressDrag({
    enabled: canTransfer(wallet),
    onOpen,
    onDrop,
  });
  const ghostBox = drag ? boxes.find((b) => b.id === drag.fromId) : undefined;

  return (
    <>
      <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-2 p-0">
        {boxes.map((box) => (
          <li key={box.id}>
            <BoxCard
              box={box}
              balance={all[box.id]}
              spentToday={spentToday(wallet, box.id, now)}
              onOpen={onOpen}
              handlers={handlersFor(box.id)}
              dragging={drag?.fromId === box.id}
              dropTarget={drag?.targetId === box.id}
            />
          </li>
        ))}
      </ul>
      {drag && ghostBox ? (
        <div
          className="pointer-events-none fixed z-50 w-[min(420px,calc(100vw-48px))]"
          style={{ left: drag.x, top: drag.y - 36, transform: 'translateX(-50%)' }}
        >
          <BoxCard
            ghost
            box={ghostBox}
            balance={all[ghostBox.id]}
            spentToday={spentToday(wallet, ghostBox.id, now)}
          />
        </div>
      ) : null}
    </>
  );
}

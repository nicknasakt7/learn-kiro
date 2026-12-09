import type { Satang } from '@/domain/types';
import { Card } from '@/components/ui/card';
import { formatAmount } from '@/lib/format';

interface SummaryCardProps {
  totalAvailable: Satang;
  totalDebt: Satang;
}

/** เงินที่มีทั้งหมด และหนี้คงเหลือ แสดงแยกกัน ไม่หักกัน (BR3.1, BR3.2) */
export function SummaryCard({ totalAvailable, totalDebt }: SummaryCardProps) {
  return (
    <Card
      aria-label="ยอดรวม"
      role="region"
      className="from-primary to-primary-strong text-primary-foreground shadow-raised grid grid-cols-2 gap-3 bg-linear-to-br px-4"
    >
      <div>
        <div className="text-sm text-white/85">เงินที่มีทั้งหมด</div>
        <div className="text-xl font-bold tabular-nums">{formatAmount(totalAvailable)}</div>
      </div>
      <div>
        <div className="text-sm text-white/85">หนี้คงเหลือ</div>
        <div className="text-xl font-bold tabular-nums">{formatAmount(totalDebt)}</div>
      </div>
    </Card>
  );
}

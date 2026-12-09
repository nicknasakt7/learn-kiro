import { OptionSelect } from '@/components/shared/OptionSelect';
import { formatAmount } from '@/lib/format';
import type { Box, Satang } from '@/domain/types';

interface SourceSelectProps {
  /** กล่องที่ไม่ใช่หนี้ */
  boxes: Box[];
  balances: Record<number, Satang>;
  /** รหัสกล่องเป็นข้อความ, 'outside' = เงินนอกแอป, '' = ยังไม่เลือก */
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

/** แหล่งเงินสำหรับจ่ายหนี้: กล่องที่ไม่ใช่หนี้ หรือเงินนอกแอป (BR4.2) */
export function SourceSelect({ boxes, balances, value, onChange, error }: SourceSelectProps) {
  return (
    <OptionSelect
      id="source"
      label="จ่ายจาก"
      value={value}
      placeholder="เลือกแหล่งเงิน"
      hint="เงินนอกแอป: ลดเฉพาะยอดหนี้ ไม่หักกล่องใด"
      error={error}
      onChange={onChange}
      options={[
        ...boxes.map((b) => ({ value: String(b.id), label: `${b.name} (${formatAmount(balances[b.id])})` })),
        { value: 'outside', label: 'เงินนอกแอป' },
      ]}
    />
  );
}

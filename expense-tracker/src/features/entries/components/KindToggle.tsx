import type { RecordKind } from '@/domain/commands';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { KIND_LABEL } from '../entry-label';

interface KindToggleProps {
  kinds: RecordKind[];
  value: RecordKind;
  onChange: (kind: RecordKind) => void;
}

/** เลือกชนิดรายการ ตัวเลือกเปลี่ยนตามประเภทกล่อง (BR4.1) */
export function KindToggle({ kinds, value, onChange }: KindToggleProps) {
  return (
    <div className="grid gap-1.5">
      <span id="kind-label" className="text-sm font-semibold">
        ประเภทรายการ
      </span>
      <ToggleGroup
        type="single"
        value={value}
        onValueChange={(next) => next && onChange(next as RecordKind)}
        aria-labelledby="kind-label"
        spacing={1}
        className="bg-muted w-full gap-1 rounded-xl p-1"
      >
        {kinds.map((kind) => (
          <ToggleGroupItem
            key={kind}
            value={kind}
            className="text-muted-foreground data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-card flex-1 rounded-lg"
          >
            {KIND_LABEL[kind]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

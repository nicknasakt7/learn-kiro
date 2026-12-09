import { useEffect, useState } from 'react';
import { notifySaved } from '@/lib/notify';
import type { Navigate } from '@/app/router';
import { Screen } from '@/components/layout/Screen';
import { createBox, updateBox } from '@/domain/commands';
import { findBox } from '@/domain/queries';
import { useWallet } from '@/hooks/use-wallet';
import { BoxForm, type BoxFormValues } from '../components/BoxForm';

interface BoxFormScreenProps {
  /** ไม่ส่ง = สร้างกล่องใหม่ ส่ง = แก้ไขกล่องนั้น */
  boxId?: number;
  navigate: Navigate;
}

/** S2 สร้างหรือแก้ไขกล่อง (WF1, WF4) */
export function BoxFormScreen({ boxId, navigate }: BoxFormScreenProps) {
  const { wallet, run } = useWallet();
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const editing = boxId === undefined ? undefined : findBox(wallet, boxId);
  const back = () =>
    editing ? navigate({ name: 'detail', boxId: editing.id }) : navigate({ name: 'home' });

  const missing = boxId !== undefined && !editing;
  useEffect(() => {
    if (missing) navigate({ name: 'home' });
  }, [missing, navigate]);
  if (missing) return null;

  const submit = (values: BoxFormValues) => {
    if (editing) {
      const result = run((w) =>
        updateBox(w, { boxId: editing.id, name: values.name, dailyBudget: values.dailyBudget }),
      );
      if (result.error) return setErrors({ [result.error.field]: result.error.message });
      notifySaved(result.persisted, 'บันทึกแล้ว');
      navigate({ name: 'detail', boxId: editing.id });
      return;
    }
    const result = run((w) =>
      createBox(w, {
        name: values.name,
        type: values.type,
        opening: values.opening,
        dailyBudget: values.dailyBudget,
      }),
    );
    if (result.error) return setErrors({ [result.error.field]: result.error.message });
    notifySaved(result.persisted, `สร้างกล่อง ${values.name.trim()} แล้ว`);
    navigate({ name: 'home' });
  };

  return (
    <Screen title={editing ? 'แก้ไขกล่อง' : 'สร้างกล่องใหม่'} onBack={back}>
      <BoxForm editing={editing} errors={errors} onSubmit={submit} onCancel={back} />
    </Screen>
  );
}

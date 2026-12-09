import type { BoxType } from '@/domain/types';

/** สีตามชนิดกล่อง มาจาก token ของธีม (--kg-*) ผ่านคลาส bg-box-* (Tailwind ต้องเห็นชื่อคลาสเต็ม) */
export const BOX_ACCENT: Record<BoxType, string> = {
  daily: 'border-l-box-daily',
  saving: 'border-l-box-saving',
  debt: 'border-l-box-debt',
  other: 'border-l-box-other',
};

export const BOX_BADGE: Record<BoxType, string> = {
  daily: 'bg-box-daily',
  saving: 'bg-box-saving',
  debt: 'bg-box-debt',
  other: 'bg-box-other',
};

import { TriangleAlert } from 'lucide-react';
import { MSG } from '@/domain/errors';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { LoadStatus } from '@/services/storage/storage-port';

interface StorageBannerProps {
  storageOk: boolean;
  loadStatus: LoadStatus;
}

/** แถบเตือนเมื่อเก็บข้อมูลไม่ได้ (BR7.2) หรือข้อมูลที่เก็บไว้อ่านไม่ได้ */
export function StorageBanner({ storageOk, loadStatus }: StorageBannerProps) {
  if (storageOk && loadStatus !== 'corrupt') return null;
  return (
    <Alert className="border-warning bg-warning-soft text-warning" aria-live="assertive">
      <TriangleAlert aria-hidden="true" />
      <AlertDescription className="text-warning">
        {!storageOk ? (
          <>
            <strong>{MSG.storageWarning}</strong> เบราว์เซอร์ไม่อนุญาตให้เก็บข้อมูล
            สำรองข้อมูลไว้เป็นไฟล์ได้ที่หน้า "ข้อมูล"
          </>
        ) : (
          <>
            <strong>อ่านข้อมูลที่เก็บไว้ในเครื่องนี้ไม่ได้</strong> เก็บสำเนาข้อมูลเดิมไว้แล้ว
            นำเข้าไฟล์สำรองได้ที่หน้า "ข้อมูล"
          </>
        )}
      </AlertDescription>
    </Alert>
  );
}

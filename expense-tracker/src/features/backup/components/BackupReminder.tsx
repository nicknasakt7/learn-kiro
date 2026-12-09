import { daysSince } from '@/domain/queries';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface BackupReminderProps {
  lastBackupAt: string | null;
  now: Date;
  onGoBackup: () => void;
  onDismiss: () => void;
}

/** แถบเตือนสำรองข้อมูล (BR7.5) กดแล้วไปหน้าข้อมูล หรือปิดแล้วซ่อนถึงวันถัดไป */
export function BackupReminder({ lastBackupAt, now, onGoBackup, onDismiss }: BackupReminderProps) {
  const message =
    lastBackupAt === null
      ? 'ยังไม่ได้สำรองข้อมูล'
      : `สำรองล่าสุดเมื่อ ${daysSince(lastBackupAt, now)} วันก่อน`;
  return (
    <Alert className="bg-info-soft text-info border-info/40" role="region" aria-label="เตือนสำรองข้อมูล">
      <AlertDescription className="text-info grid gap-2">
        <span>
          <strong>{message}</strong> เก็บไฟล์สำรองไว้กันข้อมูลหายเมื่อล้างเบราว์เซอร์หรือเปลี่ยนเครื่อง
        </span>
        <span className="flex gap-2">
          <Button type="button" size="sm" onClick={onGoBackup}>
            ไปสำรองข้อมูล
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={onDismiss}>
            ไว้ทีหลัง
          </Button>
        </span>
      </AlertDescription>
    </Alert>
  );
}

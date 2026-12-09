import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  /** ชื่อปุ่มบอกการกระทำ เช่น "ลบกล่อง" ไม่ใช่ "ตกลง" */
  okLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** ยืนยันการกระทำที่ย้อนไม่ได้ โฟกัสแรกอยู่ที่ "ยกเลิก" Escape เท่ากับยกเลิก (WCAG 3.3.4) */
export function ConfirmDialog({
  open,
  title,
  body,
  okLabel,
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => (next ? undefined : onCancel())}>
      <AlertDialogContent className="max-w-[min(360px,calc(100vw-32px))]">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
          <AlertDialogAction variant={danger ? 'destructive' : 'default'} onClick={onConfirm}>
            {okLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

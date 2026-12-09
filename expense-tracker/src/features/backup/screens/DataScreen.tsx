import { useState, type ChangeEvent } from 'react';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { notifySaved } from '@/lib/notify';
import type { Navigate } from '@/app/router';
import { Screen } from '@/components/layout/Screen';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { backupFileName, exportBackup, parseBackup } from '@/domain/backup';
import { markBackedUp } from '@/domain/commands';
import type { Wallet } from '@/domain/types';
import { useWallet } from '@/hooks/use-wallet';
import { StorageBanner } from '../components/StorageBanner';

interface DataScreenProps {
  navigate: Navigate;
}

function readFileText(file: File): Promise<string> {
  if (typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

function download(name: string, content: string) {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** S6 จัดการข้อมูล: สำรอง (WF7) นำเข้า (WF8) และสถานะการเก็บข้อมูล */
export function DataScreen({ navigate }: DataScreenProps) {
  const { wallet, storageOk, loadStatus, replace } = useWallet();
  const [importError, setImportError] = useState<string | null>(null);
  const [pending, setPending] = useState<Wallet | null>(null);

  const backup = () => {
    const now = new Date();
    const name = backupFileName(now);
    download(name, JSON.stringify(exportBackup(wallet, now), null, 2));
    replace(markBackedUp(wallet, now));
    toast.success(`สำรองข้อมูลแล้ว: ${name}`);
  };

  const pickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    let text = '';
    try {
      text = await readFileText(file);
    } catch {
      text = '';
    }
    input.value = '';
    const result = parseBackup(text);
    if (result.error) {
      setImportError(`${result.error.message} ข้อมูลเดิมยังอยู่ครบ`);
      return;
    }
    setImportError(null);
    setPending(result.ok);
  };

  const confirmImport = () => {
    if (!pending) return;
    const persisted = replace(pending);
    setPending(null);
    notifySaved(persisted, 'นำเข้าข้อมูลแล้ว');
    navigate({ name: 'home' });
  };

  return (
    <Screen title="จัดการข้อมูล" onBack={() => navigate({ name: 'home' })}>
      {storageOk && loadStatus !== 'corrupt' ? (
        <Alert className="bg-success-soft text-success border-success/40" role="status">
          <CircleCheck aria-hidden="true" />
          <AlertDescription className="text-success">
            ข้อมูลเก็บไว้ในเบราว์เซอร์ของเครื่องนี้ ไม่ถูกส่งออกไปที่ไหน
          </AlertDescription>
        </Alert>
      ) : (
        <StorageBanner storageOk={storageOk} loadStatus={loadStatus} />
      )}

      <Card className="gap-2 px-4">
        <h2 className="text-base font-bold">สำรองข้อมูล</h2>
        <p className="text-muted-foreground text-sm">
          ดาวน์โหลดไฟล์ที่มีทุกกล่อง ({wallet.boxes.length}) และทุกรายการ ({wallet.entries.length})
          เก็บไว้กันข้อมูลหายเมื่อล้างเบราว์เซอร์หรือเปลี่ยนเครื่อง
        </p>
        <Button type="button" onClick={backup}>
          สำรองข้อมูล
        </Button>
      </Card>

      <Card className="gap-2 px-4">
        <h2 className="text-base font-bold">นำเข้าไฟล์สำรอง</h2>
        <p className="text-muted-foreground text-sm">
          ข้อมูลในไฟล์จะแทนที่ข้อมูลปัจจุบันทั้งหมด จะถามยืนยันก่อน
        </p>
        <Button asChild variant="outline" className="focus-within:outline-2 focus-within:outline-offset-2">
          <label htmlFor="import-file">
            เลือกไฟล์
            <input
              id="import-file"
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={pickFile}
            />
          </label>
        </Button>
        {importError ? (
          <Alert variant="destructive" className="bg-destructive-soft">
            <TriangleAlert aria-hidden="true" />
            <AlertDescription className="text-destructive">{importError}</AlertDescription>
          </Alert>
        ) : null}
      </Card>

      <ConfirmDialog
        open={pending !== null}
        title="แทนที่ข้อมูลทั้งหมด?"
        body={`ไฟล์มี ${pending?.boxes.length ?? 0} กล่อง และ ${pending?.entries.length ?? 0} รายการ ข้อมูลปัจจุบันจะถูกแทนที่`}
        okLabel="นำเข้า"
        onConfirm={confirmImport}
        onCancel={() => setPending(null)}
      />
    </Screen>
  );
}

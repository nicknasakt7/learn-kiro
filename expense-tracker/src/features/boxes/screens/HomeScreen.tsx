import { BottomBar } from '@/components/layout/BottomBar';
import { Screen } from '@/components/layout/Screen';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { dismissBackupReminder } from '@/domain/commands';
import { backupReminderDue, canTransfer, totalAvailable, totalDebt } from '@/domain/queries';
import type { Navigate } from '@/app/router';
import { BackupReminder } from '@/features/backup/components/BackupReminder';
import { StorageBanner } from '@/features/backup/components/StorageBanner';
import { useWallet } from '@/hooks/use-wallet';
import { BoxList } from '../components/BoxList';
import { SummaryCard } from '../components/SummaryCard';

interface HomeScreenProps {
  navigate: Navigate;
  openMove: (fromId?: number, toId?: number) => void;
}

/** S1 หน้าแรก: สรุปยอด รายการกล่อง ปุ่มบันทึกรายการและย้ายเงิน (WF9) */
export function HomeScreen({ navigate, openMove }: HomeScreenProps) {
  const { wallet, storageOk, loadStatus, replace } = useWallet();
  const now = new Date();
  const hasBoxes = wallet.boxes.length > 0;

  return (
    <Screen
      title="กล่องเงินของฉัน"
      action={
        <Button type="button" variant="ghost" size="sm" onClick={() => navigate({ name: 'data' })}>
          ข้อมูล
        </Button>
      }
      bottom={
        hasBoxes ? (
          <BottomBar>
            <Button type="button" onClick={() => navigate({ name: 'record' })}>
              + บันทึกรายการ
            </Button>
            {canTransfer(wallet) ? (
              <Button type="button" variant="outline" onClick={() => openMove()}>
                ย้ายเงิน
              </Button>
            ) : null}
          </BottomBar>
        ) : null
      }
    >
      <StorageBanner storageOk={storageOk} loadStatus={loadStatus} />
      {backupReminderDue(wallet, now) ? (
        <BackupReminder
          lastBackupAt={wallet.lastBackupAt}
          now={now}
          onGoBackup={() => navigate({ name: 'data' })}
          onDismiss={() => replace(dismissBackupReminder(wallet, now))}
        />
      ) : null}
      <SummaryCard totalAvailable={totalAvailable(wallet)} totalDebt={totalDebt(wallet)} />
      {!hasBoxes ? (
        <EmptyState
          icon="📦"
          title="ยังไม่มีกล่องเงิน"
          text="สร้างกล่องแรก เช่น เงินใช้รายวัน เงินเก็บ หรือหนี้สิน"
        >
          <Button type="button" onClick={() => navigate({ name: 'boxForm' })}>
            + สร้างกล่องแรก
          </Button>
        </EmptyState>
      ) : (
        <>
          <h2 className="mt-2 text-base font-bold">กล่องทั้งหมด ({wallet.boxes.length})</h2>
          <p className="text-muted-foreground -mt-2 text-sm">
            แตะเพื่อดูรายละเอียด ·{' '}
            {canTransfer(wallet)
              ? 'กดค้างแล้วลากไปวางบนอีกกล่องเพื่อย้ายเงิน'
              : 'สร้างกล่องที่สองเพื่อย้ายเงินได้'}
          </p>
          <BoxList
            wallet={wallet}
            now={now}
            onOpen={(boxId) => navigate({ name: 'detail', boxId })}
            onDrop={(fromId, toId) => openMove(fromId, toId)}
          />
          <Button
            type="button"
            variant="outline"
            className="border-border-strong border-dashed"
            onClick={() => navigate({ name: 'boxForm' })}
          >
            + สร้างกล่องใหม่
          </Button>
        </>
      )}
    </Screen>
  );
}

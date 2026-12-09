import { createContext, useContext } from 'react';
import type { Result, Wallet } from '@/domain/types';
import type { LoadStatus } from '@/services/storage/storage-port';

/** ผลของ Domain พร้อมสถานะการบันทึก: persisted เป็น false เมื่อเขียนลงเครื่องไม่ได้ (BR7.1, BR7.2) */
export type RunResult = Result<Wallet> & { persisted: boolean };

export interface WalletContextValue {
  wallet: Wallet;
  /** ผลการโหลดตอนเปิดแอป */
  loadStatus: LoadStatus;
  /** false เมื่ออ่านหรือเขียนไม่ได้ (BR7.2) */
  storageOk: boolean;
  /**
   * รันคำสั่งของ Domain บน wallet ล่าสุด ถ้าผ่านจึงแทนที่และบันทึก (BR2.5, BR7.1)
   * wallet เปลี่ยนได้ทางเดียวคือผ่านฟังก์ชันนี้
   */
  run: (command: (wallet: Wallet) => Result<Wallet>) => RunResult;
  /** แทนที่ทั้งก้อน (นำเข้าไฟล์สำรอง, ปิดแถบเตือน, บันทึกว่าสำรองแล้ว) คืน true เมื่อบันทึกลงเครื่องสำเร็จ */
  replace: (wallet: Wallet) => boolean;
}

export const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet(): WalletContextValue {
  const value = useContext(WalletContext);
  if (!value) throw new Error('useWallet ต้องอยู่ใน WalletProvider');
  return value;
}

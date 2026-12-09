# กล่องเงิน (Expense Tracker)

แอปบันทึกรายรับรายจ่ายแบบ "กล่องเงิน" ทำงานในเบราว์เซอร์ทั้งหมด ไม่มีระบบหลังบ้าน เก็บข้อมูลใน localStorage และสำรองหรือนำเข้าเป็นไฟล์ JSON ได้ ข้อความในแอปเป็นภาษาไทย

เทคโนโลยี: React 19, TypeScript (strict), Vite, Tailwind CSS v4, shadcn/ui (Radix), Sonner, Vitest + Testing Library, Playwright

## ติดตั้งและรัน

```bash
npm install
npm run dev        # เปิด dev server
npm run build      # ตรวจชนิดข้อมูลและ build ไปที่ dist/ (ใช้ base './' เปิดแบบ static ได้)
npm run preview    # เปิดไฟล์ที่ build แล้ว
```

## ทดสอบ

```bash
npm test               # unit และ integration (Vitest, jsdom)
npm run test:domain    # เฉพาะกฎธุรกิจ (src/domain, src/lib)
npm run test:storage   # เฉพาะ storage (src/services)
npm run test:ui        # เฉพาะหน้าจอและ component
npm run typecheck
npm run lint
```

E2E ใช้ Playwright บน Chromium (Pixel 7) และ WebKit (iPhone 14) ติดตั้งเบราว์เซอร์ครั้งแรกด้วย:

```bash
npx playwright install chromium webkit
npm run test:e2e       # build แอป เปิดด้วย vite preview แล้วรัน e2e/*.spec.ts
```

## โครงสร้างโฟลเดอร์

```
src/
  app/                 App, providers (WalletProvider, Toaster), router (hash)
  components/ui/       component ที่ shadcn สร้าง (ไม่แก้ด้วยมือเกินจำเป็น)
  components/layout/   AppShell (กว้างสูงสุด 480px), AppBar, BottomBar, Screen
  components/shared/   MoneyInput, Field, OptionSelect, ConfirmDialog, EmptyState
  features/boxes/      หน้าแรก ฟอร์มกล่อง หน้ากล่อง และ component ของกล่อง
  features/entries/    ฟอร์มและแก้ไขรายการ รายการ ปุ่มเลือกชนิด
  features/transfer/   MoveSheet และ useLongPressDrag (กดค้างแล้วลาก)
  features/backup/     DataScreen, BackupReminder, StorageBanner
  domain/              types, money, commands, queries, errors, backup (ไม่รู้จัก React)
  services/storage/    storage-port, local-storage-adapter, memory-adapter
  hooks/               use-wallet, use-hash-route, use-focus-first-invalid
  lib/                 utils (cn), format (แสดงเงินบาท)
  styles/globals.css   ผูกตัวแปรของ shadcn กับ token ของ design system
e2e/                   spec ของ Playwright
```

ไฟล์ test วางคู่กับโค้ด (`*.test.ts(x)`)

## หลักการสำคัญ

- เงินเก็บเป็นสตางค์ (จำนวนเต็ม) เพดาน 9,999,999.99 บาท
- ยอดทุกค่าคำนวณจากรายการเสมอ ไม่เก็บยอดสำเร็จรูป
- คำสั่งใน `domain/commands.ts` คืนผลสำเร็จหรือ error ไม่โยน exception
- เส้นทางแบบ hash: `#home`, `#new`, `#detail-N`, `#record`, `#record-N`, `#move`, `#data`

## เพิ่ม component ของ shadcn ให้ผูกกับ token

1. รัน `npx shadcn@latest add <ชื่อ component>`
2. อย่าใส่ค่าสีตรง ๆ ใน component ให้ใช้คลาสจากตัวแปรของ shadcn (`bg-primary`, `text-muted-foreground` ฯลฯ) หรือคลาสของกล่อง (`bg-box-daily` ฯลฯ)
3. ตัวแปรเหล่านี้ถูกกำหนดใน `src/styles/globals.css` โดยอ้างถึง token ใน `design-system/base/tokens.css` และ `design-system/themes/kluengngoen.css` ถ้าต้องการปรับหน้าตา ให้แก้ที่ธีมของโปรเจกต์ ไม่ใช่ที่ component
4. ตรวจให้ครบทุกสถานะ (ปกติ, hover, focus, disabled, error) ตรงกับ gallery ของ Base design system

## ข้อจำกัดที่ทราบ

- เปิดหลายแท็บพร้อมกันแล้วข้อมูลอาจทับกัน (R-02)
- ยังไม่มีไฟล์ฟอนต์ IBM Plex Sans Thai ใน `design-system/` แอปใช้ฟอนต์สำรองของระบบ
- ยังไม่มีโหมดมืด

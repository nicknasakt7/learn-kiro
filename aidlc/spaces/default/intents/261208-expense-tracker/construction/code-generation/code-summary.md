# สรุปการสร้างโค้ด: Expense Tracker กล่องเงิน

## สิ่งที่สร้าง

แอป React + TypeScript (Vite) แบบ mobile-first ที่ `expense-tracker/` ใช้ shadcn/ui บน Tailwind CSS v4 ผูกสี ความโค้งมน และระยะห่างกับ token ของ Base design system และธีม kluengngoen มีหน้าจอ S1 ถึง S6, แผ่นย้ายเงิน (Drawer) พร้อมกดค้างแล้วลากกล่อง, กล่องยืนยัน, toast, ตัวเตือนสำรองข้อมูลหลัง 30 วัน และ banner เมื่อ storage ใช้ไม่ได้ เงินเก็บเป็นสตางค์ ยอดคำนวณจากรายการ ข้อมูลอยู่ใน localStorage สำรองและนำเข้าเป็นไฟล์ JSON ที่ตรวจรูปแบบก่อนแทนที่ ข้อความทั้งหมดเป็นภาษาไทย

ไม่แก้ไฟล์ใน `design-system/` และไม่แตะ `.gitignore`, `AGENTS.md`, `sudoku.html` ที่รากโปรเจกต์

## ไฟล์ทั้งหมด (ภายใต้ `expense-tracker/`)

**ราก**: `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `components.json`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `.gitignore`, `index.html`, `README.md`

**src/**: `main.tsx`

**src/app/**: `App.tsx`, `App.test.tsx`, `providers.tsx`, `router.ts`

**src/components/ui/** (จาก shadcn): `alert-dialog.tsx`, `alert.tsx`, `button.tsx`, `card.tsx`, `drawer.tsx`, `input.tsx`, `label.tsx`, `progress.tsx`, `select.tsx`, `separator.tsx`, `sonner.tsx`, `toggle-group.tsx`, `toggle.tsx`

**src/components/layout/**: `AppBar.tsx`, `AppShell.tsx`, `BottomBar.tsx`, `Screen.tsx`

**src/components/shared/**: `ConfirmDialog.tsx`, `EmptyState.tsx`, `Field.tsx`, `MoneyInput.tsx`, `OptionSelect.tsx`

**src/domain/**: `types.ts`, `money.ts`, `commands.ts`, `queries.ts`, `errors.ts`, `backup.ts` และ test `money.test.ts`, `commands-box.test.ts`, `commands-entry.test.ts`, `commands-transfer.test.ts`, `commands-edit.test.ts`, `queries.test.ts`, `backup.test.ts`

**src/services/storage/**: `storage-port.ts`, `local-storage-adapter.ts`, `memory-adapter.ts`, `storage.test.ts`

**src/features/boxes/**: `box-style.ts`, `components/` (`BoxCard`, `BoxForm`, `BoxList`, `BudgetMeter`, `SummaryCard`), `screens/` (`HomeScreen`, `BoxFormScreen`, `BoxDetailScreen`)

**src/features/entries/**: `entry-label.ts`, `components/` (`EntryList`, `EntryRow`, `KindToggle`, `SourceSelect`), `screens/` (`EntryFormScreen`, `EntryEditScreen`)

**src/features/transfer/**: `components/MoveSheet.tsx`, `hooks/use-long-press-drag.ts`

**src/features/backup/**: `components/` (`BackupReminder`, `StorageBanner`), `screens/DataScreen.tsx`

**src/hooks/**: `use-wallet.ts`, `use-hash-route.ts`, `use-focus-first-invalid.ts`

**src/lib/**: `utils.ts`, `format.ts`, `format.test.ts`

**src/styles/**: `globals.css`

**src/test/**: `setup.ts`, `setup.test.ts`, `render.tsx`, `fixtures.ts`

**e2e/**: `helpers.ts`, `home-and-boxes.spec.ts`, `record-entry.spec.ts`, `move-money.spec.ts`, `backup-import.spec.ts`

## ผลการทดสอบ

| ชั้น | คำสั่ง | ผล |
|------|--------|-----|
| Domain และ lib | `npm --prefix expense-tracker run test:domain` | money 8, format 5, commands-box 8, commands-entry 11, commands-transfer 8, commands-edit 10, queries 9, backup 8 = 67 ผ่าน |
| Storage | `test:storage` | 9 ผ่าน |
| UI และ integration | `test:ui` | App.test 16 ผ่าน |
| Runner | `src/test/setup.test.ts` | 1 ผ่าน |
| รวม unit และ integration | `npm --prefix expense-tracker test` | 11 ไฟล์ 93 test ผ่านทั้งหมด |
| E2E | `npm --prefix expense-tracker run test:e2e` | 32 ผ่าน (16 test คูณ Chromium Pixel 7 และ WebKit iPhone 14) |
| Typecheck | `npm run typecheck` | ไม่มี error |
| Lint | `npm run lint` | ไม่มี error |
| Build | `npm run build` | สำเร็จ (JS 503.89 kB, CSS 59.28 kB) |

## ส่วนที่ต่างจากแผน

- Test ของหน้าจอ (ขั้น 10) รวมอยู่ในไฟล์เดียว `src/app/App.test.tsx` แบบ integration ผ่าน App แทนการแยกไฟล์ต่อ component จำนวน 16 test (รวมที่เพิ่มหลังรีวิว) ครอบคลุมสถานการณ์ที่แผนระบุ
- เพิ่มไฟล์ที่แผนไม่ได้ระบุชื่อ: `Screen.tsx`, `ConfirmDialog.tsx`, `Field.tsx`, `OptionSelect.tsx`, `box-style.ts`, `entry-label.ts`, `use-focus-first-invalid.ts`, `toggle.tsx` (ตามมากับ toggle-group)
- `playwright.config.ts` สั่ง `npm run build` ก่อน `vite preview` ใน webServer
- ไม่ได้เขียน `traceability.json` (conductor สร้างหลังจากนี้)

## ข้อจำกัดที่ทราบ

- R-02: เปิดหลายแท็บแล้วข้อมูลอาจทับกัน
- ไม่มีไฟล์ฟอนต์ IBM Plex Sans Thai ใน `design-system/base/fonts/` ตัว build เตือนว่า resolve ไม่ได้ แอปใช้ฟอนต์สำรองของระบบ
- JS bundle เกิน 500 kB เล็กน้อย (เตือนเฉย ๆ ไม่ได้แยก chunk)
- ยังไม่มีโหมดมืด

## การแก้ไขหลังรีวิว

- R-01: `run` และ `replace` ใน `providers.tsx` คืนสถานะการบันทึก (`run` คืน `{ ...result, persisted }`, `replace` คืน boolean) เมื่อเขียนลงเครื่องไม่ได้ หน้าจอบันทึกรายการ แก้ไขรายการ ลบรายการ ฟอร์มกล่อง ลบกล่อง ย้ายเงิน และนำเข้าข้อมูล จะไม่แสดง toast สำเร็จ แต่แสดงข้อความ "การเปลี่ยนแปลงนี้อยู่ในหน้านี้เท่านั้น ยังไม่ถูกเก็บในเครื่อง" ผ่านตัวช่วยใหม่ `src/lib/notify.ts` (BR7.1, BR7.2, AC5.1.2)
- R-03: เพิ่ม test ใน `App.test.tsx` สำหรับ Escape ปิดแผ่นย้ายเงินแล้วโฟกัสกลับที่ปุ่มที่เปิด (AC3.2.4) และลบรายการผ่านหน้าจอแล้วยอดคืนเข้ากล่อง (AC4.4.1) เดิมโฟกัสไม่กลับ (ไปที่ body) จึงให้ `App.tsx` เก็บปุ่มที่เปิดแผ่นไว้ใน overlay state แล้วคืนโฟกัสตอน `closeSheet`
- ผลหลังแก้: `npm test` 11 ไฟล์ 93 test ผ่าน, typecheck และ lint ไม่มี error, E2E 32 ผ่าน
- Loop-back 1 (NFR1, AC1.2.3): ที่จอกว้าง 360px ชื่อกล่องยาวทำให้หน้าเลื่อนแนวนอน เพราะ grid ที่ไม่มี column template ขยายตามความกว้างขั้นต่ำของชื่อที่ truncate จึงเพิ่ม `grid-cols-[minmax(0,1fr)]` ให้ `<main>` ใน `Screen.tsx` และ `<ul>` ใน `BoxList.tsx` และเมื่อแก้แล้วพบว่า toast ของ Sonner กว้าง 356px ล้นขวา (right=376) จึงเพิ่ม `max-w-[calc(100vw-40px)]` ที่ `src/components/ui/sonner.tsx` ไม่ได้แก้ `e2e/nfr.spec.ts` ผลหลังแก้: `npm test` 11 ไฟล์ 93 test ผ่าน, typecheck และ lint ไม่มี error, E2E 42 ผ่าน (Chromium 21, WebKit 21) รวม nfr.spec.ts 5 test ต่อเบราว์เซอร์

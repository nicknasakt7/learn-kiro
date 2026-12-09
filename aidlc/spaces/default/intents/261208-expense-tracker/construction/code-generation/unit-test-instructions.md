# Unit Test Instructions: Expense Tracker กล่องเงิน

## สิ่งที่ต้องมี

- Node.js 20 ขึ้นไป และ npm
- ติดตั้ง dependency หนึ่งครั้งจาก root ของ workspace: `npm --prefix expense-tracker install`
- ติดตั้งเบราว์เซอร์ของ Playwright หนึ่งครั้ง (สำหรับ E2E): `npm --prefix expense-tracker exec playwright install chromium webkit`

## คำสั่ง (รันจาก root ของ workspace `LearnKiro/`)

| ต้องการ | คำสั่ง |
|---------|--------|
| รัน unit และ integration test ทั้งหมด | `npm --prefix expense-tracker test` |
| เฉพาะ Domain (money, commands, queries, backup) | `npm --prefix expense-tracker run test:domain` |
| เฉพาะ Storage | `npm --prefix expense-tracker run test:storage` |
| เฉพาะหน้าจอและ component (Testing Library) | `npm --prefix expense-tracker run test:ui` |
| E2E ด้วย Playwright (build แล้วเปิดแอปจริง) | `npm --prefix expense-tracker run test:e2e` |
| ตรวจชนิดข้อมูล | `npm --prefix expense-tracker run typecheck` |
| ตรวจ lint | `npm --prefix expense-tracker run lint` |

script ใน `expense-tracker/package.json`:

- `test`: `vitest run`
- `test:domain`: `vitest run src/domain src/lib`
- `test:storage`: `vitest run src/services`
- `test:ui`: `vitest run src/features src/components/shared src/components/layout src/app`
- `test:e2e`: `playwright test`
- `typecheck`: `tsc -b --noEmit`

## ค่าตั้ง test

- `expense-tracker/vitest.config.ts`: `environment: 'jsdom'`, `setupFiles: ['src/test/setup.ts']`, `include: ['src/**/*.test.{ts,tsx}']`, ใช้ alias `@/` เหมือน `vite.config.ts`
- `src/test/setup.ts` โหลด `@testing-library/jest-dom/vitest` และล้าง localStorage ก่อนทุก test
- `src/test/render.tsx` render component พร้อม `WalletProvider` และ `Toaster` ให้ test หน้าจอใช้ร่วมกัน
- jsdom ไม่มี `ResizeObserver`, `matchMedia` และ `PointerEvent` ที่ Radix ใช้ ให้ `setup.ts` ใส่ตัวแทนแบบง่ายไว้
- test ของ Domain และ Storage ใช้ `memory-adapter` จึงไม่ขึ้นกับเบราว์เซอร์จริง
- test ที่ขึ้นกับวันที่ (ใช้ไปวันนี้, แจ้งสำรองหลัง 30 วัน) ใช้ `vi.useFakeTimers()` และ `vi.setSystemTime()`
- ไม่เขียน test ให้ไฟล์ใน `src/components/ui/` ที่ shadcn สร้าง
- `expense-tracker/playwright.config.ts`: `testDir: 'e2e'`, `webServer` รัน `npm run build` แล้ว `vite preview --port 4173`, `use.baseURL: 'http://localhost:4173'`, project `mobile-chromium` (Pixel 7) และ `mobile-webkit` (iPhone 14), `retries: 0` ในเครื่อง
- E2E ล้าง localStorage ก่อนทุก test และหา element ด้วย role หรือ label การลากกล่องใช้ `page.mouse` กดค้าง 0.5 วินาทีก่อนเลื่อน

## เกณฑ์ผ่าน

- unit, integration และ E2E ผ่านทั้งหมด
- แต่ละกลุ่มคำสั่งหรือ component มี 5 ถึง 8 test รวมกรณีปกติและกรณีผิดอย่างน้อย 2 กรณี
- `typecheck` และ `lint` ไม่มี error

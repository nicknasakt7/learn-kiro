# Integration Test Instructions: Expense Tracker กล่องเงิน

แอปนี้ไม่มี server และไม่มีระบบภายนอก รอยต่อที่ต้องทดสอบจึงมี 3 จุด

| รอยต่อ | ทดสอบที่ | ที่รัน |
|--------|----------|--------|
| UI กับ Domain (หน้าจอเรียกคำสั่งและแสดงผล) | `src/app/App.test.tsx` (16 test) | Vitest + jsdom (DOM emulator ไม่ใช่เบราว์เซอร์จริง) |
| Domain กับ Storage (บันทึก โหลด ไฟล์สำรอง) | `src/services/storage/storage.test.ts`, `src/domain/backup.test.ts` | Vitest ใน Node |
| ทั้งแอปบนเบราว์เซอร์จริง (journey UJ-01 ถึง UJ-03, สำรองและนำเข้า, NFR) | `e2e/*.spec.ts` | Playwright บน Chromium (Pixel 7) และ WebKit (iPhone 14) |

## ตั้งค่า

- Vitest: `expense-tracker/vitest.config.ts` (`environment: 'jsdom'`, setup `src/test/setup.ts`, render พร้อม provider ใน `src/test/render.tsx`)
- Playwright: `expense-tracker/playwright.config.ts` (`webServer` build แล้วเปิด `vite preview --port 4173`, project `chromium-pixel7` และ `webkit-iphone14`)
- ข้อมูลทดสอบ: Vitest ใช้ `memory-adapter` และ `src/test/fixtures.ts`, Playwright เริ่มจาก context ใหม่ทุก test (localStorage ว่าง) ส่วน `e2e/nfr.spec.ts` ใส่ข้อมูล 50 กล่องและ 5,000 รายการลง localStorage ก่อนเปิดหน้า

## คำสั่ง (รันจาก root ของ workspace)

```bash
npm --prefix expense-tracker run test:ui
npm --prefix expense-tracker run test:storage
npm --prefix expense-tracker run test:e2e
npm --prefix expense-tracker run test:e2e -- e2e/nfr.spec.ts
npm --prefix expense-tracker run test:e2e -- --project=webkit-iphone14
```

## เกณฑ์ผ่าน

- ทุก test ผ่านทั้งสองเบราว์เซอร์
- Test Strategy standard: 5 ถึง 8 test ต่อ component หรือกลุ่มคำสั่ง และมี integration test ที่รอยต่อสำคัญ scope express ไม่ได้กำหนดเกณฑ์ coverage ขั้นต่ำ

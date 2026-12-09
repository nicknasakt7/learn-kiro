# Test Results: Expense Tracker กล่องเงิน

รันเมื่อ 2026-12-08 บนเครื่องของผู้ใช้ (macOS) จาก root ของ workspace `LearnKiro/`

## Build

| คำสั่ง | Exit | ผล |
|--------|------|-----|
| `npm --prefix expense-tracker run build` | 0 | สำเร็จ `dist/index.html` 0.48 kB, CSS 59.28 kB, JS 504.37 kB (gzip 158.52 kB) มีคำเตือนฟอนต์ยังไม่มีไฟล์ และ chunk เกิน 500 kB ไม่ทำให้ build ล้ม |
| `npm --prefix expense-tracker run typecheck` | 0 | ไม่มี error |
| `npm --prefix expense-tracker run lint` | 0 | ไม่มี error |

## Unit และ integration (Vitest)

คำสั่ง `npm --prefix expense-tracker test` (คำสั่งเดียวจาก `unit-test-instructions.md` รันครั้งเดียว) exit 0

| ไฟล์ | Test | ผ่าน | ที่รัน |
|------|------|------|--------|
| src/domain/money.test.ts | 8 | 8 | Node |
| src/lib/format.test.ts | 5 | 5 | Node |
| src/domain/commands-box.test.ts | 8 | 8 | Node |
| src/domain/commands-entry.test.ts | 11 | 11 | Node |
| src/domain/commands-transfer.test.ts | 8 | 8 | Node |
| src/domain/commands-edit.test.ts | 10 | 10 | Node |
| src/domain/queries.test.ts | 9 | 9 | Node |
| src/domain/backup.test.ts | 8 | 8 | Node |
| src/services/storage/storage.test.ts | 9 | 9 | Node |
| src/app/App.test.tsx | 16 | 16 | jsdom (DOM emulator) |
| src/test/setup.test.ts | 1 | 1 | Node |
| **รวม** | **93** | **93** | ล้ม 0, ข้าม 0 |

Coverage: scope express และ Testing Contract ไม่ได้กำหนดเกณฑ์ coverage จึงไม่ได้รันรายงาน coverage

## E2E (Playwright, เบราว์เซอร์จริง)

คำสั่ง `npm --prefix expense-tracker run test:e2e` exit 0: 32 test ผ่าน 32 (16 test ต่อเบราว์เซอร์ บน Chromium Pixel 7 และ WebKit iPhone 14) ใช้เวลา 35.0 วินาที

| Spec | Test ต่อเบราว์เซอร์ |
|------|-------------------|
| e2e/home-and-boxes.spec.ts (UJ-01) | 5 |
| e2e/record-entry.spec.ts (UJ-02) | 5 |
| e2e/move-money.spec.ts (UJ-03) | 3 |
| e2e/backup-import.spec.ts | 3 |

## ตรวจ NFR บนเบราว์เซอร์จริง (เพิ่มใน Build and Test)

ไฟล์ใหม่ `expense-tracker/e2e/nfr.spec.ts` คำสั่ง `npm --prefix expense-tracker run test:e2e -- e2e/nfr.spec.ts` exit 1: 10 test ผ่าน 8 ล้ม 2

| Test | Chromium Pixel 7 | WebKit iPhone 14 |
|------|------------------|------------------|
| NFR1 จอกว้าง 360px และ 480px ไม่เลื่อนแนวนอน | ล้ม | ล้ม |
| NFR1 จอใหญ่แสดงคอลัมน์เดียวกว้างไม่เกิน 480px | ผ่าน | ผ่าน |
| NFR2 ปุ่มบนหน้าแรกมีพื้นที่กดอย่างน้อย 44x44px | ผ่าน | ผ่าน |
| NFR6 หน้าแรกพร้อมใช้ภายใน 2 วินาที เมื่อมี 50 กล่องและ 5,000 รายการ | ผ่าน | ผ่าน |
| NFR7 ทุก request ไปที่เครื่องตัวเองเท่านั้น | ผ่าน | ผ่าน |

### รายละเอียดที่ล้ม: NFR1 ที่จอกว้าง 360px

- ขั้นตอน: เปิดแอปที่จอกว้าง 360px สร้างกล่องชื่อยาว "กล่องที่มีชื่อยาวมากเพื่อทดสอบการตัดข้อความ 360" ยอด 1,234,567.50 แล้ววัดหน้าจอ
- ผล: หน้าจอกว้างกว่าจอ ขอบขวาของการ์ดกล่องและแถบ Alert อยู่ที่ 486px ทั้งที่จอกว้าง 360px ผู้ใช้ต้องเลื่อนแนวนอน
- Element ที่เกินจอ: `DIV.group/card` (BoxCard) right=486, `DIV.group/alert` right=486
- สาเหตุ: `<main>` ใน `expense-tracker/src/components/layout/Screen.tsx` บรรทัด 18 เป็น `grid` ที่ไม่กำหนดคอลัมน์ คอลัมน์อัตโนมัติจึงขยายตามความกว้างขั้นต่ำของเนื้อหา ชื่อกล่องใช้ `truncate` (ไม่ตัดบรรทัด) ความกว้างขั้นต่ำจึงเท่าชื่อเต็ม ทำให้ทั้งคอลัมน์กว้างเกินจอ `ul` ใน `BoxList.tsx` บรรทัด 26 เป็นแบบเดียวกัน
- ผลกระทบ: ขัด NFR1 และ AC1.2.3 (ชื่อยาวต้องถูกตัดด้วย "..." และหน้าจอไม่เลื่อนแนวนอน) เกิดเมื่อชื่อกล่องยาวกว่าที่จอแสดงได้
- ไฟล์ trace: `expense-tracker/test-results/nfr-NFR-บนเบราว์เซอร์จริง--a6be3-x-และ-480px-ไม่เลื่อนแนวนอน-chromium-pixel7/trace.zip`

## ที่ยังตรวจไม่ได้ในขั้นนี้

- NFR2 คะแนน Lighthouse Accessibility อย่างน้อย 90: ไม่ได้ติดตั้ง Lighthouse ในโปรเจกต์ และแผนไม่ได้ระบุ
- NFR3 และ AC1.1.6 ผู้ใช้ใหม่ทำเสร็จใน 2 นาที (ทดสอบกับผู้ใช้จริง 3 คน): ต้องทดสอบกับคน
- NFR8 Safari และ Chrome บนมือถือจริง และ Edge บนคอมพิวเตอร์: ตรวจได้เฉพาะ engine Chromium และ WebKit ของ Playwright บนเครื่องนี้
- BR7.6 เปิดหลายแท็บ: ยังไม่ได้ทำในโค้ด

แผนนี้ไม่มี stage หลัง Build and Test ที่รับตรวจเรื่องเหล่านี้ต่อ

## รอบที่ 2 หลัง Loop-back 1 (2026-12-08)

| คำสั่ง | Exit | ผล |
|--------|------|-----|
| `npm --prefix expense-tracker test` | 0 | 11 ไฟล์ 93/93 ผ่าน (Node และ jsdom) |
| `npm --prefix expense-tracker run typecheck` | 0 | ไม่มี error |
| `npm --prefix expense-tracker run lint` | 0 | ไม่มี error |
| `npm --prefix expense-tracker run build` | 0 | สำเร็จ CSS 59.41 kB, JS 504.44 kB (gzip 158.56 kB) |
| `npm --prefix expense-tracker run test:e2e` ครั้งแรก | 1 | 41/42 ผ่าน NFR6 บน Chromium วัดได้ 2,274 ms |
| `npm --prefix expense-tracker run test:e2e` หลังแก้วิธีวัด | 0 | 42/42 ผ่าน (21 ต่อเบราว์เซอร์ บน Chromium Pixel 7 และ WebKit iPhone 14) |

- NFR1 ที่จอ 360px ผ่านแล้วทั้งสองเบราว์เซอร์
- แก้ในขั้นนี้ครั้งที่ 1 (test config): test NFR6 เดิมจับเวลาด้วยนาฬิกาของ Playwright ซึ่งรวมเวลาสั่งงานของ Playwright เอง และช้าลงเมื่อรัน 4 worker พร้อมกับ build จึงได้ 2,274 ms ผมเปลี่ยนให้วัดในหน้าเว็บด้วย `performance.now()` ตั้งแต่เบราว์เซอร์เริ่มโหลดหน้าจนกล่องที่ 50 แสดงบนจอ เกณฑ์ยังเป็น 2,000 ms เท่าเดิม หลังแก้ผ่านทั้งสองเบราว์เซอร์

## ข้อที่ยังไม่ผ่านและผู้ใช้ยอมรับไว้ (Accept failure, 2026-12-08)

ผู้ใช้เลือก Accept failure หลังรอบที่ 2 ข้อที่ค้างอยู่:

| Target | Verdict | หมายเหตุ |
|--------|---------|----------|
| BR7.6 เปิดหลายแท็บแล้วโหลดข้อมูลล่าสุด | Not Met | ยังไม่ได้ทำ สองแท็บเขียนทับกันได้ |
| NFR2-KEYBOARD ใช้คีย์บอร์ดได้ทุกฟังก์ชัน | Unverified | ยังไม่มี E2E แบบคีย์บอร์ดอย่างเดียว |
| NFR2-LIGHTHOUSE คะแนน Accessibility อย่างน้อย 90 | Unverified | ยังไม่ได้ติดตั้งและรัน Lighthouse |
| NFR3 ผู้ใช้ใหม่ทำเสร็จใน 2 นาที | Unverified | ผู้ใช้จะลองเองที่ dev server (http://localhost:5174/) |
| NFR8 เบราว์เซอร์บนเครื่องจริง | Unverified | ผู้ใช้จะลองเองบนมือถือ (http://192.168.1.173:5174/) |

## Loop-Back Log

### Loop-back 1 — 2026-12-08T13:05:00Z

- **Diagnosis:** NFR1 ไม่ผ่านที่จอกว้าง 360px บน Chromium และ WebKit การ์ดกล่องและแถบ Alert กว้างถึง 486px เมื่อชื่อกล่องยาว หน้าจอจึงเลื่อนแนวนอน (ขัด NFR1 และ AC1.2.3)
- **Root-cause stage:** code-generation (`expense-tracker/src/components/layout/Screen.tsx` บรรทัด 18 และ `expense-tracker/src/features/boxes/components/BoxList.tsx` บรรทัด 26 เป็น grid ที่คอลัมน์อัตโนมัติขยายตามความกว้างขั้นต่ำของชื่อที่ใช้ truncate)
- **Planned fix:** เพิ่ม `grid-cols-[minmax(0,1fr)]` ให้ `<main>` ใน Screen.tsx และ `<ul>` ใน BoxList.tsx แล้วรัน `npm --prefix expense-tracker test`, typecheck, lint และ `npm --prefix expense-tracker run test:e2e` (รวม `e2e/nfr.spec.ts`) ใหม่
- **Estimated impact:** แรงงานราว 15 นาทีรวมรัน test ใหม่, ไม่มีค่าใช้จ่าย, ความเสี่ยงต่ำ (แก้เฉพาะ layout ไม่แตะกฎธุรกิจ)
- **ผู้ตัดสิน:** ผู้ใช้เลือก Retry with fix

# Build Instructions: Expense Tracker กล่องเงิน

## สิ่งที่ต้องมี

- Node.js 20 ขึ้นไป และ npm
- โฟลเดอร์ `design-system/` ต้องอยู่ข้าง `expense-tracker/` ใน workspace เดียวกัน เพราะ `src/styles/globals.css` import token จาก `../../../design-system/` (ข้อ R-08 ของรีวิว Code Generation)
- ไม่มี environment variable, secret หรือ service ภายนอก แอปเก็บข้อมูลใน localStorage ของเบราว์เซอร์เท่านั้น

## ติดตั้ง (รันจาก root ของ workspace `LearnKiro/`)

```bash
npm --prefix expense-tracker install
npm --prefix expense-tracker exec playwright install chromium webkit
```

คำสั่งที่สองติดตั้งเบราว์เซอร์สำหรับ E2E ทำครั้งเดียวต่อเครื่อง

## Build

```bash
npm --prefix expense-tracker run build
```

script `build` รัน `tsc -b` แล้ว `vite build` ผลอยู่ที่ `expense-tracker/dist/` (ใช้ `base: './'` จึงเปิดเป็นไฟล์ static ได้)

## ตรวจหลัง build

```bash
npm --prefix expense-tracker run typecheck
npm --prefix expense-tracker run lint
npm --prefix expense-tracker run preview
```

`preview` เปิด `dist/` ที่ `http://localhost:4173` ให้เปิดดูหน้าแรก "กล่องเงินของฉัน"

## ปัญหาที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|-------|--------|---------|
| คำเตือน `IBMPlexSansThai-*.woff2 didn't resolve at build time` | ยังไม่มีไฟล์ฟอนต์ใน `design-system/base/fonts/` | ไม่ทำให้ build ล้ม แอปใช้ฟอนต์สำรองของระบบ ใส่ไฟล์ฟอนต์เมื่อพร้อม |
| คำเตือน `Some chunks are larger than 500 kB` | JS bundle 504 kB (gzip 159 kB) | ไม่ทำให้ build ล้ม แยก chunk ได้ภายหลังถ้าต้องการ |
| `Process from config.webServer was not able to start` ตอนรัน E2E | `tsc -b` ใน `npm run build` ล้ม เช่น ไฟล์ใน `e2e/` ใช้ `document` โดยไม่มี lib dom | รัน `npm --prefix expense-tracker run typecheck` ดู error แล้วแก้ |
| import CSS จาก design-system ไม่เจอ | ย้าย `expense-tracker/` ออกจาก workspace | วาง `design-system/` ไว้ข้างโปรเจกต์ตามโครงเดิม |

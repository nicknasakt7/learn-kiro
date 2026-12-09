# Cross-Unit Traceability: Expense Tracker กล่องเงิน

ที่มา: `aidlc engine sensor-traceability --stage build-and-test` (งานนี้ไม่มี Unit ทุกอย่างสร้างใน Code Generation ระดับ stage)

**ผล: ไม่ผ่าน** มี 10 รหัสที่ยังไม่ครอบคลุม

## รหัสที่ยังไม่ครอบคลุม

| รหัส | เหตุผล | ผลตรวจใน Build and Test |
|------|--------|-------------------------|
| AC1.1.6 | ต้องทดสอบกับผู้ใช้จริง 3 คน (Deferred ใน Code Generation) | ยังไม่ได้ทดสอบ |
| AC5.1.3 | ต้องตรวจการเชื่อมต่อเครือข่าย (Deferred ใน Code Generation) | `e2e/nfr.spec.ts` ตรวจแล้วว่าทุก request ไปที่เครื่องตัวเอง ผ่านทั้ง Chromium และ WebKit แต่ traceability ของ Code Generation ยังบันทึกเป็น Deferred |
| FR1.1, FR2.5 | ผ่าน AC1.1.6 ที่ยังไม่ได้ทดสอบ | AC อื่นของ US1.1 ครอบคลุมแล้ว |
| FR5.1, FR5.4 | ผ่าน AC5.1.3 | ดู AC5.1.3 |
| NFR3 | ผ่าน AC1.1.6 | ยังไม่ได้ทดสอบกับผู้ใช้ |
| NFR6 | ไม่มี AC ใดชี้มา | `e2e/nfr.spec.ts` ผ่าน หน้าแรกพร้อมใช้ภายใน 2 วินาทีที่ 50 กล่อง 5,000 รายการ |
| NFR7 | ผ่าน AC5.1.3 | `e2e/nfr.spec.ts` ผ่าน |
| NFR8 | ไม่มี AC ใดชี้มา | ตรวจได้เฉพาะ engine Chromium และ WebKit ใน Playwright |

## ที่ครอบคลุมแล้ว

- FR1.2 ถึง FR1.4, FR2.1 ถึง FR2.4, FR2.6, FR3.1 ถึง FR3.8, FR4.1 ถึง FR4.5, FR5.2, FR5.3 ครอบคลุมผ่าน AC ของ story
- NFR1, NFR2, NFR4, NFR5, NFR9 ครอบคลุมผ่าน AC และ NFR10 เป็น N/A (ข้อกำหนดของเอกสารส่งต่องาน)
- AC ที่เหลือ 67 ข้อ ชี้ไปไฟล์ใน `expense-tracker/` ตาม `construction/code-generation/traceability.json` เช่น AC1.2.3 ชี้ `src/features/boxes/components/BoxCard.tsx`

## ข้อสังเกต

AC1.2.3 (ชื่อยาวถูกตัดและหน้าจอไม่เลื่อนแนวนอน) รอบแรกไม่ผ่านที่จอ 360px แก้แล้วใน Loop-back 1 และรอบที่ 2 ผ่านทั้ง Chromium และ WebKit (`e2e/nfr.spec.ts`) ดู `test-results.md`

รหัสที่ยังไม่ครอบคลุมด้านบน ผู้ใช้เลือก Accept failure ไว้ที่ Build and Test

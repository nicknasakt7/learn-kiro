# Build and Test Summary: Expense Tracker กล่องเงิน

## สถานะ (รอบที่ 2 หลัง Loop-back 1)

- **Build:** สำเร็จ (typecheck, lint และ build ผ่าน)
- **Test:** unit และ integration ผ่าน 93/93, E2E รวมตรวจ NFR ผ่าน 42/42 บน Chromium และ WebKit
- **ผลรวม:** ยังไม่ผ่าน เหลือ 4 เป้าหมายที่ยังตรวจไม่ได้ และ BR7.6 ที่ยังไม่ได้ทำ

## ชนิดของ test ที่มี

| ชนิด | ไฟล์ | ที่รัน |
|------|------|--------|
| Unit | `src/domain/*.test.ts`, `src/lib/format.test.ts`, `src/services/storage/storage.test.ts` | Node |
| Integration UI กับ Domain | `src/app/App.test.tsx` | jsdom (DOM emulator) |
| E2E | `e2e/home-and-boxes.spec.ts`, `record-entry.spec.ts`, `move-money.spec.ts`, `backup-import.spec.ts` | Chromium และ WebKit ผ่าน Playwright |
| ตรวจ NFR | `e2e/nfr.spec.ts` (เพิ่มใน Build and Test) | Chromium และ WebKit ผ่าน Playwright |

คำแนะนำ: `build-instructions.md`, `integration-test-instructions.md` Test Strategy standard จึงไม่มีไฟล์ performance หรือ security แยก

## Coverage ที่คาดไว้

scope express และ Testing Contract ไม่ได้กำหนดเกณฑ์ coverage เป็นเปอร์เซ็นต์ ข้อกำหนดคือ 5 ถึง 8 test ต่อ component หรือกลุ่มคำสั่ง มี integration test ที่รอยต่อสำคัญ และ test เดิมต้องผ่าน งานนี้ไม่มี Unit

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|-----------|--------|----------|--------|----------|--------------|---------|
| TC-STRATEGY | code-generation-plan.md ## Testing Contract | 5 ถึง 8 test ต่อ component, unit และ integration ที่รอยต่อ | 93 test ใน 11 ไฟล์ กลุ่มคำสั่งละ 8 ถึง 11 test, integration 16 test, E2E 21 test ต่อเบราว์เซอร์ | test-results.md | build-and-test | Met |
| TC-SUITE-GREEN | code-generation-plan.md ## Testing Contract | test เดิมผ่านทั้งหมด | 93/93 และ E2E 42/42 | test-results.md รอบที่ 2 | build-and-test | Met |
| NFR1-NARROW | requirements.md NFR1 | จอ 360 ถึง 480px ไม่เลื่อนแนวนอน | ไม่เลื่อนแนวนอนทั้ง 360px และ 480px หลัง Loop-back 1 | e2e/nfr.spec.ts บน Chromium และ WebKit | build-and-test | Met |
| NFR1-WIDE | requirements.md NFR1 | จอใหญ่เป็นคอลัมน์เดียวกว้างไม่เกิน 480px | กว้างไม่เกิน 480px ที่จอ 1280px | e2e/nfr.spec.ts บน Chromium และ WebKit | build-and-test | Met |
| NFR2-TARGET | requirements.md NFR2 | พื้นที่กดอย่างน้อย 44x44px | ปุ่มบนหน้าแรกทุกปุ่มผ่าน | e2e/nfr.spec.ts บน Chromium และ WebKit (ตรวจเฉพาะหน้าแรก) | build-and-test | Met |
| NFR2-KEYBOARD | requirements.md NFR2 | ใช้คีย์บอร์ดได้ทุกฟังก์ชัน | test โฟกัสกลับหลัง Escape ผ่าน ยังไม่มี test ทุกฟังก์ชันด้วยคีย์บอร์ด | src/app/App.test.tsx (jsdom) | build-and-test | Unverified |
| NFR2-LIGHTHOUSE | requirements.md NFR2 | Lighthouse Accessibility อย่างน้อย 90 | ไม่ได้รัน | ไม่มี Lighthouse ในโปรเจกต์ | build-and-test | Unverified |
| NFR3 | requirements.md NFR3, AC1.1.6 | ผู้ใช้ใหม่ทำเสร็จใน 2 นาที | ไม่ได้ทดสอบกับผู้ใช้ | ต้องทดสอบกับคนจริง 3 คน | build-and-test | Unverified |
| NFR4 | requirements.md NFR4 | ยอดถูกต้องทุกการทำรายการ เก็บเป็นสตางค์ | ผ่าน | src/domain/*.test.ts (Node) | build-and-test | Met |
| NFR5 | requirements.md NFR5 | บาท ทศนิยม 2 ตำแหน่ง มีจุลภาค | ผ่าน | src/lib/format.test.ts (Node) | build-and-test | Met |
| NFR6 | requirements.md NFR6 | หน้าแรกพร้อมใช้ภายใน 2 วินาที ที่ 50 กล่อง 5,000 รายการ | ไม่เกิน 2,000 ms วัดในหน้าเว็บ ทั้งสองเบราว์เซอร์บนเครื่องนี้ | e2e/nfr.spec.ts บน Chromium และ WebKit | build-and-test | Met |
| NFR7 | requirements.md NFR7, AC5.1.3 | ไม่ส่งข้อมูลออกนอกเครื่อง | ทุก request ไปที่ localhost, โค้ดไม่มีการเรียกเครือข่าย (fetch ใน bundle คือตัวโหลด JS ของ Vite) | e2e/nfr.spec.ts บน Chromium และ WebKit | build-and-test | Met |
| NFR8 | requirements.md NFR8 | Chrome, Safari บนมือถือ และ Chrome, Safari, Edge บนคอมพิวเตอร์ | E2E ผ่านบน engine Chromium และ WebKit ของ Playwright ยังไม่ได้ลองบนเครื่องจริง | test-results.md ส่วน E2E | build-and-test | Unverified |
| NFR9 | requirements.md NFR9 | หน้าจอภาษาไทย นับวันตามเวลาเครื่อง | ผ่าน | src/domain/queries.test.ts (Node), E2E ภาษาไทย | build-and-test | Met |
| NFR10 | requirements.md NFR10 | รหัสหน้าจอและ requirement คงที่ | รหัส S1 ถึง S6, US, AC, BR ใช้ตรงกันทุกเอกสาร | construction/code-generation/traceability.json | build-and-test | Met |
| BR7.6 | functional-design/rules.md BR7.6 | หลายแท็บโหลดข้อมูลล่าสุด | ยังไม่ได้ทำ | traceability.json ของ Code Generation (Deferred) | build-and-test | Not Met |

## ความพร้อม

- **Build-ready:** พร้อม
- **Test-ready:** พร้อม (คำสั่ง test ทุกชุดรันได้และผ่าน)
- **Deployment-ready:** ยังไม่พร้อม จนกว่าจะทำ BR7.6 และตรวจ 4 ข้อที่เหลือ หรือคุณตัดสินใจยอมรับ

## ข้อจำกัดและเรื่องค้าง

- NFR3 (ทดสอบกับผู้ใช้จริง) และ NFR8 (มือถือและ Edge จริง) ต้องใช้คนหรือเครื่องจริง แก้ด้วยโค้ดไม่ได้
- NFR2 ยังไม่ได้ตรวจ Lighthouse และการใช้คีย์บอร์ดทุกฟังก์ชัน
- BR7.6 (หลายแท็บ) ยังไม่ได้ทำ
- ข้อรองที่ยอมรับไว้ที่ Code Generation: R-04 ถึง R-15
- ยังไม่มีไฟล์ฟอนต์ IBM Plex Sans Thai และ JS bundle เกิน 500 kB เล็กน้อย

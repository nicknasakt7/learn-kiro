## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-08T09:55:48Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261208-expense-tracker/inception/refined-mockups/mockups.md > สิ่งที่ยังเปิดอยู่ (หน้า User Flow เดิม) | หน้า User Flow ที่ PRD ใช้ยังเป็นชุดหน้าจอก่อนขั้นนี้ ไม่มี S6 (จัดการข้อมูล) และหน้าแก้ไขรายการ ทั้งที่ story US4.3, US4.4 และ US5.1 ถึง US5.3 อยู่ในขอบเขต ทีมที่ดู PRD จะเห็น flow ไม่ครบ และกฎของโปรเจกต์ให้ User flow เป็นภาพหน้าจอจริงที่ลากเส้นจากปุ่มไปยังหน้าจอ | อัปเดตหน้า User Flow ให้มี S6 และหน้าแก้ไขรายการพร้อมเส้นเชื่อมจากปุ่ม หรือระบุในหน้านั้นให้ชัดว่ายังไม่ครบและยังรออะไร ก่อนส่งต่อ Construction | New |
| R-02 | Major | design-system/base/tokens.css > @font-face IBM Plex Sans Thai; mockups.md > สิ่งที่ยังเปิดอยู่ | Q3 เลือกเก็บไฟล์ฟอนต์ใน design system เอง แต่โฟลเดอร์ `design-system/base/fonts/` ยังไม่มี @font-face จึงตกไปใช้ฟอนต์ของเครื่อง ตัวเลขเงินและความกว้างข้อความที่ใช้ตรวจการตัดคำ "..." ที่ 360px ยังไม่ได้ดูด้วยฟอนต์จริง และ Base ที่จะแชร์ให้โปรเจกต์อื่นยังไม่ครบตามที่ตกลง | วางไฟล์ woff2 ที่อ้างใน tokens.css (Regular, SemiBold, Bold) พร้อมไฟล์สัญญาอนุญาต หรือบันทึกการตัดสินใจเปลี่ยนมาใช้ฟอนต์ของเครื่องและแก้ Q3 ให้ตรงกัน | New |
| R-03 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/inception/refined-mockups/accessibility-checklist.md > A2 และ A18 | สี่ข้อมีสถานะ "ต้องทดสอบ" รวมถึงกรอบช่องกรอกปกติที่อาจต่ำกว่า 3:1 และเป้า Lighthouse Accessibility อย่างน้อย 90 (NFR2) ยังไม่มีผลวัด | วัด contrast ของกรอบช่องกรอกและปรับ `--ds-border` ถ้าไม่ถึง 3:1 แล้วรัน Lighthouse กับต้นแบบ บันทึกผลลงรายการ หรือกำหนดให้ทำใน Build and Test | New |
| R-04 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/inception/refined-mockups/mockups.md > S4 แก้ไขรายการ | กฎว่ารายการคู่ที่แก้ไขหรือลบแล้วเปลี่ยนสองฝั่ง และกรณีคู่อยู่ในกล่องที่ลบแล้ว ถูกระบุเป็นพฤติกรรมของหน้าจอ แต่ requirements (FR3.6) ไม่ได้ระบุกรณีแก้จำนวนของรายการคู่ ทำให้ Functional Design อาจตีความต่างจากต้นแบบ | ส่งกฎนี้ไปเป็นคำถามเปิดของ Functional Design อย่างชัดเจน (รายการคู่ที่แก้จำนวนต้องแก้ทั้งสองฝั่งหรือไม่) หรือเพิ่มใน requirements | New |

### Summary

ต้นแบบ Hi-fi ที่กดได้ครอบคลุม story ทั้ง 16 ข้อ มี Base design system พร้อม component ทุกสถานะและธีมของโปรเจกต์ ลิงก์จาก PRD ครบ และระบุสถานะว่าง ผิดพลาด เกินงบ ชัดเจน วิศวกรเริ่มได้ แต่ควรทราบก่อนอนุมัติว่าหน้า User Flow ยังไม่ครบและไฟล์ฟอนต์ที่ตกลงกันยังไม่ถูกวางใน Base

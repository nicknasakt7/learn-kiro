## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-08T10:16:18Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261208-expense-tracker/construction/functional-design/rules.md > BR7.4 (และ WF8, WF9 ใน functional-spec.md) | การนำเข้าไฟล์ตรวจแค่ 3 อย่าง คือเป็นไฟล์ของแอป รูปแบบถูก และยอดทุกกล่องอยู่ระหว่าง 0 ถึง MAX แต่ไฟล์ที่ผ่านแล้วยังทำให้ข้อมูลพังได้ เช่น id ซ้ำ nextId น้อยกว่า id ที่มีอยู่ (ทำให้สร้างรหัสซ้ำภายหลัง) รายการชี้ไป boxId ที่ไม่มี กล่องไม่มีรายการ opening หรือมีหลายรายการ pairId ที่ไม่ชี้กลับกันหรือ amount ไม่เท่ากัน ชนิดรายการไม่ตรงกับประเภทกล่อง (เช่น spend ในกล่องหนี้) amount ที่ไม่ใช่จำนวนเต็มสตางค์ และ dailyBudget บนกล่องที่ไม่ใช่รายวัน ไฟล์ที่มี schemaVersion ใหม่กว่าแอปก็ยังไม่มีกฎว่าให้ทำอย่างไร ไฟล์นี้เป็นข้อมูลจากภายนอกที่ผู้ใช้แก้เองได้ และ Domain ถือว่า Wallet ถูกต้องเสมอ | เพิ่มรายการตรวจความถูกต้องของ Wallet ที่นำเข้าให้ครบตามข้อจำกัดใน entities.md (ข้อจำกัดของ Entry และ Box ทุกข้อ รวม id ไม่ซ้ำ nextId มากกว่า id สูงสุด ชนิดรายการตามประเภทกล่อง) และกำหนดข้อความผิดพลาดสำหรับ schemaVersion ที่ใหม่กว่า ให้ไฟล์ที่ไม่ผ่านถูกปฏิเสธโดยข้อมูลเดิมไม่เปลี่ยน | New |
| R-02 | Major | aidlc/spaces/default/intents/261208-expense-tracker/construction/functional-design/rules.md > BR7.6 (ร่วมกับ BR2.5 และส่วน "สถานะของแอป" ใน frontend-components.md) | ทุกคำสั่งรับ Wallet ที่ App ถือในหน่วยความจำ แล้วเขียนทับทั้งก้อน เมื่อมีสองแท็บ แท็บที่ถือสำเนาเก่าและมีฟอร์มกรอกค้างอยู่จะเขียนทับรายการที่อีกแท็บเพิ่งบันทึกโดยไม่รู้ตัว (lost update) ซึ่งทำให้ยอดเงินผิดจากที่ผู้ใช้เห็นก่อนหน้า กฎบอกแค่ว่า "แจ้ง ข้อมูลเปลี่ยนจากหน้าต่างอื่น ก่อนบันทึก" แต่ไม่บอกว่าหลังแจ้งแล้วการบันทึกดำเนินต่อบนข้อมูลไหน และผู้ใช้เลือกอะไรได้ ข้อสมมติใน requirements ว่า "ข้อมูลที่บันทึกล่าสุดถูกใช้" ไม่ครอบคลุมกรณีที่ทำให้ยอดของอีกแท็บหายไป | กำหนดพฤติกรรมให้ชัด เช่น ก่อนรันคำสั่งทุกครั้ง Storage port โหลด Wallet ล่าสุดมาใช้เป็นฐาน แล้วตรวจ BR2.4 บนข้อมูลนั้น หรือเทียบเลขรุ่นของข้อมูล ถ้าไม่ตรงให้ปฏิเสธคำสั่งพร้อมแจ้งผู้ใช้และคงค่าที่กรอกไว้ แล้วเพิ่มกรณีนี้ใน error catalog | New |
| R-03 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/construction/functional-design/entities.md > Entry.source, kind transferOut และ debtPayment | รายการจ่ายหนี้ที่เกิดจากการย้ายเงินใน WF3 (BR6.4) เป็น debtPayment ที่มี pairId แต่ไม่ได้ระบุว่า source เป็น box หรือไม่ และฝั่ง transferOut ไม่มีฟิลด์บอกว่าเป็น "จ่ายหนี้" หรือ "ย้ายออก" ตาราง kind ให้ชื่อแสดงทั้งสองแบบ ผู้พัฒนาต้องเดาจากประเภทของกล่องคู่ ซึ่งทำไม่ได้เมื่อกล่องหนี้ถูกลบแล้ว (เหลือแค่ counterpartName) | ระบุว่า debtPayment ที่มี pairId ตั้ง source = box เสมอ และกำหนดวิธีเก็บหรือหาชื่อแสดงของ transferOut หลังกล่องคู่ถูกลบ เช่น เก็บ counterpartType หรือแสดงเป็น "ย้ายออก ไป (ชื่อเดิม)" อย่างเดียว | New |
| R-04 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/construction/functional-design/rules.md > BR1.2 | ตอนแก้ไขกล่อง (BR1.7) กฎชื่อไม่ซ้ำไม่บอกว่าไม่นับกล่องตัวเอง ถ้าตีความตรงตัว การกดบันทึกโดยไม่เปลี่ยนชื่อจะชนกับชื่อตัวเอง | เพิ่มว่าเทียบกับกล่องอื่นที่ id ไม่เท่ากับกล่องที่กำลังแก้ | New |
| R-05 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/construction/functional-design/functional-spec.md > State machine สถานะงบวันนี้ | แผนภาพไม่มีการเปลี่ยนจาก Under, Full, Over ไปเป็น NoBudget เมื่อผู้ใช้ลบงบออกตอนแก้ไขกล่อง (BR1.7 ให้เว้นว่างได้) และสถานะเริ่มต้นสองทางไม่มีเงื่อนไขของ Full หรือ Over เมื่อเปิดแอปในวันที่ใช้ไปแล้ว | เพิ่มการเปลี่ยนไป NoBudget และให้สถานะเริ่มต้นคำนวณจากยอดใช้ไปวันนี้เทียบงบ ตาม BR3.4 | New |
| R-06 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/construction/functional-design/functional-spec.md > WF1 ขั้น 3 และ WF2 | ข้อความผิดพลาดของยอดเริ่มต้นใช้รหัส E-OPENING ("ใส่เป็นตัวเลขตั้งแต่ 0 ขึ้นไป") ซึ่งรวมกรณีเกิน MAX และรูปแบบผิดไว้ในข้อความเดียว แต่ BR1.4 อ้าง BR2.1 ที่แยกข้อความ 4 แบบ ผู้พัฒนาจะเลือกข้อความไม่ตรงกัน | ระบุว่ายอดเริ่มต้นใช้ข้อความของ BR2.1 ยกเว้นกรณี 0 ที่รับได้ หรือเพิ่มข้อความเกิน MAX ให้ E-OPENING | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| (ไม่มี) | stage นี้ไม่ได้กำหนด validation tool | ตรวจอ้างอิง FR1.1 ถึง FR5.4 จาก traceability.json เทียบ rules.md ด้วยตาและพบว่าทุก FR มี BR รองรับ |

### Summary

กฎเรื่องเงิน รายการคู่ และ all-or-nothing ครบพอให้นักพัฒนาสร้างได้โดยไม่ต้องถามสถาปนิก ข้อที่ควรพิจารณาก่อนอนุมัติคือการตรวจไฟล์นำเข้าที่ยังไม่ครอบคลุมข้อจำกัดของ entity และกรณีสองแท็บที่อาจเขียนทับข้อมูลของอีกแท็บ ส่วนที่เหลือเป็นข้อเล็กน้อย

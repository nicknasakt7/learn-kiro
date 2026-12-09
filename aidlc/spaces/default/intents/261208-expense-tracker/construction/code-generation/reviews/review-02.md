## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** ไม่ได้ระบุในคำสั่งส่งงาน (ไม่มีบรรทัด Date for this review)
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | expense-tracker/src/features/entries/screens/EntryFormScreen.tsx บรรทัด 59-67 (และ EntryEditScreen.tsx บรรทัด 52 และ 63, BoxFormScreen.tsx บรรทัด 36 และ 49, MoveSheet.tsx บรรทัด 63, BoxDetailScreen.tsx บรรทัด 42) ร่วมกับ expense-tracker/src/app/providers.tsx บรรทัด 22-38 | 1. ผิด BR7.1/BR7.2 และ AC5.1.2: เมื่อเขียน localStorage ไม่ได้ `run()` คืนผลสำเร็จตามปกติ (`providers.tsx` เก็บผล `storage.save` ไว้ใน `storageOk` เท่านั้น ไม่ส่งกลับให้หน้าจอ) ทุกหน้าจึงยังแสดง toast "บันทึกแล้ว" หรือ "สร้างกล่อง ... แล้ว" คู่กับแถบเตือน "ข้อมูลจะไม่ถูกบันทึกในเครื่องนี้" ซึ่งขัดกับกฎที่ว่า "ไม่แสดงว่าบันทึกสำเร็จ" test ใน `App.test.tsx` บรรทัด 134-145 ใช้ `failSave: true` แต่ไม่ตรวจว่า toast สำเร็จไม่ขึ้น จึงไม่จับข้อผิดนี้ | ให้ `run` และ `replace` คืนสถานะการเก็บ (เช่น `{ result, persisted }`) หรือเปิด `storageOk` ให้หน้าจอตรวจทันทีหลังสั่ง แล้วข้าม toast สำเร็จเมื่อบันทึกไม่ได้ (เปลี่ยนเป็นไม่แสดง toast หรือแสดงข้อความว่าใช้ได้เฉพาะหน้านี้) เพิ่มการยืนยันใน test BR7.2 ว่าไม่มีข้อความ "บันทึกแล้ว" ทั้งหน้า record, edit, box form และ move | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261208-expense-tracker/construction/code-generation/traceability.json (หลายแถว coverage) | 2. target ของ AC ไม่ตรงกับเนื้อหา AC ใน stories.md (เทียบแล้ว): AC1.1.1 (หน้าแรกว่าง) ชี้ BoxFormScreen แต่ควรเป็น HomeScreen และ EmptyState. AC1.1.5 (ยอดเริ่มต้นผิดรูปแบบ) ชี้ EmptyState กับ App.test ซึ่งไม่เกี่ยว ควรเป็น commands.ts และ commands-box.test.ts. AC1.1.6 (ผู้ใช้จริง 3 คนทำเสร็จใน 2 นาที) ชี้ use-focus-first-invalid.ts ทั้งที่ไม่มีโค้ดหรือ test ใดครอบคลุม. AC1.3.2 (งบ 300 ถูกบันทึก) ชี้ BudgetMeter แทน commands.ts. AC1.3.4 (งบ 0 หรือติดลบถูกปฏิเสธ) ชี้ BudgetMeter และ record-entry.spec.ts แทน commands-box.test.ts. AC2.2.4 (ย้ายออกไม่นับเป็นการใช้) ชี้ EntryFormScreen แทน queries.test.ts. AC3.1.4 (ปล่อยบนที่ว่างหรือกล่องเดิม) ชี้ MoveSheet และ App.tsx แทน use-long-press-drag.ts. AC3.1.6 (ย้ายเกินยอด) ชี้ use-long-press-drag.ts แทน commands-transfer.test.ts. AC4.1.4 (แก้งบแล้วคำนวณใหม่) ชี้ use-focus-first-invalid.ts แทน queries.ts. AC4.2.4 (เงินที่มีทั้งหมดลดลงหลังลบกล่อง) ชี้ ConfirmDialog แทน queries.ts และ SummaryCard. AC4.4.1 ไม่มี test ใดยืนยันยอดกลับหลังลบ. AC4.4.4 (ยกเลิกการลบรายการ) ชี้ commands.ts แทน ConfirmDialog และ EntryEditScreen. AC5.1.2 ระบุสถานะ OK แต่ยังไม่จริง (ดูข้อ 1). AC5.1.3 (ไม่ส่งข้อมูลออกนอกเครื่อง) ชี้ BackupReminder และ queries ซึ่งไม่เกี่ยว. AC5.2.2 (สำรองตอนไม่มีกล่อง) ไม่มี test นำเข้า-ส่งออกกรณี wallet ว่าง | 3. แก้ target ของแต่ละ AC ข้างต้นให้ชี้ไฟล์ที่ทำหรือทดสอบ AC นั้นจริง ตั้ง AC1.1.6 และ AC5.1.3 เป็น Deferred หรือ N/A พร้อมเหตุผล (ต้องทดสอบกับผู้ใช้จริงหรือตรวจ network ด้วยมือ) และตั้ง AC5.1.2 เป็น GAP จนกว่าจะแก้ข้อ 1 ตรวจแถวที่เหลือด้วยวิธีเดียวกัน เพราะรูปแบบที่ผิดดูเหมือนการเลื่อนลำดับ AC ไม่ใช่ความผิดพลาดครั้งเดียว | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261208-expense-tracker/construction/code-generation/traceability.json แถว AC3.2.4 และ AC4.4.1 และ expense-tracker/e2e/move-money.spec.ts | 4. AC3.2.4 (Escape หรือยกเลิกปิด S5 แล้วโฟกัสกลับที่ปุ่มย้ายเงิน) และ AC4.4.1 (ลบรายการแล้วยอดกลับ) ถูกระบุว่า OK แต่ไม่พบ test ที่ตรวจโฟกัสกลับ และไม่พบ test UI ที่ลบรายการแล้วเช็กยอด (`commands-edit.test.ts` ทดสอบเฉพาะ domain) `MoveSheet.tsx` ใช้ Drawer ที่ไม่ได้ส่ง trigger กลับไปคืนโฟกัสเอง | เพิ่ม test (App.test หรือ e2e) ที่กด Escape แล้วตรวจ `document.activeElement` และอีกตัวที่ลบรายการผ่านหน้าจอแล้วตรวจยอด ถ้าโฟกัสไม่กลับให้ใส่โค้ดคืนโฟกัสใน `onClose` | Resolved (reviewer) |
| R-04 | Minor | expense-tracker/src/domain/backup.ts บรรทัด 126-132 และ 63-123 (validateWallet) | 5. การตรวจไฟล์นำเข้า (BR7.4) ตรวจว่าคู่ชี้กันและจำนวนเท่ากัน แต่ไม่ตรวจว่าคู่อยู่คนละกล่อง และไม่ตรวจว่าชนิดของคู่สอดคล้องกัน (transferOut คู่กับ transferIn หรือ debtPayment) ไฟล์ที่แก้มือแล้วคู่อยู่กล่องเดียวกันหรือชนิดผิดจึงผ่านการตรวจ และไม่ตรวจว่า opening ไม่เกินหนึ่งรายการต่อกล่องแบบบังคับว่ากล่องต้องมี opening (ยอมรับได้ถ้าตั้งใจ) | เพิ่มเงื่อนไขว่า `pair.boxId !== e.boxId` และคู่ชนิดต้องเป็นชุดที่ `commands.ts` สร้างได้ พร้อม test กรณีไฟล์ผิดสองแบบนี้ | Unresolved |
| R-05 | Minor | expense-tracker/src/domain/commands.ts บรรทัด 1 (และ queries.ts บรรทัด 1, backup.ts บรรทัด 1, errors.ts บรรทัด 1) กับ expense-tracker/src/lib/format.ts บรรทัด 1 | 6. Domain import `@/lib/format` และ `lib/format` import ชนิดจาก domain เป็นการพึ่งพากันสองทาง (ชนิดเท่านั้นฝั่ง format จึงไม่เกิด cycle ตอนรัน) ไม่มี React อยู่ใน domain ตามที่ต้องการ แต่ขอบเขตชั้นไม่ชัด | ย้าย `formatAmount`, `formatBaht`, `localDateKey`, `isSameLocalDay` ไปไว้ใน `src/domain/` (หรือ `src/domain/format.ts`) แล้วให้ `lib/format.ts` re-export เพื่อให้ domain ไม่พึ่ง lib | Unresolved |
| R-06 | Minor | expense-tracker/src/domain/commands.ts บรรทัด 260 และ expense-tracker/src/features/entries/screens/EntryFormScreen.tsx บรรทัด 62-65 | 7. ข้อผิดพลาดของ field `kind` และ `boxId` (เช่น ชนิดรายการไม่ตรงกับประเภทกล่อง) ถูกเก็บใน `errors` แต่ไม่มี field ใดแสดง ผู้ใช้จะกดบันทึกแล้วไม่เห็นอะไร กรณีนี้เกิดได้ยากเพราะ UI จำกัดตัวเลือกไว้แล้ว | แสดงข้อความ error ที่ไม่ตรงกับ field ใด ๆ ในแถบ Alert ระดับฟอร์ม หรือ toast.error | Unresolved |
| R-07 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/construction/code-generation/traceability.json แถว BR7.6 | 8. BR7.6 (หลายแท็บ) ตั้งเป็น Deferred โดยอ้างความเสี่ยง R-02 ที่ functional design ยอมรับไว้ แต่ R-02 ใน functional-design-questions.md บรรทัด 29 พูดถึงเรื่องยอดเริ่มต้นแก้ไม่ได้ ไม่ใช่เรื่องหลายแท็บ การอ้างอิงจึงไม่ตรง และโค้ดไม่มีการฟัง `storage` event ผู้ใช้ที่เปิดสองแท็บจะเขียนทับข้อมูลกันได้เงียบ ๆ | แก้ข้อความ Deferred ให้อ้างการยอมรับความเสี่ยงที่มีจริง (หรือบันทึกการตัดสินใจใหม่ที่ gate) และระบุในสรุปส่งมอบว่าสองแท็บเขียนทับกันได้ | Unresolved |
| R-08 | Minor | expense-tracker/src/styles/globals.css บรรทัด 4-5 | 9. import token จาก `../../../design-system/` ซึ่งอยู่นอกโฟลเดอร์ `expense-tracker/` build ผ่านเมื่อมี repo ทั้งโครงสร้างเท่านั้น และ `components.json` ของ shadcn ต้องไม่ถูกทับค่าธีมตอนเพิ่ม component ใหม่ ค่าสีใน globals.css อ้าง token ทั้งหมด ไม่พบสี hex ใน `src/` (นอก components/ui) ถือว่าผ่านเรื่องธีม | บันทึกข้อกำหนดนี้ใน README ของโปรเจกต์ว่าต้องมีโฟลเดอร์ `design-system/` อยู่ข้างโปรเจกต์ | Unresolved |
| R-09 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/construction/code-generation/code-generation-plan.md และ code-generation-questions.md | 10. แผนถูกแก้หลังได้รับอนุมัติ (ขั้น 1 และอีก 9 ขั้น รวมคำสั่งทดสอบ) โดยการตรวจอนุมัติซ้ำปิดอยู่ บันทึกอนุมัติใน code-generation-questions.md จึงตรงกับแผนรุ่นแรก ไม่ใช่รุ่นที่สร้างจริง (เพิ่ม Playwright และ shadcn/ui ตามที่ผู้ใช้ขอระหว่างทาง) | ให้ผู้ใช้ยืนยันแผนปัจจุบันที่ gate ครั้งสุดท้าย เพื่อให้บันทึกอนุมัติและแผนที่สร้างตรงกัน | Unresolved |
| R-10 | Minor | aidlc/spaces/default/intents/261208-expense-tracker/construction/code-generation/traceability.json > coverage แถว AC2.1.5 | 1. แถวนี้เป็น GAP โดยระบุว่าไม่พบตัวกันการกดบันทึกซ้ำ แต่ expense-tracker/src/features/entries/screens/EntryFormScreen.tsx บรรทัด 40 และ 57-59 มี busy ref ที่ตัดการ submit ซ้ำ (ระบุเป็น BR4.5 ในคอมเมนต์) ข้อความใน GAP จึงไม่ตรงกับโค้ด สิ่งที่ขาดจริงคือ test ไม่ใช่ตัวกัน | แก้ target ของ GAP เป็นข้อความว่ามีตัวกันแล้วแต่ยังไม่มี test หรือเพิ่ม test กดบันทึกสองครั้งติดกันแล้วเปลี่ยนเป็น OK ชี้ App.test.tsx | New |
| R-11 | Minor | expense-tracker/src/features/backup/screens/DataScreen.tsx > บรรทัด 53-54 (สำรองข้อมูล) | 2. เรียก replace(markBackedUp(...)) โดยไม่ดูค่าที่คืนมา แล้วแสดง toast สำเร็จเสมอ ถ้าเขียน lastBackup ลงเครื่องไม่ได้ ข้อความ สำรองข้อมูลแล้ว ยังตรงกับการดาวน์โหลดไฟล์จริง จึงไม่ทำให้เข้าใจผิดเรื่องการเก็บข้อมูล แต่เป็นรูปแบบเดียวกับ R-01 ที่ยังไม่สม่ำเสมอ | ถ้าต้องการให้สม่ำเสมอ ให้รับค่า persisted และแจ้งเมื่อบันทึกเวลาสำรองไม่ได้ ไม่บล็อกการส่งงาน | New |
| R-12 | Minor | expense-tracker/src/app/App.test.tsx > บรรทัด 149-197 | 3. test ของ R-01 ครอบคลุม 4 หน้าจอ (บันทึกรายการ แก้รายการ สร้างกล่อง ย้ายเงิน) ส่วนลบรายการ ลบกล่อง แก้กล่อง และนำเข้าไฟล์ แก้ไขแล้วใน โค้ด แต่ยังไม่มี test | เพิ่มกรณีลบและนำเข้าเมื่อสะดวก ไม่บล็อกการส่งงาน | New |

> R-01 Reviewer note: run คืนค่า persisted จาก storage.save (providers.tsx บรรทัด 33-38) และทุกหน้าที่เปลี่ยนข้อมูลเรียก notifySaved (EntryForm, EntryEdit ทั้งแก้และลบ, BoxForm ทั้งสร้างและแก้, BoxDetail ลบ, MoveSheet, DataScreen นำเข้า) เมื่อเขียนไม่ได้จะขึ้นข้อความเตือนแทน toast สำเร็จ ทดสอบใน App.test.tsx บรรทัด 149-197 ผ่าน

> R-02 Reviewer note: traceability.json ทุกแถว OK ชี้ไปไฟล์ที่มีอยู่จริง (ตรวจครบทุกเส้นทาง) และตรงกับ AC ที่สุ่มตรวจ ยกเว้น AC2.1.5 ดูข้อใหม่ข้อ 1

> R-03 Reviewer note: มี test ของ AC3.2.4 (App.test.tsx บรรทัด 199-207 ตรวจโฟกัสกลับที่ปุ่ม) และ AC4.4.1 (บรรทัด 209-223 ตรวจยอดกลับเป็น 3,500.00) โค้ดคืนโฟกัสอยู่ใน App.tsx บรรทัด 49-55

> R-04 Reviewer note: นอกขอบเขตรอบนี้ ไม่ได้ตรวจซ้ำ

> R-05 Reviewer note: นอกขอบเขตรอบนี้ ไม่ได้ตรวจซ้ำ

> R-06 Reviewer note: นอกขอบเขตรอบนี้ ไม่ได้ตรวจซ้ำ

> R-07 Reviewer note: BR7.6 ยัง Deferred ตามที่บันทึกไว้

> R-08 Reviewer note: นอกขอบเขตรอบนี้ ไม่ได้ตรวจซ้ำ

> R-09 Reviewer note: นอกขอบเขตรอบนี้ ไม่ได้ตรวจซ้ำ

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| npm --prefix expense-tracker test | PASS: 11 ไฟล์ 93 test | ไม่มี regression |
| npm --prefix expense-tracker run typecheck | PASS (tsc -b --noEmit ไม่มี error) | build ไม่พัง |
| ตรวจเส้นทาง target ทุกแถวใน traceability.json | ทุกไฟล์มีอยู่จริง | ตรงเงื่อนไขของ traceability check |

### Summary

ข้อ R-01, R-02 และ R-03 แก้แล้วจริง test และ typecheck ผ่าน ไม่พบ regression ที่ทำให้กฎธุรกิจหรือ build พัง จึงให้ READY

รายการข้อสังเกต:
1. Minor, traceability.json แถว AC2.1.5: GAP ผิดข้อเท็จจริง เพราะมี busy ref กันกดซ้ำใน EntryFormScreen.tsx บรรทัด 57-59 ขาดแค่ test
2. Minor, DataScreen.tsx บรรทัด 53-54: ไม่ตรวจผลบันทึกของ replace ตอนสำรองข้อมูล
3. Minor, App.test.tsx บรรทัด 149-197: test เขียนไม่ได้ยังไม่ครอบคลุมลบรายการ ลบกล่อง แก้กล่อง และนำเข้า

# Interaction Specification: Expense Tracker กล่องเงิน

รูปแบบตาม `component-spec-template.md` component พื้นฐาน (ปุ่ม ช่องกรอก การ์ด ฯลฯ) อยู่ใน Base design system (`design-system/base/components.css`) เอกสารนี้กำหนดเฉพาะ component ของโปรเจกต์นี้ที่ประกอบจาก Base พฤติกรรมมาจาก `inception/user-stories/stories.md` และ `inception/requirements-analysis/requirements.md` และหน้าจอมาจาก `ideation/rough-mockups/wireframes.md` กับ `ideation/rough-mockups/user-flow.md`

## BoxCard (การ์ดกล่อง)

| Field | Value |
|---|---|
| Component | BoxCard |
| Description | การ์ดหนึ่งกล่องบนหน้าแรก แตะเพื่อเปิด กดค้างเพื่อลากย้ายเงิน |
| Category | display / input |
| ประกอบจาก | `.ds-card--interactive.ds-card--accent`, `.ds-badge`, `.ds-meter` |

### States

| State | Description | Trigger |
|---|---|---|
| default | แถบสีซ้ายตามประเภท badge ประเภท ชื่อ และยอด | page load |
| hover | เงาเข้มขึ้น (`--ds-shadow-2`) | mouseover |
| focus | วงโฟกัส (`--ds-focus-ring`) | Tab |
| pressed | ย่อลง 1% | pointerdown |
| lifted | ยกขึ้นพร้อมเงา 3 และสั่นสั้น ๆ ถ้าเครื่องรองรับ | กดค้างครบ 500 ms โดยนิ้วขยับไม่เกิน 8px |
| dragging | การ์ดต้นทางจาง และมีสำเนาการ์ดเลื่อนตามนิ้ว | ลากหลังจาก lifted |
| drop-target | กรอบเส้นประสีหลัก พื้นสีอ่อน | การ์ดกล่องอื่นอยู่ใต้นิ้ว |
| budget: normal / full / over | meter สีหลัก / สีเตือนพร้อม badge "ครบงบแล้ว" / สีผิดพลาดพร้อม badge "⚠ เกินงบ X" | ยอดใช้วันนี้เทียบงบ (FR2.4) |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| box | object | yes | — | id, name, type, budget |
| balance | number (สตางค์) | yes | — | ยอดที่คำนวณแล้ว |
| spentToday | number (สตางค์) | no | 0 | ใช้เมื่อเป็นเงินใช้รายวันที่มีงบ |
| draggable | boolean | no | true เมื่อมีตั้งแต่ 2 กล่อง | เปิดการกดค้างเพื่อลาก |
| onOpen / onDrop | function | yes | — | เปิด S3 / เปิด S5 พร้อม from และ to |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | เต็มความกว้างคอลัมน์ `touch-action: pan-y` ให้ปัดเลื่อนหน้าจอได้ก่อนกดค้าง |
| tablet (768–1024px) | เหมือนมือถือ ในคอลัมน์ 480px |
| desktop (>1024px) | เหมือนมือถือ ลากด้วยเมาส์ได้ (กดค้าง 500 ms เหมือนกัน) |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `button` |
| Keyboard interaction | Tab ไปที่การ์ด Enter หรือ Space เพื่อเปิด การย้ายเงินด้วยคีย์บอร์ดใช้ปุ่ม "ย้ายเงิน" แทนการลาก |
| Label / aria-label | "ชื่อ, ประเภท, ยอด X บาท" หรือ "หนี้คงเหลือ X บาท" |
| Contrast ratio | WCAG AA (4.5:1 ข้อความ, 3:1 แถบสีและกรอบ) |
| Screen reader | meter มี `aria-label` บอกเปอร์เซ็นต์ badge เกินงบอ่านเป็นข้อความ |
| Focus management | หลังย้ายเงินสำเร็จ หน้าแรกถูกวาดใหม่และ toast ประกาศผล |

## MoneyInput (ช่องจำนวนเงิน)

| Field | Value |
|---|---|
| Component | MoneyInput |
| Description | ช่องกรอกจำนวนเงินบาท ใช้ในทุกฟอร์ม |
| Category | input |
| ประกอบจาก | `.ds-field`, `.ds-input.ds-input--money`, `.ds-error` |

### States

| State | Description | Trigger |
|---|---|---|
| default | ตัวเลขแบบ tabular ขนาด 18px | page load |
| focus | กรอบสีหลัก และวงสีอ่อน | แตะหรือ Tab |
| error | กรอบและพื้นสีผิดพลาด ข้อความใต้ช่องพร้อม "!" | ส่งฟอร์มแล้วไม่ผ่านกฎ |
| disabled / readonly | พื้นเทา | กล่องถูกเลือกไว้แล้ว |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| allowZero | boolean | no | false | ยอดเริ่มต้นรับ 0 ได้ |
| max | number (สตางค์) | no | 999999999 | เพดาน 9,999,999.99 บาท |

กฎการอ่านค่า: ตัดจุลภาคออก รับเฉพาะตัวเลขที่มีทศนิยมไม่เกิน 2 ตำแหน่ง แปลงเป็นสตางค์ (จำนวนเต็ม) ทันที ข้อความผิดพลาด: "ใส่จำนวนเงิน", "ใส่ตัวเลข ทศนิยมไม่เกิน 2 ตำแหน่ง", "ใส่จำนวนเงินมากกว่า 0", "ไม่เกิน 9,999,999.99 บาท"

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | `inputmode="decimal"` เปิดแป้นตัวเลข ขนาดตัวอักษร 16px ขึ้นไปจึงไม่ซูม |
| tablet (768–1024px) | เหมือนมือถือ |
| desktop (>1024px) | เหมือนมือถือ |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | textbox (native input) |
| Keyboard interaction | พิมพ์ได้ปกติ Enter ส่งฟอร์ม |
| Label / aria-label | label ด้านบนเสมอ มีหน่วย "(บาท)" |
| Contrast ratio | WCAG AA |
| Screen reader | `aria-invalid` และ `aria-describedby` ชี้ไปที่ข้อความผิดพลาด |
| Focus management | ฟอร์มที่ไม่ผ่าน ย้ายโฟกัสไปที่ช่องแรกที่ผิด |

## MoveSheet (หน้าย้ายเงิน S5)

| Field | Value |
|---|---|
| Component | MoveSheet |
| Description | bottom sheet เลือกต้นทาง ปลายทาง และจำนวน |
| Category | feedback / input |
| ประกอบจาก | `.ds-overlay`, `.ds-sheet`, `.ds-select`, MoneyInput, `.ds-alert` |

### States

| State | Description | Trigger |
|---|---|---|
| default | เลือกต้นทางเป็นกล่องแรกที่ไม่ใช่หนี้ ปลายทางเป็นกล่องถัดไป | กดปุ่ม "ย้ายเงิน" |
| preset | เลือกต้นทางและปลายทางไว้แล้ว | ปล่อยการลากบนกล่องอื่น หรือเปิดจาก S3 |
| to-debt | แสดง alert ว่าเป็นการจ่ายหนี้ พร้อมหนี้คงเหลือ | ปลายทางเป็นกล่องหนี้ |
| from-debt | alert สีผิดพลาด ปุ่มย้ายปิดใช้งาน | ต้นทางเป็นกล่องหนี้ |
| error | ข้อความใต้ช่องจำนวน (ยอดไม่พอ, เกินหนี้, รูปแบบผิด) | ส่งแล้วไม่ผ่าน |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| from | box id | no | กล่องแรกที่ไม่ใช่หนี้ | ต้นทาง |
| to | box id | no | กล่องถัดไป | ปลายทาง (รายการไม่มีกล่องต้นทาง) |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | sheet เต็มความกว้าง สูงไม่เกิน 92% ของจอ |
| tablet (768–1024px) | sheet กว้าง 480px กึ่งกลางด้านล่าง |
| desktop (>1024px) | เหมือนแท็บเล็ต |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `dialog` พร้อม `aria-modal="true"` และ `aria-labelledby` |
| Keyboard interaction | โฟกัสอยู่ใน sheet, Tab วน, Escape ปิด |
| Label / aria-label | หัวข้อ "ย้ายเงินระหว่างกล่อง" |
| Contrast ratio | WCAG AA |
| Screen reader | toast ประกาศ "ย้าย X บาท ไป Y แล้ว" |
| Focus management | เปิดแล้วโฟกัสที่ช่องจำนวน ปิดแล้วกลับไปที่ปุ่มที่เปิด |

## ConfirmDialog (ยืนยันการกระทำที่ย้อนไม่ได้)

| Field | Value |
|---|---|
| Component | ConfirmDialog |
| Description | ยืนยันก่อนลบกล่อง ลบรายการ หรือแทนที่ข้อมูลด้วยไฟล์นำเข้า |
| Category | feedback |
| ประกอบจาก | `.ds-overlay--center`, `.ds-dialog`, `.ds-btn--danger` หรือ `--primary` |

### States

| State | Description | Trigger |
|---|---|---|
| open | หัวข้อเป็นคำถาม เนื้อหาบอกสิ่งที่จะหาย (ชื่อ ยอด จำนวนรายการ) | กดลบหรือเลือกไฟล์ที่ถูกต้อง |
| confirmed | ปิดแล้วทำรายการ | กดปุ่มยืนยัน |
| cancelled | ปิด ไม่มีอะไรเปลี่ยน | ยกเลิก หรือ Escape |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| title | string | yes | — | เช่น "ลบกล่อง ใช้จ่ายรายวัน?" |
| body | string | yes | — | ผลที่จะเกิด |
| ok | string | yes | — | ชื่อปุ่มบอกการกระทำ เช่น "ลบกล่อง" ไม่ใช่ "ตกลง" |
| danger | boolean | no | true | ปุ่มสีผิดพลาด |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | กลางจอ กว้างเต็มลบขอบ 16px |
| tablet (768–1024px) | กว้างไม่เกิน 360px |
| desktop (>1024px) | กว้างไม่เกิน 360px |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `alertdialog` |
| Keyboard interaction | โฟกัสแรกอยู่ที่ "ยกเลิก" เพื่อกัน Enter ลบโดยไม่ตั้งใจ, Escape เท่ากับยกเลิก |
| Label / aria-label | `aria-labelledby` หัวข้อ, `aria-describedby` เนื้อหา |
| Contrast ratio | WCAG AA |
| Screen reader | อ่านหัวข้อและผลที่จะเกิดเมื่อเปิด |
| Focus management | ปิดแล้วกลับไปที่ปุ่มที่เปิด |

## พฤติกรรมร่วม

- **Toast:** ทุกการบันทึกที่สำเร็จแสดง toast 3 วินาที (`role="status"`) การเตือนเกินงบหลังบันทึกใช้ toast แบบเตือน
- **ข้อความผิดพลาด:** อยู่ใต้ช่องที่ผิด มีเครื่องหมาย "!" ไม่ใช้สีอย่างเดียว ค่าที่กรอกไว้ไม่หาย
- **การเคลื่อนไหว:** 120 ถึง 200 ms และปิดทั้งหมดเมื่อผู้ใช้ตั้ง `prefers-reduced-motion`
- **กติกาเงิน:** คำนวณเป็นสตางค์ ทุกการบันทึกตรวจบนสำเนาข้อมูลก่อน ถ้ากล่องใดติดลบหรือเกินเพดาน จะไม่บันทึกอะไรเลย (FR4.4, NFR4)

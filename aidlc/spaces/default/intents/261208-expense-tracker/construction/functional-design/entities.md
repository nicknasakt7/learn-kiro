# Entities: Expense Tracker กล่องเงิน

ที่มา: `inception/requirements-analysis/requirements.md` (FR1 ถึง FR5, NFR4) และ `inception/user-stories/stories.md` ส่วนคำตอบของขั้นนี้อยู่ใน `functional-design-questions.md` แผนนี้ไม่มีขั้น Domain Design และ Units Generation แอปจึงเป็นหน่วยเดียว และไม่มีระบบหลังบ้าน ทุก entity อยู่ในข้อมูลของเบราว์เซอร์ก้อนเดียว

YAML ด้านล่างเป็นต้นฉบับ ส่วนแผนภาพใน `functional-spec.md` สร้างตามนี้

```yaml
entities:
  - name: Wallet
    description: ข้อมูลทั้งหมดของผู้ใช้หนึ่งคนในเบราว์เซอร์หนึ่งตัว เก็บและสำรองเป็นก้อนเดียว (aggregate root)
    attributes:
      - { name: schemaVersion, type: integer, required: true, default: 1, constraints: "เพิ่มเมื่อรูปแบบข้อมูลเปลี่ยน" }
      - { name: nextId, type: integer, required: true, default: 1, min: 1, constraints: "ตัวนับรหัสของ Box และ Entry ไม่ใช้ซ้ำ" }
      - { name: lastBackupAt, type: datetime, required: false, default: null, constraints: "เวลาที่สำรองข้อมูลสำเร็จครั้งล่าสุด" }
      - { name: backupReminderHiddenUntil, type: date, required: false, default: null, constraints: "ซ่อนแถบเตือนสำรองถึงวันนี้" }
    relationships:
      - { to: Box, cardinality: "1 to 0..*", direction: "Wallet owns Box" }
      - { to: Entry, cardinality: "1 to 0..*", direction: "Wallet owns Entry" }

  - name: Box
    description: กล่องเงินหนึ่งกล่อง ยอดของกล่องไม่ได้เก็บไว้ แต่คำนวณจากรายการทั้งหมดของกล่อง (BR2.3)
    attributes:
      - { name: id, type: integer, required: true, unique: true, constraints: "มาจาก Wallet.nextId" }
      - { name: name, type: text, required: true, min: 1, max: 40, constraints: "ตัดช่องว่างหน้าหลัง ไม่ซ้ำแบบไม่สนตัวพิมพ์ (BR1.1, BR1.2)" }
      - { name: type, type: enum, required: true, allowed: [daily, saving, debt, other], constraints: "เปลี่ยนไม่ได้หลังสร้าง (BR1.3)" }
      - { name: dailyBudget, type: money, required: false, default: null, min: 1, max: 999999999, constraints: "มีได้เฉพาะ type = daily (BR1.5)" }
      - { name: createdAt, type: datetime, required: true, constraints: "ใช้เรียงลำดับบนหน้าแรก (BR3.6)" }
    relationships:
      - { to: Entry, cardinality: "1 to 1..*", direction: "Box has Entry (อย่างน้อยรายการยอดเริ่มต้น)" }

  - name: Entry
    description: รายการเงินหนึ่งรายการในกล่องหนึ่งกล่อง
    attributes:
      - { name: id, type: integer, required: true, unique: true }
      - { name: boxId, type: reference, required: true, references: Box.id }
      - { name: kind, type: enum, required: true, allowed: [opening, add, spend, transferOut, transferIn, debtPayment, debtIncrease], constraints: "ชนิดที่ใช้ได้ขึ้นกับประเภทกล่อง (BR4.1)" }
      - { name: amount, type: money, required: true, min: 0, max: 999999999, constraints: "มากกว่า 0 ยกเว้น opening ที่เป็น 0 ได้ (BR2.1, BR1.4)" }
      - { name: note, type: text, required: false, default: "", max: 60 }
      - { name: at, type: datetime, required: true, constraints: "ระบบใส่ให้ตอนบันทึก แก้ไม่ได้ (BR4.4)" }
      - { name: pairId, type: reference, required: false, default: null, references: Entry.id, constraints: "รายการคู่ของการย้ายเงินหรือจ่ายหนี้จากกล่อง (BR6.4, BR4.2)" }
      - { name: counterpartName, type: text, required: false, default: null, constraints: "ชื่อกล่องคู่ เก็บไว้แสดงเมื่อกล่องคู่ถูกลบ (BR5.3)" }
      - { name: counterpartDeleted, type: boolean, required: true, default: false }
      - { name: source, type: enum, required: false, allowed: [box, outside], constraints: "มีเฉพาะ kind = debtPayment (BR4.2)" }
    constraints:
      - "ถ้ามี pairId รายการคู่ต้องมี pairId ชี้กลับมา และ amount เท่ากันเสมอ (BR5.2)"
      - "แต่ละ Box มี opening ได้หนึ่งรายการเท่านั้น และลบไม่ได้ (BR5.1)"

value_objects:
  - name: money
    description: จำนวนเงินบาทเก็บเป็นสตางค์ (จำนวนเต็ม) เพื่อไม่ให้มีเศษจากทศนิยม (BR2.2, NFR4)
    constraints: "0 ถึง 999999999 สตางค์ (9,999,999.99 บาท)"
  - name: BackupFile
    description: ไฟล์สำรองข้อมูล
    attributes:
      - { name: app, type: text, required: true, allowed: [kluengngoen] }
      - { name: schemaVersion, type: integer, required: true }
      - { name: exportedAt, type: datetime, required: true }
      - { name: wallet, type: Wallet, required: true }
```

## สรุป

| Entity | หน้าที่ | หมายเหตุ |
|--------|---------|----------|
| Wallet | ข้อมูลทั้งหมดของผู้ใช้ เก็บและสำรองเป็นก้อนเดียว | ทุกคำสั่งเปลี่ยน Wallet ทั้งก้อนแบบ all-or-nothing (BR2.5) |
| Box | กล่องเงิน | ยอดคำนวณจากรายการ ไม่ได้เก็บเป็นตัวเลขแยก จึงไม่มีทางที่ยอดกับรายการจะไม่ตรงกัน |
| Entry | รายการเงิน | ยอดเริ่มต้นเป็นรายการ `opening` (Q3) การย้ายเงินและการจ่ายหนี้จากกล่องเป็นรายการคู่ |
| money | จำนวนเงินเป็นสตางค์ | |
| BackupFile | ไฟล์สำรอง | มีชื่อแอปและเวอร์ชันของรูปแบบข้อมูล เพื่อให้แอปรุ่นหลังอ่านไฟล์เก่าได้ |

### ผลของแต่ละชนิดรายการต่อยอดกล่อง

| kind | ชื่อบนหน้าจอ | กล่องที่ใช้ได้ | ผลต่อยอด |
|------|--------------|----------------|----------|
| opening | ยอดเริ่มต้น / ยอดหนี้เริ่มต้น | ทุกประเภท | + |
| add | เพิ่มเงิน | ไม่ใช่หนี้ | + |
| spend | ใช้เงิน | ไม่ใช่หนี้ | − |
| transferOut | ย้ายออก / จ่ายหนี้ (ฝั่งกล่องต้นทาง) | ไม่ใช่หนี้ | − |
| transferIn | ย้ายเข้า | ไม่ใช่หนี้ | + |
| debtPayment | จ่ายหนี้ | หนี้ | − |
| debtIncrease | หนี้เพิ่ม | หนี้ | + |

กล่องหนี้มียอดเป็นหนี้คงเหลือ จึงลดลงเมื่อจ่ายหนี้

## ต่างจากต้นแบบ

ต้นแบบ Hi-fi เก็บยอดเริ่มต้นเป็นค่าของกล่อง แต่ในแอปจริง ยอดเริ่มต้นจะเป็นรายการ `opening` ตามคำตอบ Q3 ส่วนเวลาบนหน้าจอเหมือนเดิม

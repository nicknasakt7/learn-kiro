# Frontend Components: Expense Tracker กล่องเงิน

component พื้นฐานมาจาก Base design system (`design-system/base/components.css`) และ map ไว้ใน `inception/refined-mockups/design-system-mapping.md` เอกสารนี้กำหนดลำดับชั้น ข้อมูลเข้า สถานะ และการเชื่อมกับคำสั่งใน `functional-spec.md` และกฎใน `rules.md` ส่วน story มาจาก `inception/user-stories/stories.md` และ requirement มาจาก `inception/requirements-analysis/requirements.md`

## ลำดับชั้น

```
App (โหลด Wallet, จัดการหน้าจอ, toast, overlay)
|-- StorageBanner                     BR7.2
|-- HomeScreen (S1)
|   |-- AppBar [ปุ่ม "ข้อมูล" -> S6]
|   |-- BackupReminder                BR7.5
|   |-- SummaryCard (เงินที่มี / หนี้คงเหลือ)   BR3.1, BR3.2
|   |-- EmptyState                    BR3.7
|   |-- BoxList
|   |   `-- BoxCard (ซ้ำ)              BR3.4, BR6.5
|   |       `-- BudgetMeter
|   `-- BottomBar [บันทึกรายการ] [ย้ายเงิน]   BR6.1
|-- BoxFormScreen (S2: สร้าง / แก้ไข)   WF1, WF4
|   `-- Field, MoneyInput
|-- BoxDetailScreen (S3)              WF5
|   |-- HeroBalance, BudgetMeter
|   |-- EntryList -> EntryRow (ซ้ำ)
|   `-- BottomBar
|-- EntryFormScreen (S4: บันทึก)       WF2
|   `-- Segmented (ชนิด), SourceSelect, MoneyInput, NoteInput
|-- EntryEditScreen (S4: แก้ไข)        WF6
|-- DataScreen (S6)                   WF7, WF8
|-- MoveSheet (S5)                    WF3
|-- ConfirmDialog                     BR1.6, BR5.5, BR7.4
`-- Toast
```

## สถานะของแอป

| สถานะ | เก็บที่ | หมายเหตุ |
|-------|---------|----------|
| wallet | App (แหล่งเดียว) | เปลี่ยนได้ทางเดียวคือผลของคำสั่งที่ผ่าน (BR2.5) แล้วบันทึกผ่าน Storage port |
| screen | App | `{ name, boxId?, entryId? }` ใช้กับลิงก์ตรง เช่น `#detail-3` |
| overlay | App | MoveSheet หรือ ConfirmDialog ได้ทีละอัน เก็บปุ่มที่เปิดไว้คืนโฟกัส |
| formDraft, errors | แต่ละหน้าฟอร์ม | ค่าที่กรอกอยู่จนกว่าจะบันทึกหรือออก ข้อผิดพลาดผูกกับ field |
| storageOk | App | เป็น false เมื่ออ่านหรือเขียนไม่ได้ |

ค่าที่คำนวณได้ (ยอดกล่อง เงินที่มี ใช้ไปวันนี้) ไม่เก็บซ้ำ แต่คำนวณจาก wallet ทุกครั้ง (BR2.3)

## Component หลัก

| Component | Props | Events | กฎที่ใช้ |
|-----------|-------|--------|----------|
| SummaryCard | `totalAvailable`, `totalDebt` (สตางค์) | — | BR3.1, BR3.2 |
| BoxCard | `box`, `balance`, `spentToday`, `draggable` | `open(boxId)`, `drop(fromId, toId)` | BR3.4, BR6.5 |
| BudgetMeter | `spent`, `budget` | — | BR3.4 แสดงสถานะด้วยข้อความ ไม่ใช่สีอย่างเดียว |
| MoneyInput | `value`, `allowZero`, `error` | `change(text)` | BR2.1 แปลงเป็นสตางค์ที่ Domain ไม่ใช่ที่ component |
| Segmented | `options`, `value` | `change(kind)` | BR4.1 |
| SourceSelect | `boxes` ที่ไม่ใช่หนี้, `value` | `change(boxId or outside)` | BR4.2 |
| EntryRow | `entry`, `counterpartLabel` | `open(entryId)` | BR4.4 แสดง + หรือ − ตามผลของชนิด |
| MoveSheet | `fromId?`, `toId?` | `submit(from, to, amount)`, `close` | BR6.2, BR6.3 |
| ConfirmDialog | `title`, `body`, `okLabel`, `danger` | `confirm`, `cancel` | BR1.6, BR5.5, BR7.4 |
| BackupReminder | `lastBackupAt`, `hiddenUntil` | `goBackup`, `dismiss` | BR7.5 |

## การตรวจฟอร์ม

- ตรวจเมื่อกดบันทึก (ไม่ตรวจทุกครั้งที่พิมพ์) แสดงข้อความใต้ช่อง และโฟกัสช่องแรกที่ผิด
- ข้อความทั้งหมดมาจาก error catalog ใน `functional-spec.md`
- ฟอร์มไม่ตรวจกฎเรื่องยอดเอง แต่ส่งให้คำสั่งของ Domain เพื่อให้กฎอยู่ที่เดียว

## การเชื่อมต่อ

ไม่มี API และไม่มีระบบภายนอก การเชื่อมต่อมีแค่ Storage port (เบราว์เซอร์ของเครื่อง) และการดาวน์โหลดหรืออ่านไฟล์สำรอง (NFR7)

# Design System Mapping

Base design system อยู่ที่ `design-system/` ที่ราก LearnKiro ใช้ร่วมกันทุกโปรเจกต์ (คำตอบ Q1) หน้าต้นแบบของ Base อยู่ที่ [design-system/base/index.html](../../../../../../../design-system/base/index.html) ส่วนหน้าจอที่ map ในเอกสารนี้มาจาก `ideation/rough-mockups/wireframes.md`, `ideation/rough-mockups/user-flow.md`, `inception/user-stories/stories.md` และ `inception/requirements-analysis/requirements.md`

## โครงสร้าง

| ชั้น | ไฟล์ | เปลี่ยนได้โดย |
|------|------|---------------|
| Base token | `design-system/base/tokens.css` | ทีม design system เท่านั้น (กระทบทุกโปรเจกต์) |
| Base component | `design-system/base/components.css` | ทีม design system เท่านั้น |
| ธีมโปรเจกต์ | `design-system/themes/kluengngoen.css` | โปรเจกต์นี้ เขียนทับ token อย่างเดียว |
| หน้าจอ | ต้นแบบ / โค้ดแอป | วางเลย์เอาต์ ห้ามกำหนดสี เงา หรือความโค้งมนเอง |

## Token ที่โปรเจกต์นี้เขียนทับ

| Token | Base | กล่องเงิน | เหตุผล |
|-------|------|-----------|--------|
| `--ds-primary` | #3b5bdb (น้ำเงิน) | #0f9d8a (teal) | สีหลักตามร่าง Hi-fi (Q4) |
| `--ds-primary-strong` | #2f49b0 | #0b7f70 | ใช้เป็นข้อความบนพื้นขาว contrast 4.9:1 |
| `--ds-primary-soft` | #eaefff | #e8f7f4 | พื้นของปลายทางที่วางได้และตัวเลือกที่เลือกอยู่ |
| `--ds-focus` | primary-strong | #0b7f70 | วงโฟกัสตามสีหลัก |
| `--kg-daily` | — | #2563c9 | token ของโปรเจกต์: กล่องเงินใช้รายวัน |
| `--kg-saving` | — | #0f7f55 | กล่องเงินเก็บ |
| `--kg-debt` | — | #c42b31 | กล่องหนี้สิน |
| `--kg-other` | — | #7048c4 | กล่องอื่น ๆ |

ความโค้งมน ระยะห่าง เงา ฟอนต์ และขนาดปุ่ม ใช้ค่า Base ทั้งหมด

## หน้าจอไปยัง component

| หน้าจอ | ส่วน | Component (Base) | Token / หมายเหตุ |
|--------|------|------------------|-------------------|
| ทุกหน้า | หัวจอ | `.ds-appbar` + `.ds-btn--icon.ds-btn--ghost` (ย้อนกลับ) | สูง 56px |
| ทุกหน้า | แถบปุ่มล่าง | `.ds-bottom-bar` + `.ds-btn--primary` + `.ds-btn` | รองรับ safe area ของ iPhone |
| S1 | สรุปยอด | `.ds-card--hero` | gradient จาก `--ds-primary` ไป `--ds-primary-strong` |
| S1 | การ์ดกล่อง | `.ds-card--interactive.ds-card--accent` + `.ds-badge` | `--ds-card-accent` = `--kg-*` ตามประเภท |
| S1, S3 | งบวันนี้ | `.ds-meter` + `.ds-badge--warning` / `--danger` | `.is-full`, `.is-over` |
| S1 | หน้าว่าง | `.ds-empty` | |
| S1 | การลาก | `.is-lifted`, `.is-dragging`, `.is-drop-target` | `--ds-shadow-3`, `--ds-primary-soft` |
| S2, S4 | ฟอร์ม | `.ds-field` `.ds-label` `.ds-input` `.ds-select` `.ds-hint` `.ds-error` | `.ds-input--money` สำหรับจำนวนเงิน |
| S4 | ประเภทรายการ | `.ds-seg` | `aria-pressed` |
| S3 | รายการเงิน | `.ds-list` + `button.ds-list-item` | ยอดเพิ่มใช้ `--ds-success` ยอดลดใช้ `--ds-danger` พร้อมเครื่องหมาย +/- |
| S5 | ย้ายเงิน | `.ds-overlay` + `.ds-sheet` + `.ds-alert` | `--ds-radius-xl` |
| Dialog | ยืนยัน | `.ds-overlay--center` + `.ds-dialog` + `.ds-btn--danger` | |
| S6 | สถานะข้อมูล | `.ds-alert--success` / `--warning` | |
| ทุกหน้า | ข้อความสถานะ | `.ds-toast` / `--warning` / `--danger` | |

## Component ใน Base และสถานะ

| Component | สถานะที่มี |
|-----------|-----------|
| ปุ่ม `.ds-btn` (secondary, primary, ghost, dashed, danger, icon, sm, block) | ปกติ, วางเมาส์, กดอยู่, โฟกัส, ปิดใช้งาน, กำลังโหลด (`aria-busy`) |
| ช่องกรอก `.ds-input` / `.ds-select` | ปกติ, วางเมาส์, โฟกัส, กรอกแล้ว, ผิดพลาด (`aria-invalid`), ปิดใช้งาน, อ่านอย่างเดียว |
| Segmented `.ds-seg` | ปกติ, เลือกอยู่, โฟกัส, ปิดใช้งาน |
| การ์ด `.ds-card` (default, interactive, accent, hero) | ปกติ, วางเมาส์, กดอยู่, โฟกัส, เลือกอยู่, ยกขึ้น, กำลังลาก, ปลายทางที่วางได้, ปิดใช้งาน |
| Badge `.ds-badge` | neutral, primary, success, warning, danger, solid, สีกำหนดเอง |
| Alert `.ds-alert` | info, success, warning, danger |
| Meter `.ds-meter` | ปกติ, ครบ, เกิน |
| List, Empty, App bar, Bottom bar | — |
| Sheet / Dialog / Toast | เปิด, ปิด (มี animation และปิดได้เมื่อตั้ง reduced motion) |

## Low-fi / Hi-fi

ใส่ class `ds-lowfi` ที่ `<body>` จะเปลี่ยน token เป็นขาวดำ ไม่มีเงา และมุมโค้งน้อย ด้วย component ชุดเดิม ต้นแบบและหน้า Base ใช้วิธีนี้กับปุ่มสลับ Low-fi / Hi-fi

## สำหรับโปรเจกต์ถัดไป

1. สร้าง `design-system/themes/<โปรเจกต์>.css` แล้วเขียนทับเฉพาะ `--ds-primary`, `--ds-primary-strong`, `--ds-primary-soft`, `--ds-focus` (และ radius ถ้าต้องการ)
2. ตรวจ contrast ของสีหลักใหม่ (ข้อความ `--ds-primary-strong` บนขาวต้องได้อย่างน้อย 4.5:1)
3. เปิด `design-system/base/index.html` เพิ่มธีมใหม่ในตัวเลือก แล้วดูว่าทุก component ยังอ่านง่าย

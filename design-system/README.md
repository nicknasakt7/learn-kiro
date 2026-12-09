# Design System

Base ที่ใช้ร่วมกันทุกโปรเจกต์ใน LearnKiro และธีมของแต่ละโปรเจกต์

| ไฟล์ | ใช้ทำอะไร |
|------|-----------|
| `base/tokens.css` | token ทั้งหมด: สี ฟอนต์ ระยะห่าง ความโค้งมน เงา ขนาดปุ่ม การเคลื่อนไหว และโหมด Low-fi |
| `base/components.css` | component ที่อ่านค่าจาก token เท่านั้น: ปุ่ม ช่องกรอก segmented control การ์ด badge alert meter app bar list empty state sheet dialog toast |
| `base/index.html` | หน้าต้นแบบ Base เปิดดูทุก component ทุกสถานะ สลับธีมและลองปรับความโค้งมนได้ |
| `base/fonts/` | ไฟล์ฟอนต์ IBM Plex Sans Thai (woff2) ยังว่างอยู่ ดาวน์โหลดจาก Google Fonts หรือ IBM Plex (SIL Open Font License) มาวางไว้ ถ้ายังไม่มี จะใช้ฟอนต์ภาษาไทยของเครื่องแทน |
| `themes/<โปรเจกต์>.css` | ธีมของโปรเจกต์ เขียนทับเฉพาะ token ที่ต่างจาก Base |

## วิธีใช้ในโปรเจกต์

```html
<link rel="stylesheet" href="design-system/base/tokens.css">
<link rel="stylesheet" href="design-system/base/components.css">
<link rel="stylesheet" href="design-system/themes/kluengngoen.css">
<body class="ds-root">
```

## กติกา

- โปรเจกต์ปรับหน้าตาด้วยการเขียนทับ token ในไฟล์ธีมเท่านั้น ไม่แก้ `components.css`
- component ใหม่ที่หลายโปรเจกต์ใช้ได้ ให้เพิ่มใน Base พร้อมระบุสถานะทั้งหมด แล้วเพิ่มลงในหน้าต้นแบบ
- สีทุกคู่ที่เป็นข้อความต้องผ่าน contrast 4.5:1 (WCAG 2.1 AA) และพื้นที่กดต้องสูงอย่างน้อย 44px
- ใส่ class `ds-lowfi` ที่ `<body>` เพื่อดูหน้าจอใดก็ได้เป็น wireframe

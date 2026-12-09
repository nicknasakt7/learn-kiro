# คำถามขั้น Refined Mockups (Design UI)

ข้อมูลตั้งต้น: `ideation/rough-mockups/wireframes.md`, `ideation/rough-mockups/user-flow.md`, `inception/user-stories/stories.md` และ `inception/requirements-analysis/requirements.md` ขั้นนี้เริ่มจากวาง Base design system ที่ใช้ร่วมกันทุกโปรเจกต์ แล้วให้โปรเจกต์นี้ปรับต่อจาก Base จากนั้นจึงทำหน้าจอ Hi-fi

## Q1. [UX/UI designer] ที่เก็บ Base design system

Base ต้องใช้ร่วมกับโปรเจกต์อื่นได้ ข้อนี้กำหนดว่าวางไว้ที่ไหน และแต่ละโปรเจกต์ปรับต่ออย่างไร

A. โฟลเดอร์กลางที่ราก LearnKiro (`design-system/base/`) มีไฟล์ token (สี ฟอนต์ ระยะห่าง) ไฟล์ component และหน้าต้นแบบให้เปิดดู ส่วนแต่ละโปรเจกต์มีไฟล์ธีมของตัวเองที่เขียนทับเฉพาะ token ที่ต่าง (แนะนำ)
B. เก็บไว้ในโปรเจกต์นี้ก่อน แล้วค่อยคัดลอกออกไปเป็นของกลางทีหลัง
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [UX/UI designer] โทนของ Base

A. Base เป็นโทนกลาง (เทาอมฟ้า) มีสีหลัก 1 สีที่แต่ละโปรเจกต์เปลี่ยนได้ และมีสีสถานะ (สำเร็จ เตือน ผิดพลาด) ที่ผ่านเกณฑ์ contrast ของ WCAG AA (แนะนำ)
B. Base มีชุดสีแบรนด์ของบริษัท (ระบุ)
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [UX/UI designer] ฟอนต์

ฟอนต์ต้องรองรับทั้งภาษาไทยและอังกฤษ และ NFR7 กำหนดว่าแอปไม่ส่งข้อมูลออกนอกเครื่อง

A. IBM Plex Sans Thai โดยเก็บไฟล์ฟอนต์ไว้ใน design system เอง ไม่ต้องโหลดจากอินเทอร์เน็ต (แนะนำ)
B. Noto Sans Thai โดยเก็บไฟล์ฟอนต์ไว้ใน design system เอง
C. ใช้ฟอนต์ของเครื่องอย่างเดียว
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [UX/UI designer] ธีมของโปรเจกต์กล่องเงิน

ส่วนที่โปรเจกต์นี้ปรับจาก Base

A. สีหลักเขียวอมฟ้า (teal) ตามร่าง Hi-fi และสีแยกตามประเภทกล่อง: เงินใช้รายวันสีฟ้า เงินเก็บสีเขียว หนี้สินสีแดง อื่น ๆ สีม่วง (แนะนำ)
B. เปลี่ยนสีหลัก (ระบุ)
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q5. [UX/UI designer] โหมดมืด (dark mode)

A. ยังไม่มีในเวอร์ชันแรก แต่ token ออกแบบให้เพิ่มทีหลังได้โดยไม่ต้องแก้ component (แนะนำ)
B. มีโหมดมืดตั้งแต่เวอร์ชันแรก
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q6. [UX/UI designer] ตำแหน่งการเตือนเกินงบ

เป็นคำถามเปิดจาก requirement และ user story (ข้อสังเกต R-05 ของ user story)

A. แสดงบนกล่องในหน้าแรก และแสดงข้อความแจ้งทันทีหลังบันทึกรายการที่ทำให้เกินงบ (แนะนำ ผู้ใช้รู้ตัวตอนบันทึก)
B. แสดงบนกล่องในหน้าแรกอย่างเดียว
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q7. [UX/UI designer] Component ของ Base

คำถามจากผู้ใช้ระหว่างตอบ: "แล้วพวก การ์ด input ปุ่มแต่ละสถานะ ความโค้งมนของการ์ดหรือปุ่ม หรือช่องกรอก อะไรพวกนี้ ทำเป็น componentมั้ยสำหรับ design system"

A. ทำเป็น component ทั้งหมด: ปุ่ม การ์ด ช่องกรอก และอื่น ๆ แต่ละตัวมีทุกสถานะ (ปกติ วางเมาส์ โฟกัส กด ปิดใช้งาน กำลังโหลด ผิดพลาด) และความโค้งมน ระยะห่าง เงา เป็น token ที่แต่ละโปรเจกต์ปรับได้
X. Other (please specify)

[Answer]: A (ผู้ใช้ถามระหว่างตอบ "ตามคำแนะนำ" ผมรวมไว้ใน Base design system ตามคำถามนั้น)

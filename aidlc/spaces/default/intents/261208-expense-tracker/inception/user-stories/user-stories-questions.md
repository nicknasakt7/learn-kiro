# แผน User Stories และคำถาม

ข้อมูลตั้งต้น: `inception/requirements-analysis/requirements.md` (FR1 ถึง FR5, NFR1 ถึง NFR10) และ User Journey UJ-01 ถึง UJ-03 ใน `ideation/rough-mockups/prototype/user-journey.html`

**รูปแบบ story:** "ในฐานะ [persona] ฉันต้องการ [สิ่งที่ทำ] เพื่อ [ประโยชน์]" ตามหลัก INVEST มีรหัส `US{กลุ่ม}.{ลำดับ}` และเงื่อนไขทดสอบแบบ Given / When / Then รหัส `AC{กลุ่ม}.{ลำดับ}.{ข้อ}` แต่ละ story มี flow ของตัวเอง และลิงก์ไปยังหน้าจอที่เกี่ยวข้อง

## Q1. [เจ้าของผลิตภัณฑ์] Persona ของแอป

persona ใช้เป็นตัวละครในทุก story

A. persona หลัก 1 คน: คนวัยทำงานที่แบ่งเงินเป็นก้อน มีหนี้บัตรเครดิต และอยากคุมรายจ่ายรายวัน ส่วน BA ไม่ใช่ผู้ใช้แอป จึงไม่เป็น persona (แนะนำ ตรงกับลูกค้าจำลอง)
B. persona 2 คน: คนวัยทำงานที่มีหนี้ และนักศึกษาที่คุมงบรายวัน
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [เจ้าของผลิตภัณฑ์] วิธีแบ่งกลุ่ม story

A. ตาม journey: UJ-01 เริ่มใช้ครั้งแรก, UJ-02 บันทึกรายจ่ายประจำวัน, UJ-03 ย้ายเงินและจ่ายหนี้ และเพิ่มกลุ่มจัดการกล่อง/รายการ กับกลุ่มสำรองข้อมูล (แนะนำ ต่อจาก journey ที่ทำไว้)
B. ตามหมวด requirement FR1 ถึง FR5
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [เจ้าของผลิตภัณฑ์] Flow ในแต่ละ story

A. ทุก story มี flow ทีละขั้น (กดอะไร ไปหน้าไหน) พร้อมลิงก์ไปหน้าจอในต้นแบบ และหน้าเว็บ User Stories ที่ PRD ลิงก์ถึงได้ (แนะนำ)
B. เฉพาะ story หลักที่มี flow
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [เจ้าของผลิตภัณฑ์] ลำดับความสำคัญ (MoSCoW)

A. story ทั้งหมดเป็น Must Have ยกเว้นสำรองและนำเข้าข้อมูล ซึ่งเป็น Should Have (แนะนำ แอปใช้ได้ครบแม้ยังไม่มีการสำรอง)
B. ทุก story เป็น Must Have
C. Not yet defined
X. Other (please specify)

[Answer]: A

# Business Rules: Expense Tracker กล่องเงิน

ที่มา: `inception/requirements-analysis/requirements.md`, `inception/user-stories/stories.md` และ `functional-design-questions.md` (Q1 ถึง Q5) entity อยู่ใน `entities.md` YAML ด้านล่างเป็นต้นฉบับ ส่วนตารางสรุปท้ายไฟล์สร้างตามนี้

MAX = 999,999,999 สตางค์ (9,999,999.99 บาท)

```yaml
rules:
  # ---------- BR1 กล่อง ----------
  - id: BR1.1
    statement: ชื่อกล่องยาว 1 ถึง 40 ตัวอักษรหลังตัดช่องว่างหน้าหลัง
    category: validation
    applies_to: Box.name
    trigger: สร้างหรือแก้ไขกล่อง
    logic: IF ชื่อที่ตัดแล้วว่าง THEN ปฏิเสธ
    violation: แจ้ง "กรุณาใส่ชื่อกล่อง" ใต้ช่องชื่อ ค่าที่กรอกไว้ยังอยู่
    source: FR1.1
  - id: BR1.2
    statement: ชื่อกล่องห้ามซ้ำกับกล่องอื่น เทียบแบบไม่สนตัวพิมพ์และช่องว่างหน้าหลัง
    category: constraint
    applies_to: Box.name
    trigger: สร้างหรือแก้ไขกล่อง
    logic: IF มีกล่องอื่นที่ชื่อเทียบแล้วเท่ากัน THEN ปฏิเสธ
    violation: แจ้ง "มีกล่องชื่อนี้แล้ว ลองใช้ชื่ออื่น"
    source: FR1.1
  - id: BR1.3
    statement: ประเภทกล่องเลือกได้ 4 แบบตอนสร้าง และเปลี่ยนไม่ได้หลังสร้าง
    category: constraint
    applies_to: Box.type
    trigger: สร้างหรือแก้ไขกล่อง
    logic: IF แก้ไขกล่อง THEN ประเภทอ่านอย่างเดียว
    violation: หน้าแก้ไขไม่มีช่องเปลี่ยนประเภท
    source: FR1.1, FR1.3
  - id: BR1.4
    statement: ยอดเริ่มต้น 0 ถึง MAX สร้างเป็นรายการ opening ของกล่องพร้อมกับกล่อง
    category: calculation
    applies_to: Box, Entry(opening)
    trigger: สร้างกล่อง
    logic: IF ยอดเริ่มต้นถูกต้อง THEN สร้าง Box และ Entry kind=opening amount=ยอดเริ่มต้น ในคำสั่งเดียว
    violation: แจ้ง "ใส่เป็นตัวเลขตั้งแต่ 0 ขึ้นไป" ไม่สร้างทั้งกล่องและรายการ
    source: FR1.1, Q3
  - id: BR1.5
    statement: งบต่อวันมีได้เฉพาะกล่องเงินใช้รายวัน เป็นค่าว่างหรือ 0.01 ถึง MAX
    category: validation
    applies_to: Box.dailyBudget
    trigger: สร้างหรือแก้ไขกล่องเงินใช้รายวัน
    logic: IF ว่าง THEN ไม่มีงบ ELSE IF ไม่ผ่าน BR2.1 THEN ปฏิเสธ
    violation: แจ้ง "งบต้องมากกว่า 0 หรือเว้นว่าง"
    source: FR1.2
  - id: BR1.6
    statement: ลบกล่องได้หลังยืนยัน รายการของกล่องหายทั้งหมด รายการคู่ในกล่องอื่นยังอยู่และกลายเป็นรายการที่คู่ถูกลบ
    category: policy
    applies_to: Box, Entry
    trigger: กดลบกล่องแล้วยืนยัน
    logic: IF ยืนยัน THEN ลบ Box และ Entry ของ Box แล้วตั้ง counterpartDeleted=true และ pairId=null ให้รายการคู่ในกล่องอื่น ยอดของกล่องอื่นไม่เปลี่ยน
    violation: ยกเลิกแล้วไม่มีอะไรเปลี่ยน
    source: FR1.4
  - id: BR1.7
    statement: แก้ชื่อกล่องได้ และแก้งบต่อวันของกล่องเงินใช้รายวันได้ ยอดและรายการไม่เปลี่ยน
    category: policy
    applies_to: Box.name, Box.dailyBudget
    trigger: บันทึกหน้าแก้ไขกล่อง
    logic: IF ผ่าน BR1.1 BR1.2 BR1.5 THEN บันทึก และยอดเทียบงบของวันนี้คำนวณกับงบใหม่ทันที
    violation: แจ้งตาม BR1.1 BR1.2 BR1.5
    source: FR1.3

  # ---------- BR2 จำนวนเงินและยอด ----------
  - id: BR2.1
    statement: จำนวนเงินต่อรายการเป็นตัวเลขที่มีทศนิยมไม่เกิน 2 ตำแหน่ง มากกว่า 0 และไม่เกิน MAX (ยอดเริ่มต้นเป็น 0 ได้)
    category: validation
    applies_to: Entry.amount
    trigger: บันทึกหรือแก้ไขรายการ
    logic: IF ว่าง THEN "ใส่จำนวนเงิน" ELSE IF รูปแบบผิด THEN "ใส่ตัวเลข ทศนิยมไม่เกิน 2 ตำแหน่ง" ELSE IF ไม่เกิน 0 THEN "ใส่จำนวนเงินมากกว่า 0" ELSE IF เกิน MAX THEN "ไม่เกิน 9,999,999.99 บาท"
    violation: ข้อความใต้ช่องจำนวน ไม่บันทึก
    source: FR3.1
  - id: BR2.2
    statement: เก็บและคำนวณจำนวนเงินเป็นสตางค์ (จำนวนเต็ม) แปลงจากข้อความครั้งเดียวตอนรับค่า
    category: calculation
    applies_to: money
    trigger: ทุกครั้งที่รับหรือแสดงจำนวนเงิน
    logic: IF รับค่า THEN สตางค์ = ส่วนบาท x 100 + ส่วนสตางค์ (ไม่ผ่านเลขทศนิยม) และแสดงเป็นบาททศนิยม 2 ตำแหน่ง คั่นหลักพัน
    violation: ไม่มี (เป็นกฎการคำนวณ)
    source: NFR4, NFR5
  - id: BR2.3
    statement: ยอดกล่อง = ผลรวมของรายการในกล่อง ตามผลของชนิดรายการ (บวกหรือลบ)
    category: calculation
    applies_to: Box
    trigger: ทุกครั้งที่แสดงหรือตรวจยอด
    logic: ยอด = ผลรวม (amount x ผล) ของทุก Entry ที่ boxId ตรงกัน
    violation: ไม่มี
    source: NFR4
  - id: BR2.4
    statement: หลังทุกคำสั่ง ยอดของทุกกล่องต้องอยู่ระหว่าง 0 ถึง MAX
    category: constraint
    applies_to: Box
    trigger: ทุกคำสั่งที่เปลี่ยนรายการ
    logic: IF กล่องที่ไม่ใช่หนี้ติดลบ THEN "ยอดในกล่อง X ไม่พอ (มี Y บาท)" ELSE IF กล่องหนี้ติดลบ THEN "จ่ายเกินยอดหนี้คงเหลือ (Y บาท)" ELSE IF เกิน MAX THEN "ยอดกล่อง X จะเกิน 9,999,999.99 บาท"
    violation: ปฏิเสธทั้งคำสั่ง ไม่มีอะไรเปลี่ยน
    source: FR3.1, FR3.2, FR3.3, FR4.3, Q5
  - id: BR2.5
    statement: ทุกคำสั่งตรวจบนสำเนาของ Wallet แล้วจึงแทนที่ของจริงเมื่อผ่านทุกกฎ (all-or-nothing)
    category: policy
    applies_to: Wallet
    trigger: ทุกคำสั่งที่เปลี่ยนข้อมูล
    logic: IF สำเนาผ่าน BR2.4 และกฎของคำสั่ง THEN แทนที่และบันทึก ELSE ทิ้งสำเนา
    violation: ไม่มีการเปลี่ยนแปลงครึ่งเดียว
    source: FR4.4, NFR4

  # ---------- BR3 ยอดรวมและงบ ----------
  - id: BR3.1
    statement: เงินที่มีทั้งหมด = ผลรวมยอดของกล่องที่ไม่ใช่หนี้
    category: calculation
    applies_to: Wallet
    trigger: แสดงหน้าแรก
    logic: ผลรวม BR2.3 ของกล่อง type ไม่ใช่ debt
    violation: ไม่มี
    source: FR2.1
  - id: BR3.2
    statement: หนี้คงเหลือ = ผลรวมยอดของกล่องหนี้ แสดงแยกและไม่นำไปหักจากเงินที่มี
    category: calculation
    applies_to: Wallet
    trigger: แสดงหน้าแรก
    logic: ผลรวม BR2.3 ของกล่อง type = debt
    violation: ไม่มี
    source: FR2.2
  - id: BR3.3
    statement: ใช้ไปวันนี้ = ผลรวมรายการ spend ของกล่อง ที่วันที่ของ at ตามเวลาเครื่องตรงกับวันนี้ การย้ายออกไม่นับ
    category: calculation
    applies_to: Box(daily)
    trigger: แสดงกล่องเงินใช้รายวันที่มีงบ
    logic: วันของรายการคิดจากเวลาที่บันทึกไว้ ถ้าเวลาเครื่องเปลี่ยนภายหลัง จะไม่คำนวณวันของรายการเก่าใหม่
    violation: ไม่มี
    source: FR2.4, NFR9
  - id: BR3.4
    statement: สถานะงบ ต่ำกว่างบ / ครบงบ (เท่ากันพอดี) / เกินงบ (มากกว่า)
    category: calculation
    applies_to: Box(daily)
    trigger: แสดงกล่องเงินใช้รายวันที่มีงบ
    logic: IF ใช้ไป > งบ THEN เกินงบ แสดง "⚠ เกินงบ X บาท" ELSE IF เท่ากัน THEN "ครบงบแล้ว" ELSE ปกติ
    violation: ไม่มี
    source: FR2.4
  - id: BR3.5
    statement: บันทึกรายการ spend แล้วทำให้กล่องเกินงบวันนี้ แสดงข้อความเตือนทันที
    category: policy
    applies_to: Entry(spend)
    trigger: บันทึก spend สำเร็จ
    logic: IF หลังบันทึก ใช้ไปวันนี้ > งบ THEN แสดงข้อความเตือน "⚠ เกินงบวันนี้ X บาท"
    violation: ไม่มี
    source: FR2.4, Q6 ของ refined-mockups
  - id: BR3.6
    statement: หน้าแรกเรียงกล่องตามเวลาที่สร้าง เก่าไปใหม่
    category: policy
    applies_to: Box
    trigger: แสดงหน้าแรก
    logic: เรียงตาม createdAt แล้วตาม id
    violation: ไม่มี
    source: FR2.3
  - id: BR3.7
    statement: เมื่อไม่มีกล่อง แสดงหน้าว่างพร้อมปุ่มสร้างกล่องแรก และซ่อนปุ่มบันทึกรายการกับปุ่มย้ายเงิน
    category: policy
    applies_to: Wallet
    trigger: แสดงหน้าแรกเมื่อมี 0 กล่อง
    logic: IF จำนวนกล่อง = 0 THEN หน้าว่าง
    violation: ไม่มี
    source: FR2.5

  # ---------- BR4 บันทึกรายการ ----------
  - id: BR4.1
    statement: ชนิดรายการที่บันทึกเองได้ กล่องที่ไม่ใช่หนี้ ได้แก่ add และ spend ส่วนกล่องหนี้ ได้แก่ debtPayment และ debtIncrease
    category: constraint
    applies_to: Entry.kind
    trigger: เปิดหน้าบันทึกรายการ
    logic: ตัวเลือกประเภทเปลี่ยนตามประเภทกล่องที่เลือก
    violation: ไม่แสดงชนิดที่ใช้ไม่ได้
    source: FR3.1, FR3.2, FR3.3
  - id: BR4.2
    statement: จ่ายหนี้ต้องเลือกแหล่งเงิน ถ้าเป็นกล่อง จะสร้างรายการคู่ debtPayment กับ transferOut ถ้าเป็นเงินนอกแอป จะสร้าง debtPayment รายการเดียว
    category: policy
    applies_to: Entry(debtPayment)
    trigger: บันทึกจ่ายหนี้
    logic: IF ไม่เลือกแหล่ง THEN "กรุณาเลือกแหล่งเงิน" ELSE IF แหล่งเป็นกล่อง THEN สร้างคู่ และตรวจ BR2.4 ทั้งสองกล่อง
    violation: ไม่บันทึก
    source: FR3.2
  - id: BR4.3
    statement: บันทึกช่วยจำไม่บังคับ ยาวไม่เกิน 60 ตัวอักษร
    category: validation
    applies_to: Entry.note
    trigger: พิมพ์บันทึกช่วยจำ
    logic: IF ยาวครบ 60 ตัว THEN พิมพ์ต่อไม่ได้
    violation: ช่องรับไม่เกิน 60 ตัว
    source: FR3.4
  - id: BR4.4
    statement: เวลาของรายการบันทึกอัตโนมัติและแก้ไม่ได้ รายการในกล่องเรียงล่าสุดก่อน ถ้าเวลาเท่ากัน รายการที่ id มากกว่าอยู่บน
    category: policy
    applies_to: Entry.at
    trigger: บันทึกรายการ
    logic: at = เวลาปัจจุบันของเครื่อง
    violation: ไม่มี
    source: FR3.5
  - id: BR4.5
    statement: หนึ่งการกดบันทึกได้รายการเดียว ปุ่มบันทึกรับการกดครั้งเดียวจนกว่าคำสั่งจะจบ
    category: constraint
    applies_to: Entry
    trigger: กดบันทึกซ้ำเร็ว ๆ
    logic: IF คำสั่งกำลังทำงาน THEN ไม่รับการกดถัดไป
    violation: ไม่เกิดรายการซ้ำ
    source: FR3.8
  - id: BR4.6
    statement: หนี้เพิ่มเพิ่มยอดหนี้โดยไม่กระทบกล่องอื่น และยอดหนี้หลังเพิ่มต้องไม่เกิน MAX
    category: calculation
    applies_to: Entry(debtIncrease)
    trigger: บันทึกหนี้เพิ่ม
    logic: ยอดกล่องหนี้ + amount และตรวจ BR2.4
    violation: แจ้ง "ยอดกล่อง X จะเกิน 9,999,999.99 บาท"
    source: FR3.3

  # ---------- BR5 แก้ไขและลบรายการ ----------
  - id: BR5.1
    statement: แก้ได้เฉพาะจำนวนเงินและบันทึกช่วยจำ รายการ opening แก้จำนวนได้แต่ลบไม่ได้
    category: constraint
    applies_to: Entry
    trigger: เปิดหน้าแก้ไขรายการ
    logic: IF kind = opening THEN ไม่มีปุ่มลบ ช่องจำนวนรับ 0 ได้
    violation: ไม่มีปุ่มลบสำหรับ opening
    source: FR3.6, Q3
  - id: BR5.2
    statement: รายการคู่แก้จำนวนแล้วเปลี่ยนทั้งสองฝั่ง และลบแล้วลบทั้งสองฝั่ง
    category: policy
    applies_to: Entry.pairId
    trigger: แก้หรือลบรายการที่มี pairId
    logic: IF มี pairId THEN เปลี่ยน amount หรือลบทั้งสองรายการในคำสั่งเดียว (BR2.5)
    violation: ถ้าฝั่งใดทำให้ BR2.4 ผิด ไม่เปลี่ยนทั้งคู่
    source: FR3.6, FR3.7, Q1
  - id: BR5.3
    statement: รายการที่คู่อยู่ในกล่องที่ลบแล้ว แก้หรือลบได้ตามปกติ มีผลเฉพาะกล่องนี้ และแสดงคู่ว่า "กล่องที่ลบแล้ว (ชื่อเดิม)"
    category: policy
    applies_to: Entry.counterpartDeleted
    trigger: แก้หรือลบรายการที่ counterpartDeleted = true
    logic: ทำงานเหมือนรายการเดี่ยว
    violation: ตาม BR2.4
    source: FR1.4, Q2
  - id: BR5.4
    statement: การแก้หรือลบที่ทำให้กล่องใดผิด BR2.4 ถูกปฏิเสธ พร้อมบอกว่ากล่องไหนและทำไม
    category: constraint
    applies_to: Entry
    trigger: บันทึกการแก้ไขหรือยืนยันการลบ
    logic: ตรวจ BR2.4 บนสำเนา
    violation: แจ้ง "แก้แล้วยอดกล่อง X จะติดลบ" หรือ "ลบไม่ได้: ยอดกล่อง X จะติดลบ"
    source: FR3.6, FR3.7
  - id: BR5.5
    statement: ลบรายการต้องยืนยันก่อน หน้ายืนยันบอกชนิด จำนวน และบอกว่ารายการคู่จะถูกลบด้วยหรือไม่
    category: policy
    applies_to: Entry
    trigger: กดลบรายการ
    logic: IF ยืนยัน THEN ลบตาม BR5.2 หรือ BR5.3
    violation: ยกเลิกแล้วรายการยังอยู่
    source: FR3.7

  # ---------- BR6 ย้ายเงิน ----------
  - id: BR6.1
    statement: ย้ายเงินได้เมื่อมีตั้งแต่ 2 กล่อง ปุ่มย้ายเงินและการลากแสดงเฉพาะเมื่อเป็นแบบนั้น
    category: constraint
    applies_to: Wallet
    trigger: แสดงหน้าแรกหรือหน้ากล่อง
    logic: IF จำนวนกล่อง น้อยกว่า 2 THEN ซ่อนปุ่มและปิดการลาก
    violation: ไม่มี
    source: FR2.6
  - id: BR6.2
    statement: ต้นทางต้องไม่ใช่กล่องหนี้ และต้นทางกับปลายทางต้องไม่ใช่กล่องเดียวกัน
    category: validation
    applies_to: transfer
    trigger: เปิดหรือส่งหน้าย้ายเงิน
    logic: IF ต้นทางเป็นหนี้ THEN แจ้ง "ย้ายเงินออกจากกล่องหนี้สินไม่ได้" และปิดปุ่มย้าย
    violation: ไม่ย้าย
    source: FR4.3
  - id: BR6.3
    statement: จำนวนตาม BR2.1 ไม่เกินยอดต้นทาง และถ้าปลายทางเป็นหนี้ ต้องไม่เกินหนี้คงเหลือ
    category: validation
    applies_to: transfer
    trigger: ส่งหน้าย้ายเงิน
    logic: ตรวจ BR2.4 บนสำเนาหลังสร้างคู่
    violation: แจ้ง "ยอดในกล่อง X ไม่พอ (มี Y บาท)" หรือ "จ่ายเกินยอดหนี้คงเหลือ (Y บาท)"
    source: FR4.3
  - id: BR6.4
    statement: การย้ายหนึ่งครั้งสร้างรายการคู่ transferOut ที่ต้นทาง และ transferIn (หรือ debtPayment ถ้าปลายทางเป็นหนี้) ที่ปลายทาง
    category: policy
    applies_to: Entry
    trigger: ย้ายเงินสำเร็จ
    logic: สร้างสองรายการที่ pairId ชี้กันและ amount เท่ากัน ในคำสั่งเดียว (BR2.5)
    violation: สำเร็จทั้งคู่หรือไม่บันทึกเลย
    source: FR4.4
  - id: BR6.5
    statement: การลากเริ่มเมื่อกดค้างบนการ์ดกล่อง 500 ms โดยนิ้วขยับไม่เกิน 8px ถ้าขยับก่อนหน้านั้นถือว่าเลื่อนหน้าจอ ปล่อยบนกล่องอื่นเปิดหน้าย้ายเงินที่เลือกต้นทางและปลายทางไว้แล้ว ปล่อยบนที่ว่างหรือกล่องเดิมไม่มีอะไรเกิดขึ้น
    category: policy
    applies_to: BoxCard
    trigger: กดบนการ์ดกล่อง
    logic: IF กดค้างครบ 500 ms และขยับไม่เกิน 8px THEN เริ่มลาก ELSE IF ปล่อยก่อนครบเวลาโดยไม่ขยับ THEN เปิดหน้ากล่อง
    violation: ไม่มี
    source: FR4.1
  - id: BR6.6
    statement: ปุ่มย้ายเงินเปิดหน้าย้ายเงินให้เลือกกล่องเอง จากหน้ากล่อง ต้นทางเป็นกล่องนั้นไว้แล้ว
    category: policy
    applies_to: transfer
    trigger: กดปุ่มย้ายเงิน
    logic: IF เปิดจากหน้ากล่อง THEN ต้นทาง = กล่องนั้น
    violation: ไม่มี
    source: FR4.2
  - id: BR6.7
    statement: การย้ายระหว่างกล่องที่ไม่ใช่หนี้ไม่เปลี่ยนเงินที่มีทั้งหมด
    category: calculation
    applies_to: Wallet
    trigger: ย้ายเงินสำเร็จ
    logic: ผลรวม BR3.1 ก่อนและหลังเท่ากัน (เป็นผลจาก BR6.4)
    violation: ไม่มี (ใช้เป็นเงื่อนไขทดสอบ)
    source: FR4.5

  # ---------- BR7 การเก็บและสำรองข้อมูล ----------
  - id: BR7.1
    statement: บันทึก Wallet ทั้งก้อนลงเบราว์เซอร์ของเครื่องทุกครั้งที่คำสั่งสำเร็จ และโหลดตอนเปิดแอป
    category: policy
    applies_to: Wallet
    trigger: คำสั่งสำเร็จ / เปิดแอป
    logic: IF บันทึกสำเร็จ THEN แสดงข้อความสำเร็จ
    violation: ดู BR7.2
    source: FR5.1, NFR7
  - id: BR7.2
    statement: ถ้าเบราว์เซอร์ไม่ยอมให้อ่านหรือเขียนข้อมูล แสดงแถบเตือน "ข้อมูลจะไม่ถูกบันทึกในเครื่องนี้" และไม่แสดงว่าบันทึกสำเร็จ
    category: policy
    applies_to: Wallet
    trigger: เปิดแอปหรือบันทึกแล้วเขียนไม่ได้
    logic: IF เขียนไม่ได้ THEN แถบเตือนบน S1 และ S6 ข้อมูลยังใช้ได้ในหน้าที่เปิดอยู่
    violation: ไม่มี
    source: FR5.4
  - id: BR7.3
    statement: สำรองข้อมูลดาวน์โหลดไฟล์ BackupFile ชื่อ kluengngoen-YYYY-MM-DD.json ตามวันที่เครื่อง แล้วบันทึก lastBackupAt
    category: policy
    applies_to: BackupFile
    trigger: กดสำรองข้อมูลที่ S6
    logic: สร้างไฟล์จาก Wallet ปัจจุบัน
    violation: ไม่มี
    source: FR5.2
  - id: BR7.4
    statement: นำเข้าไฟล์ ตรวจว่าเป็น BackupFile ของแอป รูปแบบข้อมูลถูกต้อง และทุกกล่องผ่าน BR2.4 แล้วขอยืนยันพร้อมบอกจำนวนกล่องและรายการ ก่อนแทนที่ Wallet ทั้งหมด
    category: validation
    applies_to: BackupFile
    trigger: เลือกไฟล์ที่ S6
    logic: IF ไฟล์ผิด THEN "ไฟล์นี้ไม่ใช่ไฟล์สำรองของกล่องเงิน" ELSE IF ยอดผิด THEN "นำเข้าไม่ได้: (เหตุผล)" ELSE ยืนยันแล้วแทนที่
    violation: ข้อมูลเดิมไม่เปลี่ยน
    source: FR5.3
  - id: BR7.5
    statement: แถบเตือนสำรองข้อมูลแสดงบน S1 เมื่อมีอย่างน้อย 1 กล่อง และยังไม่เคยสำรองหรือสำรองล่าสุดนานกว่า 30 วัน กดแล้วไป S6 ปิดแถบแล้วซ่อนจนถึงวันถัดไป
    category: policy
    applies_to: Wallet.lastBackupAt
    trigger: แสดงหน้าแรก
    logic: IF กล่อง >= 1 AND (lastBackupAt ว่าง OR ห่างจากวันนี้เกิน 30 วัน) AND วันนี้เลย backupReminderHiddenUntil THEN แสดงแถบ
    violation: ไม่มี
    source: Q4
  - id: BR7.6
    statement: เปิดแอปหลายแท็บ ใช้ข้อมูลที่บันทึกล่าสุด แท็บอื่นโหลดข้อมูลใหม่เมื่อเห็นว่าข้อมูลในเครื่องเปลี่ยน
    category: policy
    applies_to: Wallet
    trigger: ข้อมูลในเครื่องเปลี่ยนจากแท็บอื่น
    logic: IF ข้อมูลเปลี่ยน AND ไม่มีฟอร์มที่กรอกค้าง THEN วาดหน้าจอใหม่ ELSE แจ้ง "ข้อมูลเปลี่ยนจากหน้าต่างอื่น" ก่อนบันทึก
    violation: ไม่มี
    source: requirements Assumptions
```

## สรุปกฎ

| กลุ่ม | กฎ | ที่มา |
|-------|-----|-------|
| BR1 กล่อง | ชื่อ 1 ถึง 40 ตัวไม่ซ้ำ, ประเภทล็อกหลังสร้าง, ยอดเริ่มต้นเป็นรายการ opening, งบเฉพาะกล่องรายวัน, ลบกล่องแล้วคู่ในกล่องอื่นยังอยู่, แก้ชื่อและงบได้ | FR1.1 ถึง FR1.4, Q3 |
| BR2 เงินและยอด | รูปแบบจำนวน, เก็บเป็นสตางค์, ยอดคำนวณจากรายการ, ทุกกล่องอยู่ระหว่าง 0 ถึง MAX, ทำแบบ all-or-nothing | FR3, FR4.4, NFR4, Q5 |
| BR3 ยอดรวมและงบ | เงินที่มี, หนี้คงเหลือ, ใช้ไปวันนี้, สถานะงบ, เตือนหลังบันทึก, ลำดับกล่อง, หน้าว่าง | FR2.1 ถึง FR2.5 |
| BR4 บันทึกรายการ | ชนิดตามประเภทกล่อง, จ่ายหนี้เลือกแหล่ง, บันทึกช่วยจำ, เวลาอัตโนมัติ, กันกดซ้ำ, หนี้เพิ่ม | FR3.1 ถึง FR3.5, FR3.8 |
| BR5 แก้และลบ | แก้จำนวนกับบันทึกช่วยจำ, opening ลบไม่ได้, คู่เปลี่ยนทั้งสองฝั่ง, คู่ที่ถูกลบมีผลฝั่งเดียว, ห้ามทำให้ยอดผิด, ยืนยันก่อนลบ | FR3.6, FR3.7, Q1, Q2 |
| BR6 ย้ายเงิน | ต้องมี 2 กล่อง, ต้นทางไม่ใช่หนี้, จำนวนไม่เกินยอดและหนี้, รายการคู่, กดค้าง 500 ms, ปุ่มแทนการลาก, เงินที่มีคงที่ | FR2.6, FR4.1 ถึง FR4.5 |
| BR7 ข้อมูล | บันทึกในเครื่อง, เตือนเมื่อเก็บไม่ได้, สำรอง, นำเข้า, เตือนสำรองทุก 30 วัน, หลายแท็บ | FR5.1 ถึง FR5.4, Q4 |

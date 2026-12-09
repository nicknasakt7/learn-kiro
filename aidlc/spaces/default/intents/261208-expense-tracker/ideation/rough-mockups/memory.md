<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-08T08:11:42Z — คำขอต้นแบบที่กดได้ทำเป็นไฟล์ HTML เดียวที่ prototype/index.html นอกเหนือจาก wireframes.md และ user-flow.md ที่ขั้นนี้กำหนด; ลิงก์จากทั้งสองไฟล์เพื่อให้ PRD ลิงก์ต่อได้
- 2026-12-08T08:11:42Z — ยอดรวมหน้าแรกแยก เงินที่มี กับ หนี้คงเหลือ แทนยอดสุทธิ เพราะยังไม่ได้ถามว่าหนี้หักจากยอดรวมไหม; ใส่เป็นคำถามให้ตรวจกับลูกค้าใน user-flow.md
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
- 2026-12-08T08:50:00Z — ผู้ใช้ส่งตัวอย่าง user journey แบบแบ่งเลน (swimlane) พร้อมรหัส UJ-xx และขอให้แทรกขั้นตอนนี้; เพิ่ม prototype/user-journey.html (UJ-01 ถึง UJ-03) ก่อน user flow ระดับหน้าจอ และปรับ user flow เป็นภาพหน้าจอที่ลากเส้นจากปุ่มที่กดไปจอปลายทางตามที่ผู้ใช้ขอ
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
- 2026-12-08T08:11:42Z — การลากใช้ pointer events แทน HTML5 drag and drop เพราะอย่างหลังใช้กับนิ้วบนมือถือไม่ได้; แลกกับการเลื่อนหน้าจอบนพื้นที่กล่องไม่ได้ และเพิ่มปุ่ม ย้ายเงิน เป็นทางเลือกสำหรับคีย์บอร์ดตาม WCAG ที่เลือกใน Q7
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

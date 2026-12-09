<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-08T09:45:00Z — ทำงานคนเดียวเพราะผู้ช่วยเสริมปิดอยู่ (support_agents ว่าง) จึงไม่มีรอบ mob; เพิ่มหน้าเว็บ prd/stories.html ตาม Q3 และกติกาทีมเรื่อง PRD เป็นศูนย์กลาง ส่วน stories.md เป็นฉบับจริง
- 2026-12-08T09:45:00Z — การสำรองและนำเข้าต้องมีที่วางปุ่ม แต่ขั้นต้นแบบเลือกไม่มีเมนู จึงกำหนดหน้าใหม่ S6 จัดการข้อมูล เปิดจากปุ่ม ข้อมูล ที่หัว S1 ให้ขั้น Design UI ออกแบบต่อ
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

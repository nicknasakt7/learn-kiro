<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-08T10:30:00Z — ไม่มี unit DAG จึงออกแบบเป็นหน่วยเดียวครอบคลุมทุก story; traceability ใช้ FR ทั้งหมดเป็น upstream เพราะไม่มี story map
- 2026-12-08T10:30:00Z — ยอดกล่องไม่เก็บเป็นตัวเลข แต่คำนวณจากรายการ (รวมรายการ opening ตาม Q3) เพื่อไม่ให้ยอดกับรายการไม่ตรงกัน; ต้นแบบยังเก็บ init เป็นค่าของกล่อง ระบุความต่างไว้ใน entities.md

## Tradeoffs
- 2026-12-08T10:30:00Z — คำนวณยอดจากรายการทุกครั้ง แลกกับต้นทุนการคำนวณ; ที่ 5,000 รายการ (NFR6) ยังเร็วพอ ถ้าช้าค่อยเพิ่ม cache ภายหลัง
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

<!-- Affirmed during practices-discovery. Example: -->
<!-- We use GitHub Flow with feature branches. Branches live 3-5 days max. -->
<!-- Hotfixes branch from main and merge back via expedited review. -->

## Walking Skeleton

<!-- Affirmed during practices-discovery. Example: -->
<!-- We don't run a walking skeleton — our deployment pipeline is mature -->
<!-- and the slice cost outweighs the value at our maturity stage. -->

## Testing Posture

<!-- Affirmed during practices-discovery. Example: -->
<!-- We use BDD. Specifications drive scenarios; scenarios drive code. -->
<!-- Each Unit ships with feature files in /features/. -->

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Affirmed during practices-discovery. -->

## Code Style

<!-- Team-specific conventions beyond the linter. Example: -->
<!-- - Prefer named exports over default exports -->
<!-- - All async functions return Result<T, E>, never throw -->

## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
- ALWAYS ทำ PRD เป็นหน้าเว็บต้นแบบ (HTML) ที่เป็นศูนย์กลาง ลิงก์ไปยังต้นแบบที่กดได้ User Flow User Journey และเอกสารทุกชิ้น ให้ทุกตำแหน่งหาคำตอบได้จากที่เดียว (learned 2026-12-08) <!-- cid:261208-expense-tracker:requirements-analysis:73309ac38dd92c13e0c5fd6ed85ef2041fc026eff2f07cae134420a5fb406f06 -->
- ALWAYS เริ่มขั้น Design UI จาก Base design system กลางที่ design-system/ (ใช้ร่วมทุกโปรเจกต์) ให้การ์ด ช่องกรอก ปุ่ม เป็น component ที่มีครบทุกสถานะ และให้ความโค้งมน ระยะห่าง เงา สี เป็น token ที่แต่ละโปรเจกต์เขียนทับในไฟล์ธีมของตัวเอง พร้อมหน้าต้นแบบ Base ที่ PRD ลิงก์ถึง (learned 2026-12-08) <!-- cid:261208-expense-tracker:refined-mockups:541ffbaf930a3344d5e038e58c8ad99780a9fc4ec58e45213361db8a45e23384 -->
- ALWAYS สร้าง UI ด้วย React + shadcn/ui โดยผูกตัวแปรธีมของ shadcn กับ token ของ Base design system และจัดโฟลเดอร์แบบแยกตาม feature (Bulletproof React) (learned 2026-12-08) <!-- cid:261208-expense-tracker:code-generation:c207e57665bbd58262e09e384ec53e77c11b9c4e7166b86289032855a66f07a4 -->

# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance.
> Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

<!-- Project-specific specialisation. Example: -->
<!-- This monorepo requires package-scoped branch names and a package owner -->
<!-- review in addition to the team's normal merge policy. -->
<!-- A project that merges into another branch than team.md names says so on its own line, read before team.md's: -->
<!-- - **Integration branch**: develop -->

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Project-specific specialisation. -->

- ALWAYS เขียน E2E ด้วย Playwright บนเบราว์เซอร์ขนาดมือถือ (Chromium และ WebKit) ครอบคลุม User Journey หลักทุกเส้นทาง (learned 2026-12-08) <!-- cid:261208-expense-tracker:code-generation:428ef54e0dc8250e74b60fe5e97524cc9062ad16975e21c26b5a308688332411 -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

<!-- Project-specific specialisation. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - NEVER [behavior] (affirmed [date]) -->
<!-- Example: - NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: - ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
- ALWAYS ทำ User flow เป็นภาพหน้าจอจริงที่ลากเส้นจากปุ่มหรือลิงก์ที่กดไปยังหน้าจอที่เปิดขึ้น ไม่ใช่แผนภาพกล่อง (learned 2026-12-08) <!-- cid:261208-expense-tracker:rough-mockups:84770a764d30d0653e3fc651d279000bb8be6fd49e9c2d3e7ed8e8a95f524211 -->
- ALWAYS ทำ User Journey แบบแบ่งเลน (ผู้ใช้ แอป ข้อมูลหรือระบบภายนอก) พร้อมรหัส UJ-xx ก่อน User flow ระดับหน้าจอ (learned 2026-12-08) <!-- cid:261208-expense-tracker:rough-mockups:4903bbf41d2fcecf50cc8d70761563a0fed8d7009a8acdb18be08567b28acf7d -->
- ALWAYS ใส่ปุ่มสลับ Low-fi / Hi-fi ทั้งในหน้า User flow และในต้นแบบที่กดได้ (learned 2026-12-08) <!-- cid:261208-expense-tracker:rough-mockups:876fb8c4b6c21dee99e7967d5b00dc0f04fd424de80fff38b68174c02eab95db -->

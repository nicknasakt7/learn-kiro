# Code Generation Plan: Expense Tracker กล่องเงิน

## Summary

- **Builds**: แอป React + TypeScript (Vite) แบบ mobile-first ที่ `expense-tracker/` ใช้ component จาก shadcn/ui (Tailwind CSS) และจัดโฟลเดอร์แบบแยกตาม feature มีหน้าจอ S1 ถึง S6, แผ่นย้ายเงิน, กล่องยืนยัน และ toast ตาม `construction/functional-design/frontend-components.md` ใช้กฎ BR1.1 ถึง BR7.6 และ workflow WF1 ถึง WF9 จาก `rules.md` และ `functional-spec.md` เก็บเงินเป็นสตางค์ และคำนวณยอดจากรายการทุกครั้ง ข้อมูลอยู่ใน localStorage และสำรองหรือนำเข้าเป็นไฟล์ JSON ได้ สี ความโค้งมน ระยะห่าง และฟอนต์ของ shadcn ผูกกับ token ของ Base design system และธีม kluengngoen
- **Touches**: สร้างโฟลเดอร์ใหม่ `expense-tracker/` ทั้งโฟลเดอร์ อ่าน `design-system/base/tokens.css` และ `design-system/themes/kluengngoen.css` แบบอ่านอย่างเดียว ไม่แก้ไฟล์ใน `design-system/` และไม่แตะ `.gitignore`, `AGENTS.md`, `sudoku.html`
- **Tests**: Vitest + Testing Library (jsdom) ตามลำดับ test-after คือเขียนแต่ละชั้นให้เสร็จ แล้วเขียนและรัน test ของชั้นนั้น ไฟล์ test วางคู่กับไฟล์โค้ด (`*.test.ts(x)`) ใช้ Test Strategy standard (5 ถึง 8 test ต่อ component, unit test และ integration test ที่รอยต่อสำคัญ) รันด้วย `npm --prefix expense-tracker test` และ E2E ด้วย Playwright บนเบราว์เซอร์ขนาดมือถือ รันด้วย `npm --prefix expense-tracker run test:e2e`

## Tech stack

| เรื่อง | ที่เลือก |
|--------|----------|
| ภาษา | TypeScript (strict), path alias `@/` ชี้ไปที่ `src/` |
| UI | React 18 |
| Component | shadcn/ui (Radix UI) ติดตั้งด้วย `npx shadcn@latest` โค้ด component อยู่ใน `src/components/ui/` |
| Style | Tailwind CSS v4 (`@tailwindcss/vite`) ตัวแปรธีมของ shadcn อ้างถึง token ของ Base design system |
| Toast | Sonner (component `sonner` ของ shadcn) |
| Build | Vite |
| Test | Vitest, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom, jsdom |
| E2E | Playwright (@playwright/test) บน Chromium และ WebKit ขนาดจอมือถือ (Pixel 7, iPhone 14) |
| Lint และ format | ESLint (typescript-eslint, react-hooks) และ Prettier (prettier-plugin-tailwindcss) |
| Routing | hash ภายในแอป (`#home`, `#new`, `#detail-N`, `#record`, `#record-N`, `#move`, `#data`) ไม่ใช้ไลบรารีเพิ่ม |

## การผูก shadcn กับ Base design system

กฎของทีมให้ Design UI เริ่มจาก Base design system ดังนั้น shadcn ใช้เป็นโครง component และการเข้าถึง (keyboard, focus, ARIA จาก Radix) ส่วนหน้าตามาจาก token เดิม

- `src/styles/globals.css` import `design-system/base/tokens.css` และ `design-system/themes/kluengngoen.css` แล้วตั้งตัวแปรของ shadcn (`--background`, `--foreground`, `--card`, `--primary`, `--primary-foreground`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`) ให้อ้างถึง token ของ Base และธีม ไม่ใส่ค่าสีตรง ๆ
- สีของชนิดกล่อง (รายวัน #2563c9, เงินเก็บ #0f7f55, หนี้ #c42b31, อื่น ๆ #7048c4) ใช้ token ของธีม kluengngoen ผ่าน `@theme` ของ Tailwind เป็นคลาส เช่น `bg-box-daily`
- ไม่ใช้ `design-system/base/components.css` ในแอป เพราะ shadcn แทนที่ component ชุดนั้น แต่สถานะของ component (ปกติ, hover, focus, disabled, error) ต้องตรงกับที่ gallery ของ Base แสดงไว้
- โหมดมืดยังไม่ทำ ตามที่ตกลงไว้

| ส่วนของแอป | component ของ shadcn |
|-----------|----------------------|
| ปุ่มทั้งหมด | Button |
| SummaryCard, BoxCard, HeroBalance | Card |
| MoneyInput, NoteInput, ชื่อกล่อง | Input, Label |
| ชนิดรายการ (เพิ่ม ใช้ ย้าย) | ToggleGroup |
| เลือกกล่องต้นทาง, ชนิดกล่อง | Select |
| BudgetMeter | Progress พร้อมข้อความสถานะ |
| MoveSheet | Drawer (แผ่นเลื่อนขึ้นจากล่าง) |
| ConfirmDialog | AlertDialog |
| Toast | Sonner |
| StorageBanner, BackupReminder | Alert |
| AppBar ส่วนแบ่ง | Separator |

## โครงสร้างโฟลเดอร์

แยกตาม feature (แนวทางของ Bulletproof React) แต่ละ feature มี component, hook และ test ของตัวเอง โค้ดที่ใช้ร่วมกันอยู่นอก feature และกฎธุรกิจอยู่ใน `domain/` ที่ไม่รู้จัก React

```
expense-tracker/
  package.json, tsconfig.json, tsconfig.app.json, tsconfig.node.json
  vite.config.ts, vitest.config.ts, playwright.config.ts, components.json
  eslint.config.js, .prettierrc, .gitignore, index.html, README.md
  src/
    main.tsx
    app/                 App.tsx, providers.tsx (WalletProvider, Toaster), router.ts (hash route)
    components/
      ui/                ไฟล์จาก shadcn: button, card, input, label, toggle-group, select,
                         progress, drawer, alert-dialog, alert, sonner, separator
      layout/            AppShell (กว้างสูงสุด 480px กลางจอ), AppBar, BottomBar
      shared/            MoneyInput, EmptyState
    features/
      boxes/             components/ (SummaryCard, BoxCard, BudgetMeter, BoxList, BoxForm)
                         screens/ (HomeScreen, BoxFormScreen, BoxDetailScreen)
      entries/           components/ (EntryRow, EntryList, KindToggle, SourceSelect)
                         screens/ (EntryFormScreen, EntryEditScreen)
      transfer/          components/ (MoveSheet), hooks/ (useLongPressDrag)
      backup/            components/ (BackupReminder, StorageBanner), screens/ (DataScreen)
    domain/              types.ts, money.ts, commands.ts, queries.ts, errors.ts, backup.ts
    services/storage/    storage-port.ts, local-storage-adapter.ts, memory-adapter.ts
    hooks/               use-wallet.ts, use-hash-route.ts
    lib/                 utils.ts (cn ของ shadcn), format.ts (แสดงเงิน THB)
    styles/              globals.css
    test/                setup.ts, render.tsx (render พร้อม provider), fixtures.ts
  e2e/                   home-and-boxes.spec.ts, record-entry.spec.ts, move-money.spec.ts, backup-import.spec.ts
```

ไฟล์ test วางคู่กับไฟล์ที่ทดสอบ เช่น `src/domain/money.test.ts`, `src/features/boxes/components/BoxCard.test.tsx` ชื่อไฟล์ component ใช้ PascalCase ไฟล์อื่นใช้ kebab-case และไฟล์ของ shadcn ใช้ชื่อตามที่เครื่องมือสร้าง

## ขั้นตอน

ลำดับมาจาก Testing Contract (test-after) ชั้น API / endpoint ไม่มีในแอปนี้ เพราะไม่มี server (ดู `frontend-components.md` ส่วนการเชื่อมต่อ)

- [ ] **ขั้น 1: โครงโปรเจกต์และค่าตั้ง production** สร้าง `expense-tracker/` ด้วย Vite (React + TS) ตั้ง TypeScript strict และ alias `@/` ติดตั้ง Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`) รัน `npx shadcn@latest init` ใน `expense-tracker/` แล้ว `npx shadcn@latest add button card input label toggle-group select progress drawer alert-dialog alert sonner separator` ให้ `vite.config.ts` อนุญาตให้อ่านไฟล์ใน `../design-system/` (`server.fs.allow`) เขียน `src/styles/globals.css` ตามหัวข้อการผูก shadcn กับ Base design system ใส่ ESLint และ Prettier ตั้ง `<html lang="th">` และ viewport สำหรับมือถือ สร้างโฟลเดอร์ตามโครงสร้างด้านบน
- [ ] **ขั้น 2: ตั้ง test runner** เพิ่ม Vitest, jsdom และ Testing Library สร้าง `vitest.config.ts` (`include: ['src/**/*.test.{ts,tsx}']`) และ `src/test/setup.ts` ตั้ง script `test` เป็น `vitest run` และ `test:domain`, `test:storage`, `test:ui` สำหรับรันทีละชั้น ใส่ test ตัวอย่าง 1 ตัวเพื่อยืนยันว่า runner ทำงาน
- [ ] **ขั้น 3: Data model (implement)** `src/domain/types.ts` (Box, Entry, Wallet ตาม `entities.md`) และ `src/domain/money.ts` แปลงข้อความเป็นสตางค์ เพดาน 9,999,999.99 บาท (BR2.1, BR2.2) กับ `src/lib/format.ts` แสดงเป็น THB 2 ตำแหน่ง
- [ ] **ขั้น 4: Data model (test)** เขียนและรัน test ของ money และ format: แปลงค่าปกติ, ทศนิยมเกิน 2 ตำแหน่ง, ค่าว่าง, ค่าติดลบ, เกินเพดาน, แสดงผลเป็นบาท
- [ ] **ขั้น 5: Storage (implement)** `src/services/storage/storage-port.ts` (load, save), `local-storage-adapter.ts` ที่จับ error ตอนอ่านหรือเขียนไม่ได้แล้วรายงาน `storageOk = false` (BR7.2), `memory-adapter.ts` สำหรับ test และ `src/domain/backup.ts` สำหรับส่งออกและตรวจไฟล์นำเข้า JSON (BR7.3, BR7.4) ตรวจ version, ชนิดของ field, จำนวนเงินอยู่ในช่วง และคู่รายการต้องอ้างถึงกล่องที่มีอยู่ (ปิดข้อ R-01 ของ functional design บางส่วน)
- [ ] **ขั้น 6: Storage (test)** เขียนและรัน test: บันทึกแล้วโหลดได้ค่าเดิม, localStorage โยน error, ข้อมูลเสีย, ไฟล์นำเข้าผิดรูปแบบ, ไฟล์ถูกต้องแทนที่ข้อมูลเดิม
- [ ] **ขั้น 7: Business logic (implement)** `src/domain/commands.ts` ทำ WF1 ถึง WF9: สร้าง แก้ชื่อ ลบกล่อง, บันทึกเพิ่ม ใช้ ย้าย, จ่ายหนี้จากกล่องหรือเงินนอกแอป, เพิ่มหนี้, แก้และลบรายการคู่ทั้งสองฝั่ง, รายการเปิดบัญชี `opening` แก้ได้แต่ลบไม่ได้, รายการที่คู่หายแก้ได้ฝั่งเดียว `src/domain/queries.ts` คำนวณยอดกล่อง เงินที่มี หนี้คงเหลือ ใช้ไปวันนี้และสถานะเกินงบ (BR3.1 ถึง BR3.7) `src/domain/errors.ts` เก็บข้อความ error ตาม error catalog ใน `functional-spec.md` ทุกคำสั่งคืนผลแบบสำเร็จหรือ error ไม่โยน exception
- [ ] **ขั้น 8: Business logic (test)** เขียนและรัน test 5 ถึง 8 ตัวต่อกลุ่มคำสั่ง (กล่อง, รายการ, ย้ายเงิน, หนี้, แก้และลบรายการคู่, queries) รวมกรณีปกติและกรณีผิดอย่างน้อย 2 กรณีต่อกลุ่ม เช่น ย้ายเกินยอด, ย้ายเข้ากล่องเดิม, ยอดเกินเพดาน, ลบรายการ opening
- [ ] **ขั้น 9: Frontend (implement)** `src/app/App.tsx` ถือ screen และ overlay, `WalletProvider` ถือ wallet ตามตารางสถานะ, `use-hash-route` สำหรับลิงก์ตรง, หน้าจอ S1 ถึง S6 ใน `features/*/screens/` ประกอบจาก component ของ shadcn ตามตาราง mapping, MoveSheet (Drawer) ที่เปิดได้จากปุ่มและจากการกดค้าง 0.5 วินาทีแล้วลากกล่องไปวางบนอีกกล่อง (`useLongPressDrag`, BR6.1 ถึง BR6.5), AlertDialog สำหรับยืนยัน, Sonner แจ้งหลังบันทึกและแจ้งเกินงบ, BackupReminder หลัง 30 วัน (BR7.5), StorageBanner ใส่ label, focus และ `aria-live` ตาม `accessibility-checklist.md` (WCAG 2.1 AA) ความกว้างสูงสุด 480px อยู่กลางจอ ข้อความภาษาไทยตามต้นแบบ Hi-fi
- [ ] **ขั้น 10: Frontend (test)** เขียนและรัน test ด้วย Testing Library: สร้างกล่องแล้วเห็นบนหน้าแรก, บันทึกใช้เงินแล้วยอดลดและมี toast, ฟอร์มผิดแล้วแสดง error ใต้ช่องและโฟกัสช่องแรก, ย้ายเงินผ่าน MoveSheet, ลบกล่องต้องยืนยัน, ลิงก์ `#detail-N` เปิดหน้ากล่อง, storage ใช้ไม่ได้แล้วเห็น banner ไม่ทดสอบไฟล์ใน `components/ui/` ที่ shadcn สร้าง
- [ ] **ขั้น 11: E2E ด้วย Playwright** เพิ่ม `@playwright/test` และ `playwright.config.ts` ที่ build แอปแล้วเปิดด้วย `vite preview` (`webServer`) ทดสอบบน Chromium (Pixel 7) และ WebKit (iPhone 14) เขียน spec ใน `e2e/` ตาม User Journey:
  - `home-and-boxes.spec.ts` (UJ-01): เปิดครั้งแรกเห็นหน้าว่าง, สร้างกล่องแล้วยอดรวมบนหน้าแรกถูก, แก้ชื่อและลบกล่องต้องยืนยัน
  - `record-entry.spec.ts` (UJ-02): บันทึกเพิ่มและใช้เงิน, ใช้เกินงบรายวันแล้วเห็นคำเตือนและ toast, จ่ายหนี้จากกล่องหรือเงินนอกแอป, กรอกผิดแล้วเห็นข้อความใต้ช่อง
  - `move-money.spec.ts` (UJ-03): ย้ายเงินด้วยปุ่ม และกดค้าง 0.5 วินาทีแล้วลากกล่องไปวางบนอีกกล่อง กรอกจำนวน แล้วยอดทั้งสองกล่องเปลี่ยน, ย้ายเกินยอดถูกปฏิเสธ
  - `backup-import.spec.ts`: ดาวน์โหลดไฟล์สำรอง, นำเข้าไฟล์ที่ถูกต้องแล้วข้อมูลกลับมา, นำเข้าไฟล์ผิดรูปแบบถูกปฏิเสธ, รีโหลดหน้าแล้วข้อมูลยังอยู่
  ล้าง localStorage ก่อนทุก test และใช้ role หรือ label ในการหา element (ไม่ใช้ class) แล้วรันให้ผ่าน
- [ ] **ขั้น 12: ค่าตั้ง build** script `dev`, `build`, `preview`, `lint`, `typecheck`, `test`, `test:e2e` ตรวจว่า `npm --prefix expense-tracker run build` ผ่าน และไฟล์ใน `dist/` เปิดได้แบบ static (ใช้ `base: './'`) ใส่ `node_modules/`, `dist/`, `test-results/` และ `playwright-report/` ใน `expense-tracker/.gitignore`
- [ ] **ขั้น 13: เอกสารและ traceability** `expense-tracker/README.md` บอกวิธีติดตั้ง รัน ทดสอบ (รวมการติดตั้งเบราว์เซอร์ของ Playwright) โครงสร้างโฟลเดอร์ และวิธีเพิ่ม component ของ shadcn ให้ผูกกับ token เขียน `code-summary.md` และ traceability ของ stage นี้

### การแก้จาก Build and Test (Loop-back 1)

- [x] **ขั้น 14: แก้หน้าจอเลื่อนแนวนอนที่จอแคบ (NFR1, AC1.2.3)** เพิ่ม `grid-cols-[minmax(0,1fr)]` ให้ `<main>` ใน `src/components/layout/Screen.tsx` และ `<ul>` ใน `src/features/boxes/components/BoxList.tsx` เพื่อไม่ให้คอลัมน์ขยายตามชื่อกล่องยาวที่ใช้ truncate แล้วรัน `npm --prefix expense-tracker test`, `typecheck`, `lint` และ `npm --prefix expense-tracker run test:e2e` ใหม่ทั้งหมด รวม `e2e/nfr.spec.ts` ที่ Build and Test เพิ่มไว้ ต้องผ่านทั้ง Chromium และ WebKit

## การทดสอบ

| เรื่อง | ค่า |
|--------|-----|
| ลำดับ | test-after: ทำแต่ละชั้น แล้วเขียนและรัน test ของชั้นนั้น |
| ปริมาณ | standard: 5 ถึง 8 test ต่อ component หรือกลุ่มคำสั่ง, unit test และ integration test ที่รอยต่อ Domain กับ Storage และ UI กับ Domain |
| ที่วางไฟล์ test | คู่กับไฟล์โค้ด `src/**/*.test.{ts,tsx}`, E2E อยู่ใน `e2e/` |
| Runner | Vitest, environment jsdom, setup `src/test/setup.ts` |
| E2E runner | Playwright, Chromium (Pixel 7) และ WebKit (iPhone 14), เปิดแอปผ่าน `vite preview` |
| คำสั่งรัน unit และ integration | `npm --prefix expense-tracker test` |
| คำสั่งรันทีละชั้น | `npm --prefix expense-tracker run test:domain`, `test:storage`, `test:ui` |
| คำสั่งรัน E2E | `npm --prefix expense-tracker run test:e2e` |
| เกณฑ์ผ่าน | unit, integration และ E2E ผ่านทั้งหมด, `typecheck` และ `lint` ไม่มี error |

## Mapping ไปยัง story และกฎ

| ขั้น | Workflow และกฎ | Story |
|------|----------------|-------|
| 3, 4 | BR2.1, BR2.2 | ทุก story ที่กรอกจำนวนเงิน |
| 5, 6 | BR7.1 ถึง BR7.6, WF7, WF8 | กลุ่ม US5 (ข้อมูลและการสำรอง) |
| 7, 8 | WF1 ถึง WF6, WF9, BR1 ถึง BR6 | กลุ่ม US1 ถึง US4 (กล่อง, บันทึก, ย้ายเงิน, ดูยอด) |
| 9, 10 | ทุก workflow ผ่านหน้าจอ S1 ถึง S6 | US1.1 ถึง US5.3 |
| 11 | UJ-01 ถึง UJ-03, WF1 ถึง WF8 แบบครบทั้งเส้นทาง | story หลักของทุก journey |

รายการ story ต่อ requirement แบบละเอียดอยู่ใน `inception/user-stories/traceability.json` และจะต่อถึงไฟล์โค้ดใน `construction/code-generation/traceability.json` ตอนขั้น 13

## ความเสี่ยงที่ยอมรับไว้

- R-02 (เปิดหลายแท็บแล้วข้อมูลทับกัน) ยังไม่แก้ใน MVP นี้ ตามที่ยอมรับไว้ที่ functional design
- ไฟล์ฟอนต์ IBM Plex Sans Thai ยังไม่มี แอปจะใช้ฟอนต์สำรองของระบบไปก่อนจนกว่าจะเพิ่มไฟล์ใน `design-system/fonts/`
- หน้าตาของ shadcn ต่างจาก Hi-fi prototype ได้ในรายละเอียดเล็กน้อย (เช่น animation ของ Drawer) สี ความโค้งมน และระยะห่างยังมาจาก token เดียวกัน

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "org",
  "ordering": "implement each applicable testable layer, then write and run that layer's tests.",
  "scope": "express",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "project",
      "text": "- ALWAYS เขียน E2E ด้วย Playwright บนเบราว์เซอร์ขนาดมือถือ (Chromium และ WebKit) ครอบคลุม User Journey หลักทุกเส้นทาง (learned 2026-12-08)"
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:ee9695d9ec9bef014262175a7a5c0b1f617a04327faa7ce62eeeeb8635a5f29e",
  "contract_sha256": "sha256:ac1f33a29b71fb89c821c39a50d2d7b151e7de2f1d99fce16e0e415b4cadc589"
}
```

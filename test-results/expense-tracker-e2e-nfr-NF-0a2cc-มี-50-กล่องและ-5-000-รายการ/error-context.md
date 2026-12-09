# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: expense-tracker/e2e/nfr.spec.ts >> NFR บนเบราว์เซอร์จริง >> NFR6 หน้าแรกพร้อมใช้ภายใน 2 วินาที เมื่อมี 50 กล่องและ 5,000 รายการ
- Location: expense-tracker/e2e/nfr.spec.ts:76:3

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/", waiting until "load"

```

# Test source

```ts
  1   | import { expect, test, type Page } from '@playwright/test';
  2   | import { createBox, openApp } from './helpers';
  3   | 
  4   | /**
  5   |  * ตรวจ NFR ที่วัดได้บนเบราว์เซอร์จริง (Build and Test)
  6   |  * NFR1 จอ 360 ถึง 480px ไม่เลื่อนแนวนอน และจอใหญ่เป็นคอลัมน์เดียวกว้างไม่เกิน 480px
  7   |  * NFR2 พื้นที่กดอย่างน้อย 44x44px
  8   |  * NFR6 หน้าแรกพร้อมใช้ภายใน 2 วินาที เมื่อมี 50 กล่องและ 5,000 รายการ
  9   |  * NFR7 ไม่ส่งข้อมูลออกนอกเครื่อง
  10  |  */
  11  | 
  12  | const STORAGE_KEY = 'kluengngoen-wallet-v1';
  13  | const HOME = { level: 1 as const, name: 'กล่องเงินของฉัน' };
  14  | 
  15  | async function hasNoHorizontalScroll(page: Page) {
  16  |   return page.evaluate(() => {
  17  |     const el = document.scrollingElement ?? document.documentElement;
  18  |     return el.scrollWidth <= el.clientWidth;
  19  |   });
  20  | }
  21  | 
  22  | function bigWallet() {
  23  |   const now = new Date().toISOString();
  24  |   const boxes = [];
  25  |   const entries = [];
  26  |   let id = 1;
  27  |   for (let b = 0; b < 50; b += 1) {
  28  |     const boxId = id++;
  29  |     boxes.push({ id: boxId, name: `กล่องทดสอบ ${b + 1}`, type: 'saving', dailyBudget: null, createdAt: now });
  30  |     entries.push({ id: id++, boxId, kind: 'opening', amount: 100000, note: '', at: now, pairId: null, counterpartName: null, counterpartDeleted: false });
  31  |     for (let e = 0; e < 99; e += 1) {
  32  |       entries.push({ id: id++, boxId, kind: 'add', amount: 100, note: `รายการ ${e + 1}`, at: now, pairId: null, counterpartName: null, counterpartDeleted: false });
  33  |     }
  34  |   }
  35  |   return { schemaVersion: 1, nextId: id, lastBackupAt: now, backupReminderHiddenUntil: null, boxes, entries };
  36  | }
  37  | 
  38  | test.describe('NFR บนเบราว์เซอร์จริง', () => {
  39  |   test('NFR1 จอกว้าง 360px และ 480px ไม่เลื่อนแนวนอน', async ({ page }) => {
  40  |     for (const width of [360, 480]) {
  41  |       await page.setViewportSize({ width, height: 800 });
  42  |       await openApp(page);
  43  |       await createBox(page, { name: `กล่องที่มีชื่อยาวมากเพื่อทดสอบการตัดข้อความ ${width}`, opening: '1234567.50' });
  44  |       expect(await hasNoHorizontalScroll(page)).toBe(true);
  45  |       await page.evaluate(() => localStorage.clear());
  46  |     }
  47  |   });
  48  | 
  49  |   test('NFR1 จอใหญ่แสดงคอลัมน์เดียวกว้างไม่เกิน 480px', async ({ page }) => {
  50  |     await page.setViewportSize({ width: 1280, height: 800 });
  51  |     await openApp(page);
  52  |     const heading = page.getByRole('heading', HOME);
  53  |     const column = heading.locator('xpath=ancestor::*[self::main or @data-app-shell][1]');
  54  |     const target = (await column.count()) > 0 ? column.first() : heading;
  55  |     const box = await target.boundingBox();
  56  |     expect(box).not.toBeNull();
  57  |     expect(box!.width).toBeLessThanOrEqual(480);
  58  |     expect(await hasNoHorizontalScroll(page)).toBe(true);
  59  |   });
  60  | 
  61  |   test('NFR2 ปุ่มที่มองเห็นบนหน้าแรกมีพื้นที่กดอย่างน้อย 44x44px', async ({ page }) => {
  62  |     await openApp(page);
  63  |     await createBox(page, { name: 'ใช้จ่ายรายวัน', type: 'เงินใช้รายวัน', opening: '3500' });
  64  |     await createBox(page, { name: 'เงินเก็บ', type: 'เงินเก็บ', opening: '20000' });
  65  |     const small = await page.evaluate(() =>
  66  |       Array.from(document.querySelectorAll('button, a[href], [role="button"]'))
  67  |         .map((el) => {
  68  |           const r = el.getBoundingClientRect();
  69  |           return { name: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim(), w: r.width, h: r.height };
  70  |         })
  71  |         .filter((t) => t.w > 0 && t.h > 0 && (t.w < 44 || t.h < 44)),
  72  |     );
  73  |     expect(small).toEqual([]);
  74  |   });
  75  | 
  76  |   test('NFR6 หน้าแรกพร้อมใช้ภายใน 2 วินาที เมื่อมี 50 กล่องและ 5,000 รายการ', async ({ page }) => {
  77  |     const wallet = bigWallet();
  78  |     await page.addInitScript(
  79  |       ([key, data]) => {
  80  |         if (!sessionStorage.getItem('seeded')) {
  81  |           localStorage.setItem(key, data);
  82  |           sessionStorage.setItem('seeded', '1');
  83  |         }
  84  |       },
  85  |       [STORAGE_KEY, JSON.stringify(wallet)] as const,
  86  |     );
  87  |     const start = Date.now();
> 88  |     await page.goto('/');
      |                ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
  89  |     await expect(page.getByRole('heading', HOME)).toBeVisible();
  90  |     await expect(page.getByText('กล่องทดสอบ 50')).toBeVisible();
  91  |     const elapsed = Date.now() - start;
  92  |     test.info().annotations.push({ type: 'NFR6 ms', description: String(elapsed) });
  93  |     expect(elapsed).toBeLessThanOrEqual(2000);
  94  |   });
  95  | 
  96  |   test('NFR7 ทุก request ไปที่เครื่องตัวเองเท่านั้น', async ({ page, baseURL }) => {
  97  |     const outside: string[] = [];
  98  |     page.on('request', (req) => {
  99  |       const url = req.url();
  100 |       if (!url.startsWith(baseURL!) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  101 |     });
  102 |     await openApp(page);
  103 |     await createBox(page, { name: 'ใช้จ่ายรายวัน', type: 'เงินใช้รายวัน', opening: '3500' });
  104 |     await page.reload();
  105 |     await expect(page.getByRole('heading', HOME)).toBeVisible();
  106 |     expect(outside).toEqual([]);
  107 |   });
  108 | });
  109 | 
```
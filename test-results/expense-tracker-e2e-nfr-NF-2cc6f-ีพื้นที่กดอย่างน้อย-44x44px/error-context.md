# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: expense-tracker/e2e/nfr.spec.ts >> NFR บนเบราว์เซอร์จริง >> NFR2 ปุ่มที่มองเห็นบนหน้าแรกมีพื้นที่กดอย่างน้อย 44x44px
- Location: expense-tracker/e2e/nfr.spec.ts:61:3

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/", waiting until "load"

```

# Test source

```ts
  1  | import { expect, type Page } from '@playwright/test';
  2  | 
  3  | export type BoxTypeLabel = 'เงินใช้รายวัน' | 'เงินเก็บ' | 'หนี้สิน' | 'อื่น ๆ';
  4  | 
  5  | /** เปิดแอปที่หน้าแรก (context ใหม่ทุก test จึงไม่มีข้อมูลเดิม) */
  6  | export async function openApp(page: Page) {
> 7  |   await page.goto('/');
     |              ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
  8  |   await expect(page.getByRole('heading', { level: 1, name: 'กล่องเงินของฉัน' })).toBeVisible();
  9  | }
  10 | 
  11 | /** เลือกค่าใน shadcn Select ตามชื่อช่อง */
  12 | export async function choose(page: Page, label: string, option: string | RegExp) {
  13 |   await page.getByRole('combobox', { name: label }).click();
  14 |   await page.getByRole('option', { name: option }).click();
  15 | }
  16 | 
  17 | /** สร้างกล่องผ่านหน้าจอ S2 จากหน้าแรก */
  18 | export async function createBox(
  19 |   page: Page,
  20 |   opts: { name: string; type?: BoxTypeLabel; opening?: string; dailyBudget?: string },
  21 | ) {
  22 |   const first = page.getByRole('button', { name: '+ สร้างกล่องแรก' });
  23 |   if (await first.isVisible()) await first.click();
  24 |   else await page.getByRole('button', { name: '+ สร้างกล่องใหม่' }).click();
  25 | 
  26 |   await page.getByLabel('ชื่อกล่อง').fill(opts.name);
  27 |   if (opts.type) await choose(page, 'ประเภทกล่อง', opts.type);
  28 |   if (opts.opening) await page.getByLabel(/^(ยอดเริ่มต้น|ยอดหนี้คงค้าง)/).fill(opts.opening);
  29 |   if (opts.dailyBudget) await page.getByLabel(/^งบต่อวัน/).fill(opts.dailyBudget);
  30 |   await page.getByRole('button', { name: 'สร้างกล่อง' }).click();
  31 |   await expect(page.getByRole('heading', { level: 1, name: 'กล่องเงินของฉัน' })).toBeVisible();
  32 | }
  33 | 
  34 | /** การ์ดกล่องบนหน้าแรก (role=button ชื่อขึ้นต้นด้วยชื่อกล่อง) */
  35 | export function boxCard(page: Page, name: string) {
  36 |   return page.getByRole('button', { name: new RegExp(`^${name},`) });
  37 | }
  38 | 
```
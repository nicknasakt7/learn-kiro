import { expect, type Page } from '@playwright/test';

export type BoxTypeLabel = 'เงินใช้รายวัน' | 'เงินเก็บ' | 'หนี้สิน' | 'อื่น ๆ';

/** เปิดแอปที่หน้าแรก (context ใหม่ทุก test จึงไม่มีข้อมูลเดิม) */
export async function openApp(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'กล่องเงินของฉัน' })).toBeVisible();
}

/** เลือกค่าใน shadcn Select ตามชื่อช่อง */
export async function choose(page: Page, label: string, option: string | RegExp) {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option }).click();
}

/** สร้างกล่องผ่านหน้าจอ S2 จากหน้าแรก */
export async function createBox(
  page: Page,
  opts: { name: string; type?: BoxTypeLabel; opening?: string; dailyBudget?: string },
) {
  const first = page.getByRole('button', { name: '+ สร้างกล่องแรก' });
  if (await first.isVisible()) await first.click();
  else await page.getByRole('button', { name: '+ สร้างกล่องใหม่' }).click();

  await page.getByLabel('ชื่อกล่อง').fill(opts.name);
  if (opts.type) await choose(page, 'ประเภทกล่อง', opts.type);
  if (opts.opening) await page.getByLabel(/^(ยอดเริ่มต้น|ยอดหนี้คงค้าง)/).fill(opts.opening);
  if (opts.dailyBudget) await page.getByLabel(/^งบต่อวัน/).fill(opts.dailyBudget);
  await page.getByRole('button', { name: 'สร้างกล่อง' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'กล่องเงินของฉัน' })).toBeVisible();
}

/** การ์ดกล่องบนหน้าแรก (role=button ชื่อขึ้นต้นด้วยชื่อกล่อง) */
export function boxCard(page: Page, name: string) {
  return page.getByRole('button', { name: new RegExp(`^${name},`) });
}

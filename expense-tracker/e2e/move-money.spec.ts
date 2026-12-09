import { expect, test, type Page } from '@playwright/test';
import { boxCard, choose, createBox, openApp } from './helpers';

// UJ-03: ย้ายเงินระหว่างกล่อง
async function twoBoxes(page: Page) {
  await openApp(page);
  await createBox(page, { name: 'ค่ากิน', opening: '1000' });
  await createBox(page, { name: 'เงินเก็บ', type: 'เงินเก็บ', opening: '2000' });
}

test.describe('UJ-03 ย้ายเงิน', () => {
  test('ย้ายเงินด้วยปุ่ม ยอดสองกล่องเปลี่ยน', async ({ page }) => {
    await twoBoxes(page);
    await page.getByRole('button', { name: 'ย้ายเงิน' }).click();
    const sheet = page.getByRole('dialog', { name: 'ย้ายเงินระหว่างกล่อง' });
    await choose(page, 'จากกล่อง', /^ค่ากิน/);
    await choose(page, 'ไปกล่อง', /^เงินเก็บ/);
    await sheet.getByLabel('จำนวนเงิน (บาท)').fill('300');
    await sheet.getByRole('button', { name: 'ย้ายเงิน' }).click();

    await expect(boxCard(page, 'ค่ากิน')).toContainText('700.00');
    await expect(boxCard(page, 'เงินเก็บ')).toContainText('2,300.00');
  });

  test('กดค้าง 0.5 วินาทีแล้วลากกล่องไปวางบนอีกกล่อง', async ({ page }) => {
    await twoBoxes(page);
    const from = await boxCard(page, 'ค่ากิน').boundingBox();
    const to = await boxCard(page, 'เงินเก็บ').boundingBox();
    if (!from || !to) throw new Error('ไม่พบการ์ดกล่อง');
    const fx = from.x + from.width / 2;
    const fy = from.y + from.height / 2;
    const tx = to.x + to.width / 2;
    const ty = to.y + to.height / 2;

    await page.mouse.move(fx, fy);
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.mouse.move((fx + tx) / 2, (fy + ty) / 2, { steps: 5 });
    await page.mouse.move(tx, ty, { steps: 5 });
    await page.mouse.up();

    const sheet = page.getByRole('dialog', { name: 'ย้ายเงินระหว่างกล่อง' });
    await expect(sheet).toBeVisible();
    await sheet.getByLabel('จำนวนเงิน (บาท)').fill('250');
    await sheet.getByRole('button', { name: 'ย้ายเงิน' }).click();

    await expect(boxCard(page, 'ค่ากิน')).toContainText('750.00');
    await expect(boxCard(page, 'เงินเก็บ')).toContainText('2,250.00');
  });

  test('ย้ายเกินยอดต้นทางถูกปฏิเสธและยอดไม่เปลี่ยน', async ({ page }) => {
    await twoBoxes(page);
    await page.getByRole('button', { name: 'ย้ายเงิน' }).click();
    const sheet = page.getByRole('dialog', { name: 'ย้ายเงินระหว่างกล่อง' });
    await choose(page, 'จากกล่อง', /^ค่ากิน/);
    await sheet.getByLabel('จำนวนเงิน (บาท)').fill('5000');
    await sheet.getByRole('button', { name: 'ย้ายเงิน' }).click();
    await expect(sheet.getByText(/ไม่พอ \(มี 1,000.00 บาท\)/)).toBeVisible();

    await sheet.getByRole('button', { name: 'ยกเลิก' }).click();
    await expect(boxCard(page, 'ค่ากิน')).toContainText('1,000.00');
    await expect(boxCard(page, 'เงินเก็บ')).toContainText('2,000.00');
  });
});

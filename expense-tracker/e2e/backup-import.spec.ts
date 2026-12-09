import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { boxCard, createBox, openApp } from './helpers';

// สำรองและนำเข้าข้อมูล (WF7, WF8)
test.describe('สำรองและนำเข้าข้อมูล', () => {
  test('ดาวน์โหลดไฟล์สำรอง ล้างข้อมูล แล้วนำเข้าไฟล์เดิมได้ข้อมูลกลับมา', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '500' });
    await page.getByRole('button', { name: 'ข้อมูล', exact: true }).click();

    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'สำรองข้อมูล' }).click();
    const download = await downloading;
    expect(download.suggestedFilename()).toMatch(/\.json$/);
    const file = test.info().outputPath('backup.json');
    await download.saveAs(file);
    const json = JSON.parse(await readFile(file, 'utf8'));
    expect(JSON.stringify(json)).toContain('ค่ากิน');

    // ล้างข้อมูลในเครื่องแล้วเปิดใหม่ ต้องว่าง
    await page.evaluate(() => localStorage.clear());
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'ยังไม่มีกล่องเงิน' })).toBeVisible();

    await page.getByRole('button', { name: 'ข้อมูล', exact: true }).click();
    await page.locator('#import-file').setInputFiles(file);
    await page.getByRole('alertdialog').getByRole('button', { name: 'นำเข้า' }).click();
    await expect(boxCard(page, 'ค่ากิน')).toContainText('500.00');
  });

  test('นำเข้าไฟล์ผิดรูปแบบถูกปฏิเสธและข้อมูลเดิมยังอยู่', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '500' });
    await page.getByRole('button', { name: 'ข้อมูล', exact: true }).click();
    await page.locator('#import-file').setInputFiles({
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{ นี่ไม่ใช่ไฟล์สำรอง'),
    });
    await expect(page.getByText(/ข้อมูลเดิมยังอยู่ครบ/)).toBeVisible();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);

    // toast ของ sonner หยุดนับเวลาเมื่อแท็บไม่ได้อยู่หน้าสุด จึงกดผ่านคีย์บอร์ดแทนการคลิก
    await page.getByRole('button', { name: 'ย้อนกลับ' }).press('Enter');
    await expect(boxCard(page, 'ค่ากิน')).toContainText('500.00');
  });

  test('รีโหลดหน้าแล้วข้อมูลยังอยู่', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '500' });
    await page.reload();
    await expect(boxCard(page, 'ค่ากิน')).toContainText('500.00');
  });
});

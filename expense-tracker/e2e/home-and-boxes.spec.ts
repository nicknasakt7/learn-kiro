import { expect, test } from '@playwright/test';
import { boxCard, createBox, openApp } from './helpers';

// UJ-01: เริ่มใช้งานและสร้างกล่อง
test.describe('UJ-01 หน้าแรกและกล่อง', () => {
  test('เปิดครั้งแรกเห็นหน้าว่างและยังไม่มีปุ่มบันทึกรายการ', async ({ page }) => {
    await openApp(page);
    await expect(page.getByRole('heading', { name: 'ยังไม่มีกล่องเงิน' })).toBeVisible();
    await expect(page.getByRole('button', { name: '+ สร้างกล่องแรก' })).toBeVisible();
    await expect(page.getByRole('button', { name: '+ บันทึกรายการ' })).toHaveCount(0);
  });

  test('สร้างกล่องแล้วยอดรวมบนหน้าแรกถูก และรีโหลดแล้วยังอยู่', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '500' });
    await createBox(page, { name: 'เงินเก็บ', type: 'เงินเก็บ', opening: '1000' });

    await expect(boxCard(page, 'ค่ากิน')).toContainText('500.00');
    await expect(boxCard(page, 'เงินเก็บ')).toContainText('1,000.00');
    await expect(page.getByText('1,500.00').first()).toBeVisible();

    await page.reload();
    await expect(boxCard(page, 'ค่ากิน')).toBeVisible();
  });

  test('ชื่อกล่องว่างแสดงข้อความใต้ช่อง', async ({ page }) => {
    await openApp(page);
    await page.getByRole('button', { name: '+ สร้างกล่องแรก' }).click();
    await page.getByRole('button', { name: 'สร้างกล่อง' }).click();
    await expect(page.getByLabel('ชื่อกล่อง')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('ชื่อกล่อง')).toBeFocused();
  });

  test('แก้ชื่อกล่อง', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '500' });
    await boxCard(page, 'ค่ากิน').click();
    await page.getByRole('button', { name: 'แก้ไข' }).click();
    await page.getByLabel('ชื่อกล่อง').fill('ค่าอาหาร');
    await page.getByRole('button', { name: 'บันทึก' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'ค่าอาหาร' })).toBeVisible();
  });

  test('ลบกล่องต้องยืนยัน ยกเลิกแล้วยังอยู่ ยืนยันแล้วหาย', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '500' });
    await boxCard(page, 'ค่ากิน').click();

    await page.getByRole('button', { name: 'ลบกล่อง' }).click();
    const dialog = page.getByRole('alertdialog');
    await dialog.getByRole('button', { name: 'ยกเลิก' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'ค่ากิน' })).toBeVisible();

    await page.getByRole('button', { name: 'ลบกล่อง' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'ลบกล่อง' }).click();
    await expect(page.getByRole('heading', { name: 'ยังไม่มีกล่องเงิน' })).toBeVisible();
  });
});

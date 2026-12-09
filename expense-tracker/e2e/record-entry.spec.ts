import { expect, test } from '@playwright/test';
import { boxCard, choose, createBox, openApp } from './helpers';

// UJ-02: บันทึกรายการ
test.describe('UJ-02 บันทึกรายการ', () => {
  test('เพิ่มเงินแล้วใช้เงิน ยอดเปลี่ยนตาม', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '500' });
    await boxCard(page, 'ค่ากิน').click();

    await page.getByRole('button', { name: '+ บันทึกรายการ' }).click();
    await page.getByRole('radio', { name: 'เพิ่มเงิน' }).click();
    await page.getByLabel('จำนวนเงิน (บาท)').fill('200');
    await page.getByRole('button', { name: 'บันทึก' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'ค่ากิน' })).toBeVisible();
    await expect(page.getByText('700.00').first()).toBeVisible();

    await page.getByRole('button', { name: '+ บันทึกรายการ' }).click();
    await page.getByLabel('จำนวนเงิน (บาท)').fill('120.50');
    await page.getByRole('button', { name: 'บันทึก' }).click();
    await expect(page.getByText('579.50').first()).toBeVisible();
  });

  test('ใช้เกินงบรายวันแล้วเห็นคำเตือนและ toast', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '1000', dailyBudget: '300' });
    await boxCard(page, 'ค่ากิน').click();
    await page.getByRole('button', { name: '+ บันทึกรายการ' }).click();
    await page.getByLabel('จำนวนเงิน (บาท)').fill('350');
    await page.getByRole('button', { name: 'บันทึก' }).click();

    await expect(page.getByText(/เกินงบวันนี้ 50.00 บาท/)).toBeVisible();
    await expect(page.getByText('⚠ เกินงบ 50.00')).toBeVisible();
  });

  test('จ่ายหนี้จากกล่องแล้วหนี้ลดและกล่องต้นทางลด', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '1000' });
    await createBox(page, { name: 'บัตรเครดิต', type: 'หนี้สิน', opening: '5000' });
    await boxCard(page, 'บัตรเครดิต').click();
    await page.getByRole('button', { name: '+ บันทึกรายการ' }).click();
    await page.getByRole('radio', { name: 'จ่ายหนี้' }).click();
    await choose(page, 'จ่ายจาก', /^ค่ากิน/);
    await page.getByLabel('จำนวนเงิน (บาท)').fill('1500');
    await page.getByRole('button', { name: 'บันทึก' }).click();
    // ค่ากินมีแค่ 1,000 จึงถูกปฏิเสธ
    await expect(page.getByText(/ไม่พอ \(มี 1,000.00 บาท\)/)).toBeVisible();

    await page.getByLabel('จำนวนเงิน (บาท)').fill('400');
    await page.getByRole('button', { name: 'บันทึก' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'บัตรเครดิต' })).toBeVisible();
    await expect(page.getByText('4,600.00').first()).toBeVisible();

    // toast ของ sonner หยุดนับเวลาเมื่อแท็บไม่ได้อยู่หน้าสุด จึงกดผ่านคีย์บอร์ดแทนการคลิก
    await page.getByRole('button', { name: 'ย้อนกลับ' }).press('Enter');
    await expect(boxCard(page, 'ค่ากิน')).toContainText('600.00');
  });

  test('จ่ายหนี้จากเงินนอกแอปลดเฉพาะหนี้', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '1000' });
    await createBox(page, { name: 'บัตรเครดิต', type: 'หนี้สิน', opening: '5000' });
    await boxCard(page, 'บัตรเครดิต').click();
    await page.getByRole('button', { name: '+ บันทึกรายการ' }).click();
    await page.getByRole('radio', { name: 'จ่ายหนี้' }).click();
    await choose(page, 'จ่ายจาก', 'เงินนอกแอป');
    await page.getByLabel('จำนวนเงิน (บาท)').fill('1000');
    await page.getByRole('button', { name: 'บันทึก' }).click();
    await expect(page.getByText('4,000.00').first()).toBeVisible();

    // toast ของ sonner หยุดนับเวลาเมื่อแท็บไม่ได้อยู่หน้าสุด จึงกดผ่านคีย์บอร์ดแทนการคลิก
    await page.getByRole('button', { name: 'ย้อนกลับ' }).press('Enter');
    await expect(boxCard(page, 'ค่ากิน')).toContainText('1,000.00');
  });

  test('กรอกจำนวนเงินผิดแล้วเห็นข้อความใต้ช่องและโฟกัสที่ช่อง', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ค่ากิน', opening: '500' });
    await page.getByRole('button', { name: '+ บันทึกรายการ' }).click();
    await page.getByRole('button', { name: 'บันทึก' }).click();
    const amount = page.getByLabel('จำนวนเงิน (บาท)');
    await expect(page.getByText('ใส่จำนวนเงิน')).toBeVisible();
    await expect(amount).toHaveAttribute('aria-invalid', 'true');
    await expect(amount).toBeFocused();
  });
});

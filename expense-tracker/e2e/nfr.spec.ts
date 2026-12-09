/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { createBox, openApp } from './helpers';

/**
 * ตรวจ NFR ที่วัดได้บนเบราว์เซอร์จริง (Build and Test)
 * NFR1 จอ 360 ถึง 480px ไม่เลื่อนแนวนอน และจอใหญ่เป็นคอลัมน์เดียวกว้างไม่เกิน 480px
 * NFR2 พื้นที่กดอย่างน้อย 44x44px
 * NFR6 หน้าแรกพร้อมใช้ภายใน 2 วินาที เมื่อมี 50 กล่องและ 5,000 รายการ
 * NFR7 ไม่ส่งข้อมูลออกนอกเครื่อง
 */

const STORAGE_KEY = 'kluengngoen-wallet-v1';
const HOME = { level: 1 as const, name: 'กล่องเงินของฉัน' };

async function hasNoHorizontalScroll(page: Page) {
  return page.evaluate(() => {
    const el = document.scrollingElement ?? document.documentElement;
    return el.scrollWidth <= el.clientWidth;
  });
}

function bigWallet() {
  const now = new Date().toISOString();
  const boxes = [];
  const entries = [];
  let id = 1;
  for (let b = 0; b < 50; b += 1) {
    const boxId = id++;
    boxes.push({ id: boxId, name: `กล่องทดสอบ ${b + 1}`, type: 'saving', dailyBudget: null, createdAt: now });
    entries.push({ id: id++, boxId, kind: 'opening', amount: 100000, note: '', at: now, pairId: null, counterpartName: null, counterpartDeleted: false });
    for (let e = 0; e < 99; e += 1) {
      entries.push({ id: id++, boxId, kind: 'add', amount: 100, note: `รายการ ${e + 1}`, at: now, pairId: null, counterpartName: null, counterpartDeleted: false });
    }
  }
  return { schemaVersion: 1, nextId: id, lastBackupAt: now, backupReminderHiddenUntil: null, boxes, entries };
}

test.describe('NFR บนเบราว์เซอร์จริง', () => {
  test('NFR1 จอกว้าง 360px และ 480px ไม่เลื่อนแนวนอน', async ({ page }) => {
    for (const width of [360, 480]) {
      await page.setViewportSize({ width, height: 800 });
      await openApp(page);
      await createBox(page, { name: `กล่องที่มีชื่อยาวมากเพื่อทดสอบการตัดข้อความ ${width}`, opening: '1234567.50' });
      const overflow = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        return {
          vw,
          scrollWidth: (document.scrollingElement ?? document.documentElement).scrollWidth,
          wide: Array.from(document.querySelectorAll('body *'))
            .filter((el) => el.getBoundingClientRect().right > vw + 0.5)
            .slice(0, 5)
            .map((el) => `${el.tagName}.${(el.getAttribute('class') ?? '').slice(0, 60)} right=${Math.round(el.getBoundingClientRect().right)}`),
        };
      });
      expect(overflow, `width ${width}`).toMatchObject({ wide: [] });
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.vw);
      await page.evaluate(() => localStorage.clear());
    }
  });

  test('NFR1 จอใหญ่แสดงคอลัมน์เดียวกว้างไม่เกิน 480px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openApp(page);
    const heading = page.getByRole('heading', HOME);
    const column = heading.locator('xpath=ancestor::*[self::main or @data-app-shell][1]');
    const target = (await column.count()) > 0 ? column.first() : heading;
    const box = await target.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeLessThanOrEqual(480);
    expect(await hasNoHorizontalScroll(page)).toBe(true);
  });

  test('NFR2 ปุ่มที่มองเห็นบนหน้าแรกมีพื้นที่กดอย่างน้อย 44x44px', async ({ page }) => {
    await openApp(page);
    await createBox(page, { name: 'ใช้จ่ายรายวัน', type: 'เงินใช้รายวัน', opening: '3500' });
    await createBox(page, { name: 'เงินเก็บ', type: 'เงินเก็บ', opening: '20000' });
    const small = await page.evaluate(() =>
      Array.from(document.querySelectorAll('button, a[href], [role="button"]'))
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { name: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim(), w: r.width, h: r.height };
        })
        .filter((t) => t.w > 0 && t.h > 0 && (t.w < 44 || t.h < 44)),
    );
    expect(small).toEqual([]);
  });

  test('NFR6 หน้าแรกพร้อมใช้ภายใน 2 วินาที เมื่อมี 50 กล่องและ 5,000 รายการ', async ({ page }) => {
    const wallet = bigWallet();
    await page.addInitScript(
      ([key, data]) => {
        if (!sessionStorage.getItem('seeded')) {
          localStorage.setItem(key, data);
          sessionStorage.setItem('seeded', '1');
        }
      },
      [STORAGE_KEY, JSON.stringify(wallet)] as const,
    );
    await page.goto('/');
    // วัดในหน้าเว็บเอง: เวลาตั้งแต่เบราว์เซอร์เริ่มโหลดหน้า จนกล่องสุดท้ายแสดงบนจอ
    // ไม่รวมเวลาที่ Playwright ใช้สั่งงาน ซึ่งช้าลงเมื่อรันหลาย worker พร้อมกัน
    const elapsed = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const done = () =>
            document.querySelector('h1')?.textContent?.includes('กล่องเงินของฉัน') &&
            document.body.textContent?.includes('กล่องทดสอบ 50');
          const tick = () => (done() ? resolve(performance.now()) : requestAnimationFrame(tick));
          tick();
        }),
    );
    await expect(page.getByText('กล่องทดสอบ 50')).toBeVisible();
    test.info().annotations.push({ type: 'NFR6 ms', description: String(elapsed) });
    expect(elapsed).toBeLessThanOrEqual(2000);
  });

  test('NFR7 ทุก request ไปที่เครื่องตัวเองเท่านั้น', async ({ page, baseURL }) => {
    const outside: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith(baseURL!) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
    });
    await openApp(page);
    await createBox(page, { name: 'ใช้จ่ายรายวัน', type: 'เงินใช้รายวัน', opening: '3500' });
    await page.reload();
    await expect(page.getByRole('heading', HOME)).toBeVisible();
    expect(outside).toEqual([]);
  });
});

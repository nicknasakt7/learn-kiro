import { toast } from 'sonner';
import { screen, waitFor, within } from '@testing-library/react';
import { BOX_DAILY, BOX_SAVING, sampleWallet, withSpend } from '@/test/fixtures';
import { MemoryAdapter } from '@/services/storage/memory-adapter';
import { renderApp } from '@/test/render';

describe('App: ทำงานผ่านหน้าจอ (integration UI กับ Domain)', () => {
  it('หน้าแรกเมื่อยังไม่มีกล่องแสดงหน้าว่างและซ่อนปุ่มบันทึกรายการกับย้ายเงิน (BR3.7)', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: 'ยังไม่มีกล่องเงิน' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '+ บันทึกรายการ' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'ย้ายเงิน' })).not.toBeInTheDocument();
  });

  it('สร้างกล่องแล้วเห็นบนหน้าแรกพร้อม toast และเก็บลงที่เก็บข้อมูล (WF1)', async () => {
    const { user, storage } = renderApp();
    await user.click(screen.getByRole('button', { name: '+ สร้างกล่องแรก' }));
    await user.type(screen.getByLabelText('ชื่อกล่อง'), 'ค่ากิน');
    const opening = screen.getByLabelText(/ยอดเริ่มต้น/);
    await user.clear(opening);
    await user.type(opening, '500');
    await user.click(screen.getByRole('button', { name: 'สร้างกล่อง' }));

    expect(
      await screen.findByRole('button', { name: 'ค่ากิน, เงินใช้รายวัน, ยอด 500.00 บาท' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('สร้างกล่อง ค่ากิน แล้ว')).toBeInTheDocument();
    expect((storage as MemoryAdapter).saved?.boxes).toHaveLength(1);
  });

  it('ฟอร์มผิดแล้วแสดงข้อความใต้ช่องและโฟกัสช่องแรกที่ผิด (WCAG 3.3.1)', async () => {
    const { user } = renderApp({ wallet: sampleWallet(), hash: '#record-1' });
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    const amount = screen.getByLabelText('จำนวนเงิน (บาท)');
    expect(await screen.findByText('ใส่จำนวนเงิน')).toBeInTheDocument();
    expect(amount).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() => expect(amount).toHaveFocus());
  });

  it('บันทึกใช้เงินแล้วยอดลดและมี toast (WF2)', async () => {
    const { user } = renderApp({ wallet: sampleWallet(), hash: '#record-1' });
    await user.type(screen.getByLabelText('จำนวนเงิน (บาท)'), '120.50');
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    expect(await screen.findByText('บันทึกแล้ว')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'ใช้จ่ายรายวัน' })).toBeInTheDocument();
    expect(screen.getByText('3,379.50')).toBeInTheDocument();
    expect(screen.getByText('-120.50')).toBeInTheDocument();
  });

  it('ใช้เงินเกินงบวันนี้แล้วเห็นคำเตือนและแถบเกินงบ (BR3.5)', async () => {
    const { user } = renderApp({ wallet: sampleWallet(), hash: '#record-1' });
    await user.type(screen.getByLabelText('จำนวนเงิน (บาท)'), '350');
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    expect(await screen.findByText(/⚠ เกินงบวันนี้ 50.00 บาท/, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText('⚠ เกินงบ 50.00')).toBeInTheDocument();
  });

  it('ใช้เงินเกินยอดในกล่องถูกปฏิเสธพร้อมบอกยอดที่มี', async () => {
    const { user, storage } = renderApp({ wallet: sampleWallet(), hash: '#record-1' });
    await user.type(screen.getByLabelText('จำนวนเงิน (บาท)'), '99999');
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));
    expect(
      await screen.findByText('ยอดในกล่อง ใช้จ่ายรายวัน ไม่พอ (มี 3,500.00 บาท)'),
    ).toBeInTheDocument();
    expect((storage as MemoryAdapter).saveCount).toBe(0);
  });

  it('ย้ายเงินผ่าน MoveSheet แล้วยอดสองกล่องเปลี่ยนและมี toast (WF3)', async () => {
    const { user } = renderApp({ wallet: sampleWallet() });
    await user.click(screen.getByRole('button', { name: 'ย้ายเงิน' }));
    const sheet = await screen.findByRole('dialog', { name: 'ย้ายเงินระหว่างกล่อง' });
    await user.type(within(sheet).getByLabelText('จำนวนเงิน (บาท)'), '500');
    await user.click(within(sheet).getByRole('button', { name: 'ย้ายเงิน' }));

    expect(await screen.findByText('ย้าย 500.00 บาท ไป เงินเก็บฉุกเฉิน แล้ว')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'ใช้จ่ายรายวัน, เงินใช้รายวัน, ยอด 3,000.00 บาท' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'เงินเก็บฉุกเฉิน, เงินเก็บ, ยอด 18,500.00 บาท' }),
    ).toBeInTheDocument();
  });

  it('ย้ายเงินเกินยอดต้นทางถูกปฏิเสธที่ MoveSheet และไม่มีอะไรเปลี่ยน', async () => {
    const { user, storage } = renderApp({ wallet: sampleWallet() });
    await user.click(screen.getByRole('button', { name: 'ย้ายเงิน' }));
    const sheet = await screen.findByRole('dialog', { name: 'ย้ายเงินระหว่างกล่อง' });
    await user.type(within(sheet).getByLabelText('จำนวนเงิน (บาท)'), '9000');
    await user.click(within(sheet).getByRole('button', { name: 'ย้ายเงิน' }));

    expect(
      await within(sheet).findByText('ยอดในกล่อง ใช้จ่ายรายวัน ไม่พอ (มี 3,500.00 บาท)'),
    ).toBeInTheDocument();
    expect((storage as MemoryAdapter).saveCount).toBe(0);
  });

  it('ลบกล่องต้องยืนยัน: ยกเลิกแล้วกล่องยังอยู่ ยืนยันแล้วกล่องหาย (WF5)', async () => {
    const { user } = renderApp({ wallet: sampleWallet(), hash: `#detail-${BOX_DAILY}` });
    await user.click(await screen.findByRole('button', { name: 'ลบกล่อง' }));

    let dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByRole('button', { name: 'ยกเลิก' })).toHaveFocus();
    await user.click(within(dialog).getByRole('button', { name: 'ยกเลิก' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { level: 1, name: 'ใช้จ่ายรายวัน' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'ลบกล่อง' }));
    dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'ลบกล่อง' }));

    expect(await screen.findByText('ลบกล่อง ใช้จ่ายรายวัน แล้ว')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^ใช้จ่ายรายวัน,/ })).not.toBeInTheDocument();
  });

  it('ลิงก์ #detail-N เปิดหน้ากล่องนั้นโดยตรง (WF9)', () => {
    renderApp({ wallet: sampleWallet(), hash: `#detail-${BOX_SAVING}` });
    expect(screen.getByRole('heading', { level: 1, name: 'เงินเก็บฉุกเฉิน' })).toBeInTheDocument();
    expect(screen.getByText('18,000.00')).toBeInTheDocument();
  });

  it('รายการยอดเริ่มต้นไม่มีปุ่มลบ (BR5.1)', () => {
    renderApp({ wallet: sampleWallet(), hash: '#entry-2' });
    expect(screen.getByRole('heading', { level: 1, name: 'แก้ไขรายการ' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'ลบรายการ' })).not.toBeInTheDocument();
  });

  it('เก็บข้อมูลในเครื่องไม่ได้ตอนเปิดแอป เห็นแถบเตือน (BR7.2)', () => {
    renderApp({ storage: new MemoryAdapter(null, { status: 'unavailable' }) });
    expect(screen.getByRole('alert')).toHaveTextContent('ข้อมูลจะไม่ถูกบันทึกในเครื่องนี้');
  });

  it('บันทึกแล้วเขียนไม่ได้ แถบเตือนปรากฏและข้อมูลยังใช้ต่อได้ (BR7.2)', async () => {
    const { user } = renderApp({
      storage: new MemoryAdapter(sampleWallet(), { failSave: true }),
      hash: '#record-1',
    });
    await user.type(screen.getByLabelText('จำนวนเงิน (บาท)'), '10');
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));
    await user.click(await screen.findByRole('button', { name: 'ย้อนกลับ' }));
    expect(await screen.findByText(/ข้อมูลจะไม่ถูกบันทึกในเครื่องนี้/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'ใช้จ่ายรายวัน, เงินใช้รายวัน, ยอด 3,490.00 บาท' }),
    ).toBeInTheDocument();
  });

  it('เขียนที่เก็บไม่ได้ ทุกการกระทำไม่แสดง toast ว่าบันทึกสำเร็จ แต่แจ้งว่ายังไม่ถูกเก็บ (BR7.1, AC5.1.2)', async () => {
    const failing = () => new MemoryAdapter(withSpend(sampleWallet(), BOX_DAILY, '100'), { failSave: true });
    const notPersisted = 'การเปลี่ยนแปลงนี้อยู่ในหน้านี้เท่านั้น ยังไม่ถูกเก็บในเครื่อง';
    const reset = async () => {
      toast.dismiss();
      await waitFor(() => expect(document.querySelectorAll('[data-sonner-toast]')).toHaveLength(0));
    };
    await reset(); // toast ของ test ก่อนหน้าเป็นสถานะร่วมของ sonner
    const noSuccess = () => {
      expect(screen.queryAllByText('บันทึกแล้ว')).toHaveLength(0);
      expect(screen.queryAllByText(/แล้ว$/)).toHaveLength(0);
    };

    // บันทึกรายการ
    let app = renderApp({ storage: failing(), hash: '#record-1' });
    await app.user.type(screen.getByLabelText('จำนวนเงิน (บาท)'), '10');
    await app.user.click(screen.getByRole('button', { name: 'บันทึก' }));
    expect((await screen.findAllByText(notPersisted)).length).toBeGreaterThan(0);
    noSuccess();
    app.unmount();
    await reset();

    // แก้ไขรายการ
    app = renderApp({ storage: failing(), hash: '#entry-7' });
    await app.user.type(screen.getByLabelText('จำนวนเงิน (บาท)'), '5');
    await app.user.click(screen.getByRole('button', { name: 'บันทึก' }));
    expect((await screen.findAllByText(notPersisted)).length).toBeGreaterThan(0);
    noSuccess();
    app.unmount();
    await reset();

    // ฟอร์มกล่อง (สร้าง)
    app = renderApp({ storage: failing(), hash: '#new' });
    await app.user.type(screen.getByLabelText('ชื่อกล่อง'), 'ค่าเดินทาง');
    await app.user.click(screen.getByRole('button', { name: 'สร้างกล่อง' }));
    expect((await screen.findAllByText(notPersisted)).length).toBeGreaterThan(0);
    noSuccess();
    app.unmount();
    await reset();

    // ย้ายเงิน
    app = renderApp({ storage: failing() });
    await app.user.click(screen.getByRole('button', { name: 'ย้ายเงิน' }));
    const sheet = await screen.findByRole('dialog', { name: 'ย้ายเงินระหว่างกล่อง' });
    await app.user.type(within(sheet).getByLabelText('จำนวนเงิน (บาท)'), '50');
    await app.user.click(within(sheet).getByRole('button', { name: 'ย้ายเงิน' }));
    expect((await screen.findAllByText(notPersisted)).length).toBeGreaterThan(0);
    noSuccess();
  });

  it('Escape ปิดแผ่นย้ายเงิน และโฟกัสกลับที่ปุ่มย้ายเงินที่เปิดมัน (AC3.2.4)', async () => {
    const { user } = renderApp({ wallet: sampleWallet() });
    const opener = screen.getByRole('button', { name: 'ย้ายเงิน' });
    await user.click(opener);
    await screen.findByRole('dialog', { name: 'ย้ายเงินระหว่างกล่อง' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it('ลบรายการผ่านหน้าจอแล้วยอดคืนกลับเข้ากล่อง (AC4.4.1)', async () => {
    const { user } = renderApp({
      wallet: withSpend(sampleWallet(), BOX_DAILY, '100'),
      hash: `#detail-${BOX_DAILY}`,
    });
    expect(await screen.findByText('3,400.00')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^ใช้เงิน/ }));
    await user.click(await screen.findByRole('button', { name: 'ลบรายการ' }));
    const dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'ลบรายการ' }));

    expect(await screen.findByText('ลบรายการแล้ว')).toBeInTheDocument();
    expect(await screen.findByText('3,500.00')).toBeInTheDocument();
    expect(screen.queryByText('3,400.00')).not.toBeInTheDocument();
  });
});

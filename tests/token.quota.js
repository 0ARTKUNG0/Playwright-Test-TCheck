const { test, expect } = require('@playwright/test');

test.describe.configure({ mode: 'serial', timeout: 240 * 1000 });

// Move these to .env before committing this file to git.
const EMAIL = process.env.TCHECK_EMAIL || 'tcheck.noreply@gmail.com';
const PASSWORD = process.env.TCHECK_PASSWORD || '0626732821';

const EDITOR = 'เริ่มพิมพ์เนื้อหาเอกสารของคุณที่นี่... (กด Tab เพื่อย่อหน้า)';
const TEXT = 'เราจะมาทำการทดลองระบบการจำกัดจำนวนการตรวจสอบกันนะ';

const USED = /ใช้ไป\s*\d+\s*โทเค็น/;
const NOT_ENOUGH = /ไม่เพียงพอ/;

test('token limit: two checks succeed, the third is refused', async ({ page }) => {
  await page.goto('https://t-check-two.vercel.app/');

  await page.getByRole('link', { name: 'ลงชื่อเข้าใช้' }).click();
  await page.getByRole('textbox', { name: 'ชื่อผู้ใช้ หรือ อีเมล' }).fill(EMAIL);
  await page.getByRole('textbox', { name: 'รหัสผ่าน' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();

  await expect(page.getByRole('heading', { name: 'เข้าสู่ระบบสำเร็จ' })).toBeVisible();
  await page.getByRole('button', { name: 'ตกลง' }).click();

  await page.getByRole('link', { name: 'จัดการเอกสาร' }).click();
  await page.getByRole('button', { name: 'สร้างเอกสารใหม่' }).first().click();

  await page.getByRole('textbox', { name: EDITOR }).click();
  await page.keyboard.insertText(TEXT);

  // check 1 -- should succeed (100 -> 51)
  await page.getByRole('button', { name: 'ตรวจสอบ' }).click();
  await expect(page.getByText(USED)).toBeVisible({ timeout: 90000 });
  await page.waitForTimeout(8000); // let the toast disappear

  // check 2 -- should succeed (51 -> 2)
  await page.getByRole('button', { name: 'ตรวจสอบ' }).click();
  await expect(page.getByText(USED)).toBeVisible({ timeout: 90000 });
  await page.waitForTimeout(8000);

  // check 3 -- only 2 tokens left, must be refused
  await page.getByRole('button', { name: 'ตรวจสอบ' }).click();
  await expect(page.getByText(NOT_ENOUGH)).toBeVisible({ timeout: 60000 });
});
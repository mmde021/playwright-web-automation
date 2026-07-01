import { test, expect } from '@playwright/test';

test('ساخت دسته‌بندی جدید و چک در لیست و اکسل', async ({ page }) => {

  // --- مرحله ۱: لاگین ---
  await test.step('ورود به سیستم', async () => {
    await page.goto('Your-url-login');
    await page.getByRole('textbox', { name: 'نام کاربری یا شماره همراه' }).fill('Your-username');
    await page.getByRole('textbox', { name: 'رمز عبور' }).fill('Your-password');
    await page.getByRole('button', { name: 'ورود' }).click();
    await page.getByRole('button', { name: 'متوجه شدم' }).click();
  });

  // --- مرحله ۲: رفتن به دسته‌بندی ---
  await test.step('رفتن به بخش دسته‌بندی', async () => {
    await page.getByRole('link', { name: 'محصولات' }).click();
    await page.getByRole('link', { name: 'دسته‌بندی', exact: true }).click();
    await page.waitForTimeout(2000);
  });

  // --- مرحله ۳: ساخت دسته‌بندی جدید ---
  const categoryName = 'تست-' + Date.now();
  await test.step(`ساخت دسته‌بندی جدید با نام ${categoryName}`, async () => {
    await page.getByRole('button', { name: 'دسته‌بندی جدید' }).click();
    await page.getByRole('textbox', { name: 'نام دسته‌بندی' }).fill(categoryName);
    await page.locator('[name="printOrder"]').fill('1');
    await page.getByRole('button', { name: 'ثبت دسته‌بندی' }).click();
    await expect(
      page.getByText('دسته‌بندی با موفقیت ثبت شد')
    ).toBeVisible({ timeout: 10000 });
    await page.waitForTimeout(2000);
  });

  // --- مرحله ۴: خوندن اسم و کد از جدول ---
  let categoryId = '';
  await test.step('خواندن اسم و کد دسته‌بندی از جدول', async () => {
    const row = page.getByRole('row', { name: new RegExp(categoryName) });
    await expect(row).toBeVisible({ timeout: 10000 });
    categoryId = await row.getByRole('cell').nth(1).innerText();
    console.log(`نام دسته‌بندی: ${categoryName}`);
    console.log(`کد دسته‌بندی: ${categoryId}`);
  });

  // --- مرحله ۵: چک کردن توی خروجی اکسل ---
  await test.step('چک کردن اسم و کد دسته‌بندی در خروجی اکسل', async () => {

    await page.waitForTimeout(2000);

    const responsePromise = page.waitForResponse(res =>
      res.url().includes('/categories') && res.status() === 200
    );

    await page.locator('//*[@id="main-container"]/div/div/div/div/div[1]/div[3]/button').click();

    const response = await responsePromise;
    const data = await response.json();

    if (!data || !data.resultList) {
      throw new Error('داده‌ای از سرور برنگشت');
    }

    console.log(`تعداد دسته‌بندی‌ها در خروجی اکسل: ${data.resultList.length}`);

    const found = data.resultList.some(
      (item: any) =>
        item.name === categoryName && String(item.id) === categoryId.trim()
    );

    if (found) {
      await test.step(`✅ دسته‌بندی ${categoryName} با کد ${categoryId} در خروجی اکسل تایید شد`, async () => {
        expect(found).toBe(true);
      });
    } else {
      await test.step(`❌ دسته‌بندی ${categoryName} با کد ${categoryId} در خروجی اکسل پیدا نشد`, async () => {
        expect(found).toBe(true);
      });
    }

  });

});
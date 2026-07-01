import { test, expect } from '@playwright/test';

test('Create Invoice', async ({ page }) => {

  function log(step: string) {
    console.log(`\n🔹 ${step}`);
  }

  // Browser Errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log(`❌ Browser Error: ${msg.text()}`);
    }
  });

  // فقط خطاهای واقعی شبکه
  page.on('response', response => {
    const status = response.status();

    if (status >= 400) {
      console.log(
        `❌ ${status} | ${response.request().method()} | ${response.url()}`
      );
    }
  });

  try {

    // LOGIN

    log('Opening login page');

    await page.goto('BASE_URL ', {
      waitUntil: 'networkidle',
      timeout: 60000,
    });

    log('Entering username');

    await page
      .getByRole('textbox', {
        name: 'نام کاربری یا شماره همراه'
      })
      .fill('Your_username');

    log('Entering password');

    await page
      .getByRole('textbox', {
        name: 'رمز عبور'
      })
      .fill('Your-password');

    log('Clicking login button');

    await page
      .getByRole('button', {
        name: 'ورود'
      })
      .click();

    log('Waiting for dashboard');

    await expect(page).not.toHaveURL(/login/, {
      timeout: 20000,
    });

    await page.waitForLoadState('networkidle');

    log('Login successful');

    // INVOICE PAGE

    log('Opening invoice page');

    await page.goto(
      'BASE_URL',
      {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      }
    );

    
    await page.waitForURL(/bills\/create/, {
      timeout: 30000,
    });

    log('Clicking new invoice');

    const newInvoiceBtn = page.getByRole('button', {
      name: 'صورت‌حساب جدید'
    });

    await expect(newInvoiceBtn).toBeVisible({
      timeout: 30000,
    });

    await newInvoiceBtn.click();

    log('Adding product');

    const addProductBtn = page.getByRole('button', {
      name: 'add product'
    });

    await expect(addProductBtn).toBeVisible({
      timeout: 30000,
    });

    await addProductBtn.click();

    log('Selecting customer type');

    const comboBox = page.getByRole('combobox').first();

    await expect(comboBox).toBeVisible();

    await comboBox.click();

    await page
      .getByRole('option', {
        name: 'زوج'
      })
      .click();

    log('Searching customer');

    const customerInput = page.getByRole('textbox', {
      name: 'نام مشتری، شماره اشتراک، شماره موبایل'
    });

    await customerInput.fill('Phone-customer');

    await customerInput.press('Enter');

    const customerItem = page.getByRole('menuitem', {
      name: /محمد فراهانی/
    });

    await expect(customerItem).toBeVisible({
      timeout: 15000,
    });

    await customerItem.click();

    log('Customer selected');

    const products = [
      'نهذغع',
      'اسپشیال برگر',
      'آلفردو',
      'پستو'
    ];

    for (const product of products) {

      log(`Selecting product: ${product}`);

      const item = page.getByRole('img', {
        name: product
      });

      await expect(item).toBeVisible({
        timeout: 15000,
      });

      await item.click();
    }

    log('Submitting invoice');

    const submitBtn = page.getByRole('button', {
      name: 'ثبت سفارش'
    });

    await expect(submitBtn).toBeVisible();

    // اگر خواستی قبل ثبت نهایی UI را ببینی:
    // await page.pause();

    await submitBtn.click();

    await page.waitForLoadState('networkidle');

    log('Invoice submitted');

    // Screenshot Success
    await page.screenshot({
      path: 'screenshots/invoice-success.png',
      fullPage: true,
    });

    console.log('\n✅ TEST PASSED');

  } catch (error) {

    console.log('\n====================');
    console.log('❌ TEST FAILED');
    console.log('====================');

    console.log(error);

    console.log(`\n🌍 Current URL: ${page.url()}`);

    try {
      await page.screenshot({
        path: `screenshots/failure-${Date.now()}.png`,
        fullPage: true,
      });

      console.log('📸 Failure screenshot saved');
    } catch {
      console.log('📸 Could not save screenshot');
    }

    throw error;
  }

});
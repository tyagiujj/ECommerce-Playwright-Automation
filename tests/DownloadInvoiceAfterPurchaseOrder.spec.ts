import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Download Invoice After Purchase Order", async ({ page, cartPage, homePage, loginPage, productPage, registerPage }, testInfo) => {
    // Long end-to-end flow (sign-up + several pages): give it 3x the default timeout.
    test.slow();
    const username = RandomDataUtil.getFullName();
    const emailAddress = RandomDataUtil.getEmail();

    await homePage.clickOnSignupLoginButton();
    await homePage.enterName(username);
    await homePage.enterEmail(emailAddress);
    await homePage.clickOnSignupButton();

    await registerPage.clickMrTitleRadioButton();
    await registerPage.enterPassword('Password123!');
    await registerPage.selectDOBDay('10');
    await registerPage.selectDOBMonth('March');
    await registerPage.selectDOBYear('1990');
    await registerPage.enterFirstName('John');
    await registerPage.enterLastName('Doe');
    await registerPage.enterAddress1('123 Main Street');
    await registerPage.selectCountry('United States');
    await registerPage.enterState('CA');
    await registerPage.enterCity('San Francisco');
    await registerPage.enterZipCode('94102');
    await registerPage.enterMobileNumber('9876543210');
    await registerPage.clickCreateAccountButton();
    await registerPage.clickContinueButton();

    await productPage.hoverOnFirstProduct();
    await productPage.clickFirstProductAddToCartButton();
    await productPage.clickOnContinueShoppingButton();
    await homePage.clickOnCartButton();
    await cartPage.clickOnProceedToCheckoutButton();
    await cartPage.enterComment('Download invoice test order.');
    await cartPage.clickPlaceOrderButton();

    await cartPage.enterNameOnCard('John Doe');
    await cartPage.enterCardNumber('4111 1111 1111 1111');
    await cartPage.enterCVVNumber('123');
    await cartPage.enterExpirationMonth('12');
    await cartPage.enterExpirationYear('2035');
    await cartPage.clickPayAndConfirmOrderButton();

    await expect(cartPage.orderSuccessMessage).toBeVisible({ timeout: 15000 });
    await expect(cartPage.downloadInvoiceButton).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await cartPage.clickDownloadInvoiceButton();
    const download = await downloadPromise;
    await download.saveAs(testInfo.outputPath(download.suggestedFilename()));
    expect(download.suggestedFilename()).toContain('invoice');

    await cartPage.clickContinueButton();
    await loginPage.clickDeleteAccountButton();
    await expect(loginPage.accountDeletedMessage).toBeVisible();
});

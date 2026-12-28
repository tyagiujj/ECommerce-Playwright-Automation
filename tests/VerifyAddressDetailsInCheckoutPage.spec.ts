import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify Address Details In Checkout Page", async ({ page, cartPage, homePage, loginPage, productPage, registerPage }) => {
    // Long end-to-end flow (sign-up + several pages): give it 3x the default timeout.
    test.slow();
    const username = RandomDataUtil.getFullName();
    const emailAddress = RandomDataUtil.getEmail();
    const password = 'Password123!';
    const firstName = 'John';
    const lastName = 'Doe';
    const company = 'Automation Labs';
    const address1 = '123 Main Street';
    const address2 = 'Apt 4B';
    const state = 'California';
    const city = 'Los Angeles';
    const zipCode = '90001';
    const mobileNumber = '1234567890';

    await homePage.clickOnSignupLoginButton();
    await homePage.enterName(username);
    await homePage.enterEmail(emailAddress);
    await homePage.clickOnSignupButton();

    await registerPage.clickMrTitleRadioButton();
    await registerPage.enterPassword(password);
    await registerPage.selectDOBDay('10');
    await registerPage.selectDOBMonth('March');
    await registerPage.selectDOBYear('1990');
    await registerPage.enterFirstName(firstName);
    await registerPage.enterLastName(lastName);
    await registerPage.enterCompany(company);
    await registerPage.enterAddress1(address1);
    await registerPage.enterAddress2(address2);
    await registerPage.selectCountry('United States');
    await registerPage.enterState(state);
    await registerPage.enterCity(city);
    await registerPage.enterZipCode(zipCode);
    await registerPage.enterMobileNumber(mobileNumber);
    await registerPage.clickCreateAccountButton();
    await registerPage.clickContinueButton();

    await productPage.hoverOnFirstProduct();
    await productPage.clickFirstProductAddToCartButton();
    await productPage.clickOnContinueShoppingButton();
    await homePage.clickOnCartButton();
    await cartPage.clickOnProceedToCheckoutButton();

    await expect(cartPage.addressDetailsHeading).toBeVisible();
    await expect(cartPage.deliveryAddress).toContainText(firstName);
    await expect(cartPage.deliveryAddress).toContainText(lastName);
    await expect(cartPage.deliveryAddress).toContainText(company);
    await expect(cartPage.deliveryAddress).toContainText(address1);
    await expect(cartPage.deliveryAddress).toContainText(address2);
    await expect(cartPage.deliveryAddress).toContainText(state);
    await expect(cartPage.deliveryAddress).toContainText(city);
    await expect(cartPage.deliveryAddress).toContainText(zipCode);
    await expect(cartPage.deliveryAddress).toContainText(mobileNumber);

    await expect(cartPage.billingAddress).toContainText(firstName);
    await expect(cartPage.billingAddress).toContainText(lastName);
    await expect(cartPage.billingAddress).toContainText(company);
    await expect(cartPage.billingAddress).toContainText(address1);
    await expect(cartPage.billingAddress).toContainText(address2);
    await expect(cartPage.billingAddress).toContainText(state);
    await expect(cartPage.billingAddress).toContainText(city);
    await expect(cartPage.billingAddress).toContainText(zipCode);
    await expect(cartPage.billingAddress).toContainText(mobileNumber);

    await loginPage.clickDeleteAccountButton();
    await expect(loginPage.accountDeletedMessage).toBeVisible();
});

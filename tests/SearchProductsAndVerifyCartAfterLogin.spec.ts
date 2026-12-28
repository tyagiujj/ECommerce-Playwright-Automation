import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Search Products and Verify Cart After Login", async ({ page, homePage, loginPage, productPage, registerPage }) => {
    // Long end-to-end flow (sign-up + several pages): give it 3x the default timeout.
    test.slow();
    const username = RandomDataUtil.getFullName();
    const emailAddress = RandomDataUtil.getEmail();
    const password = 'Password123!';

    await homePage.clickOnSignupLoginButton();
    await homePage.enterName(username);
    await homePage.enterEmail(emailAddress);
    await homePage.clickOnSignupButton();

    await registerPage.clickMrTitleRadioButton();
    await registerPage.enterPassword(password);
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
    await loginPage.logout();

    await homePage.clickOnProductButton();
    await expect(productPage.allProductText).toBeVisible();

    await productPage.searchProduct('Dress');
    await expect(productPage.searchedProductText).toBeVisible();
    expect(await (productPage.searchedProductsList).count()).toBeGreaterThan(0);

    await productPage.addFirstSearchedProductToCart();
    await productPage.clickOnViewCartButton();
    expect(await (productPage.cartProducts).count()).toBeGreaterThan(0);

    await homePage.clickOnSignupLoginButton();
    await homePage.enterLoginEmail(emailAddress);
    await homePage.enterLoginPassword(password);
    await homePage.clickOnLoginButton();

    await homePage.clickOnCartButton();
    expect(await (productPage.cartProducts).count()).toBeGreaterThan(0);

    await loginPage.clickDeleteAccountButton();
    await expect(loginPage.accountDeletedMessage).toBeVisible();
});

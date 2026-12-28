import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Place Order Register while Checkout", async ({ page, homePage, productPage, cartPage, loginPage, registerPage }) => {
    // Long end-to-end flow (sign-up + several pages): give it 3x the default timeout.
    test.slow();
    const emailAddress = RandomDataUtil.getEmail();
    const password = 'Password123!';

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Hover on first product
    await productPage.hoverOnFirstProduct();

    // Click Add To Cart of first product
    await productPage.clickFirstProductAddToCartButton();

    // Click Continue Shopping
    await productPage.clickOnContinueShoppingButton();

    // Click on Cart Button
    await homePage.clickOnCartButton();

    // Click on Proceed to Checkout Button
    await cartPage.clickOnProceedToCheckoutButton();

    // Click on Register and Login Link
    await cartPage.clickOnRegisterAndLoginLink();

    // . Fill all details in Signup and create account
    // Pre-step: Create account first
    await expect(homePage.homepageLogo).toBeVisible();
    await homePage.clickOnSignupLoginButton();
    await homePage.enterName(RandomDataUtil.getFullName());
    await homePage.enterEmail(emailAddress);
    await homePage.clickOnSignupButton();

    await registerPage.clickMrTitleRadioButton();
    await registerPage.enterPassword(password);
    await registerPage.selectDOBDay('10');
    await registerPage.selectDOBMonth('March');
    await registerPage.selectDOBYear('1990');
    await registerPage.enterFirstName('John');
    await registerPage.enterLastName('Doe');
    await registerPage.enterCompany('TestCorp');
    await registerPage.enterAddress1('123 Main Street');
    await registerPage.selectCountry('United States');
    await registerPage.enterState('CA');
    await registerPage.enterCity('San Francisco');
    await registerPage.enterZipCode('94102');
    await registerPage.enterMobileNumber('9876543210');
    await registerPage.clickCreateAccountButton();
    await page.waitForTimeout(1000);
    await registerPage.clickContinueButton();
    await page.waitForTimeout(1000);

    // Logout before login test
    await loginPage.logout();
    await page.waitForTimeout(1000);

    // 3. Verify the home page is visible successfully
    await expect(homePage.homepageLogo).toBeVisible();

    // 4. Click on 'Signup / Login' button
    await homePage.clickOnSignupLoginButton();

    // 5. Verify 'Login to your account' is visible
    await expect(homePage.loginToYourAccountText).toBeVisible();

    // 6. Enter the registered email address and password
    await homePage.enterLoginEmail(emailAddress);
    await homePage.enterLoginPassword(password);

    // 7. Click the Login button
    await expect(homePage.loginButton).toBeVisible();
    await expect(homePage.loginButton).toBeEnabled();
    await homePage.clickOnLoginButton();

    // Click on Cart Button
    await homePage.clickOnCartButton();

    // Click on Proceed to Checkout Button
    await cartPage.clickOnProceedToCheckoutButton();

    // Verify Address Details
    await expect(cartPage.addressDetailsHeading).toBeVisible();
    await expect(cartPage.deliveryAddress).toBeVisible();
    await expect(cartPage.billingAddress).toBeVisible();

    // Verify Review Your Order
    await expect(cartPage.reviewYourOrderHeading).toBeVisible();
    await expect(cartPage.orderTable).toBeVisible();

    // Verify Products are displayed
    await cartPage.verifyProductsPresentInOrder();

    // Verify Comment Box
    await expect(cartPage.commentTextArea).toBeVisible();

    // Enter Comment
    await cartPage.enterComment(
        "Please deliver the order carefully. This order is created through Playwright automation."
    );

    // Verify Place Order Button
    await expect(cartPage.placeOrderButton).toBeVisible();
    await expect(cartPage.placeOrderButton).toBeEnabled();

    // Click Place Order
    await cartPage.clickPlaceOrderButton();

    // Enter the Name on Card
    await cartPage.enterNameOnCard("John Doe");

    // Enter the Card Number
    await cartPage.enterCardNumber("4111 1111 1111 1111");

    // Enter the CVV Number
    await cartPage.enterCVVNumber("123");

    // Enter the Expiration Month
    await cartPage.enterExpirationMonth("12");

    // Enter the Expiration Year
    await cartPage.enterExpirationYear("2035");

    // Click Pay and Confirm Order
    await cartPage.clickPayAndConfirmOrderButton();

    await expect(cartPage.orderSuccessMessage).toBeVisible({ timeout: 15000 });

    //  Click the 'Delete Account' button
    await expect(loginPage.deleteAccountButton).toBeVisible();
    await loginPage.clickDeleteAccountButton();

    // Verify 'ACCOUNT DELETED!' is visible
    await expect(loginPage.accountDeletedMessage).toBeVisible();

    // Click the 'Continue' button
    await registerPage.clickContinueButton();
});
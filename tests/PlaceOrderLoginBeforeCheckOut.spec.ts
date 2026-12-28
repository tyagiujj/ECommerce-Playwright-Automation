import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Place Order Login before Checkout", async ({ page, homePage, productPage, cartPage, loginPage, registerPage, testConfig }) => {
    const username = RandomDataUtil.getFullName();
    const emailAddress = RandomDataUtil.getEmail();
    const password = 'Password123!';

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Click on Signup / Login button
    await homePage.clickOnSignupLoginButton();

    // Fill all details in Signup and create account
    await expect(homePage.newUserSignupText).toBeVisible();
    await homePage.enterLoginEmail(testConfig.emailaddress);
    await homePage.enterLoginPassword(testConfig.password);
    await homePage.clickOnLoginButton();

    // Verify 'Logged in as username' is visible
    await expect(loginPage.loggedInUsernameText).toBeVisible({ timeout: 10000 });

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

    // Verify Address Details
    await expect(cartPage.addressDetailsHeading).toBeVisible();
    await expect(cartPage.deliveryAddress).toBeVisible();
    await expect(cartPage.billingAddress).toBeVisible();

    // Verify Review Your Order
    await expect(cartPage.reviewYourOrderHeading).toBeVisible();
    await expect(cartPage.orderTable).toBeVisible();

    // Verify Products are displayed
    await cartPage.verifyProductsPresentInOrder();

    // Enter Comment
    await expect(cartPage.commentTextArea).toBeVisible();
    await cartPage.enterComment(
        "Please deliver the order carefully. This order is created through Playwright automation."
    );

    // Click Place Order
    await expect(cartPage.placeOrderButton).toBeVisible();
    await expect(cartPage.placeOrderButton).toBeEnabled();
    await cartPage.clickPlaceOrderButton();

    // Enter payment details
    await cartPage.enterNameOnCard("John Doe");
    await cartPage.enterCardNumber("4111 1111 1111 1111");
    await cartPage.enterCVVNumber("123");
    await cartPage.enterExpirationMonth("12");
    await cartPage.enterExpirationYear("2035");

    // Click Pay and Confirm Order
    await cartPage.clickPayAndConfirmOrderButton();

    // Verify success message
    await expect(cartPage.orderSuccessMessage).toBeVisible({ timeout: 15000 });


});

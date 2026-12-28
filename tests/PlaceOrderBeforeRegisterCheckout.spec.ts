import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Place Order Register before Checkout", async ({ page, homePage, productPage, cartPage, loginPage, registerPage }) => {
    // Long end-to-end flow (sign-up + several pages): give it 3x the default timeout.
    test.slow();
    const username = RandomDataUtil.getFullName();
    const emailAddress = RandomDataUtil.getEmail();
    const password = 'Password123!';

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Click on Signup / Login button
    await homePage.clickOnSignupLoginButton();

    // Fill all details in Signup and create account
    await expect(homePage.newUserSignupText).toBeVisible();
    await homePage.enterName(username);
    await homePage.enterEmail(emailAddress);
    await homePage.clickOnSignupButton();

    await expect(registerPage.enterAccountInformationText).toBeVisible();
    await registerPage.clickMrTitleRadioButton();
    await registerPage.enterPassword(password);
    await registerPage.selectDOBDay('10');
    await registerPage.selectDOBMonth('March');
    await registerPage.selectDOBYear('1990');
    await registerPage.clickNewsLetterCheckBox();
    await registerPage.clickSpecialOffersCheckBox();
    await registerPage.enterFirstName('John');
    await registerPage.enterLastName('Doe');
    await registerPage.enterCompany('TestCorp');
    await registerPage.enterAddress1('123 Main Street');
    await registerPage.enterAddress2('Apt 4B');
    await registerPage.selectCountry('United States');
    await registerPage.enterState('CA');
    await registerPage.enterCity('San Francisco');
    await registerPage.enterZipCode('94102');
    await registerPage.enterMobileNumber('9876543210');
    await registerPage.clickCreateAccountButton();

    // Verify Account Created and click Continue button
    await expect(registerPage.accountCreatedText).toBeVisible();
    await registerPage.clickContinueButton();

    // Verify Logged in as username
    await expect(registerPage.loggedInAsText).toBeVisible();
    await expect(registerPage.loggedInAsText).toContainText(username);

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

    // Click Delete Account
    await expect(loginPage.deleteAccountButton).toBeVisible();
    await loginPage.clickDeleteAccountButton();

    // Verify Account Deleted and click Continue button
    await expect(loginPage.accountDeletedMessage).toBeVisible();
    await registerPage.clickContinueButton();
});

import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    // Launch the application
    await page.goto('/');
});

test("Verify the Registration functionality with existing email", async ({ page, homePage, registerPage, testConfig }) => {

    // 1. Verify that the home page is visible successfully
    await expect(homePage.homepageLogo).toBeVisible();

    // 2. Click on the 'Signup / Login' button
    await homePage.clickOnSignupLoginButton();

    // 3. Verify that 'New User Signup!' is visible
    await expect(homePage.newUserSignupText).toBeVisible();

    // 4. Enter the existing user name
    await homePage.enterName("Ujjwal");

    // 5. Enter the already registered email address
    await homePage.enterEmail(testConfig.emailaddress);

    // 6. Verify the Signup button is visible and enabled
    await expect(homePage.signupButton).toBeVisible();
    await expect(homePage.signupButton).toBeEnabled();

    // 7. Click on the Signup button
    await homePage.clickOnSignupButton();

    // 8. Verify that the 'Email Address already exists!' error message is displayed
    await expect(registerPage.emailAlreadyExistsText).toBeVisible();

    // 9. Verify the error message text
    await expect(registerPage.emailAlreadyExistsText).toHaveText('Email Address already exist!');

});
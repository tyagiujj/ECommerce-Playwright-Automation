import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    // Launch the application
    await page.goto('/');
});

test("Verify the logout functionality", async ({ page, homePage, loginPage, testConfig }) => {

    // 1. Verify that home page is visible successfully
    await expect(homePage.homepageLogo).toBeVisible();

    // 2. Click on 'Signup / Login' button
    await homePage.clickOnSignupLoginButton();

    // 3. Verify 'Login to your account' is visible
    await expect(homePage.loginToYourAccountText).toBeVisible();

    // 4. Enter the registered email address
    await homePage.enterLoginEmail(testConfig.emailaddress);

    // 5. Enter the registered password
    await homePage.enterLoginPassword(testConfig.password);

    // 6. Verify Login button is visible and enabled
    await expect(homePage.loginButton).toBeVisible();
    await expect(homePage.loginButton).toBeEnabled();

    // 7. Click on Login button
    await homePage.clickOnLoginButton();

    // Wait for login to complete
    await page.waitForTimeout(2000);

    // 8. Verify 'Logged in as username' is visible
    await expect(loginPage.loggedInUsernameText).toBeVisible({ timeout: 10000 });

    // 9. Verify Logout button is visible and enabled
    await expect(loginPage.logoutButton).toBeVisible();
    await expect(loginPage.logoutButton).toBeEnabled();

    // 10. Click on Logout button
    await loginPage.clickLogoutButton();

    // Wait for logout navigation
    await page.waitForTimeout(2000);

    // 11. Verify user is redirected to the Login page
    await expect(page).toHaveURL('/login');

});
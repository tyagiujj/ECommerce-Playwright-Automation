import{test,expect} from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({page})=>{
    await page.goto('/');
});

test("Verify the login functionality with correct email and password", async({page,homePage,loginPage,registerPage})=>{
    // Long end-to-end flow (sign-up + several pages): give it 3x the default timeout.
    test.slow();
    const emailAddress = RandomDataUtil.getEmail();
    const password = 'Password123!';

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
    await page.waitForTimeout(2000);
    
    // 8. Verify 'Logged in as username' is visible
    await expect(loginPage.loggedInUsernameText).toBeVisible({ timeout: 10000 });
    
    // 9. Click the 'Delete Account' button
    await expect(loginPage.deleteAccountButton).toBeVisible();
    await loginPage.clickDeleteAccountButton();
    
    // 10. Verify 'ACCOUNT DELETED!' is visible
    await expect(loginPage.accountDeletedMessage).toBeVisible();
})
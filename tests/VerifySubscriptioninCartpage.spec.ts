import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify Subscription in Cart page", async ({ page, homePage, commonActions, testConfig }) => {

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Click on Cart button
    await homePage.clickOnCartButton();

    // Scroll to Subscription section
    await commonActions.scrollToElement(homePage.subscriptionText);

    // Verify Subscription heading is visible
    await expect(homePage.subscriptionText).toBeVisible();

    // Enter the Email address for subscription
    await homePage.enterSubscriptionEmail(testConfig.emailaddress);

    // Click on Subscribe button
    await homePage.clickOnSubscriptionArrowButton();

    // Verify Subscription success message is visible
    await expect(homePage.subscriptionSuccessMessage).toBeVisible();

});
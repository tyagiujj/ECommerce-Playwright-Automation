import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify Scroll Up Using Arrow Button And Scroll Down", async ({ page, homePage }) => {
    await expect(homePage.homepageLogo).toBeVisible();

    await homePage.scrollToBottom();
    await expect(homePage.subscriptionText).toBeVisible();

    await homePage.clickScrollUpButton();
    await expect(homePage.fullFledgedPracticeText).toBeVisible();
});

import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    

    // Launch the application
    await page.goto('/');
});

test("Verify Test Case Page", async ({ page ,homePage,testCasesPage})=>{

    // Verify that the home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Verify that the Test Cases link is visible
    await expect(testCasesPage.testCasesLink).toBeVisible();

    // Click on the Test Cases link
    await testCasesPage.clickOnTestCasesLink();

    // Verify that the Test Cases page heading is visible
    await expect(testCasesPage.testCasesText).toBeVisible();

    // Verify that the page heading text is 'Test Cases'
    await expect(testCasesPage.testCasesText).toHaveText("Test Cases");

    // Verify that the user is navigated to the Test Cases page
    await expect(page).toHaveURL('/test_cases');
});
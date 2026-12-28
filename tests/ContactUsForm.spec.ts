import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify the functionality of contact Us Form", async ({ page, homePage, contactUsPage }) => {

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Verify Contact Us link
    await expect(contactUsPage.contactUsLink).toBeVisible();
    await expect(contactUsPage.contactUsLink).toBeEnabled();

    // Click Contact Us
    await contactUsPage.clickOnContactUsLink();

    // Verify Get In Touch text
    await expect(contactUsPage.getInTouchText).toBeVisible();

    // Enter Name
    await contactUsPage.enterName(RandomDataUtil.getFullName());

    // Enter Email
    await contactUsPage.enterEmail(RandomDataUtil.getEmail());

    // Enter Subject
    await contactUsPage.enterSubject("Automation Testing");

    // Enter Message
    await contactUsPage.enterMessage("This is an automated message using Playwright.");

    // Upload File
    await contactUsPage.uploadFile("./testData/sample.pdf");

    await page.waitForTimeout(2000);

    // Handle JavaScript Alert
    page.once('dialog', async (dialog) => {
        console.log(dialog.message());
        await dialog.accept(); // Click OK
    });

    // Click Submit Button
    await contactUsPage.clickOnSubmitButton();

    await page.waitForTimeout(2000);

    // Verify Success Message
    await expect(contactUsPage.successMessage).toBeVisible();

    //Click on Home Button
    await contactUsPage.clickOnHomePageButton();

    //verify that landed to home page successfully
    await expect(page).toHaveURL('/');

});
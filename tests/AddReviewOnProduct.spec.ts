import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Add Review On Product", async ({ page, homePage, productPage }) => {
    await expect(homePage.homepageLogo).toBeVisible();

    await homePage.clickOnProductButton();
    await expect(productPage.allProductText).toBeVisible();

    await productPage.clickViewProductFirstButton();
    await expect(productPage.productName).toBeVisible();

    await productPage.enterReviewName(RandomDataUtil.getFullName());
    await productPage.enterReviewEmail(RandomDataUtil.getEmail());
    await productPage.enterReviewMessage('This product review is submitted through Playwright automation.');
    await productPage.clickReviewSubmitButton();

    await expect(productPage.reviewSuccessMessage).toBeVisible();
});

import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Add To Cart From Recommended Items", async ({ page, homePage, productPage }) => {
    await expect(homePage.homepageLogo).toBeVisible();

    await homePage.scrollToBottom();
    await expect(homePage.recommendedItemsText).toBeVisible();

    await homePage.clickRecommendedAddToCartButton();
    await productPage.clickOnViewCartButton();

    expect(await (productPage.cartProducts).count()).toBeGreaterThan(0);
});

import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify Search Product", async ({ page, homePage, productPage }) => {

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Click on Product button
    await homePage.clickOnProductButton();

    // Verify Product page is visible
    await expect(productPage.allProductText).toBeVisible();

    // Enter the Product name and Search the product
    await productPage.searchProduct("Dress");

    // Verify Searched Product page is visible
    await expect(productPage.searchedProductText).toBeVisible();

    // Verify searched products list is displayed
    const searchedProducts = productPage.searchedProductsList;
    expect(await searchedProducts.count()).toBeGreaterThan(0);

    // Verify all searched products are visible
    await productPage.verifyAllSearchedProductsAreVisible();

});
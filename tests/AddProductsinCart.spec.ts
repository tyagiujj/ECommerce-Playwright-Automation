import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify Add Product in Cart", async ({ page, homePage, productPage }) => {

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Click on Product button
    await homePage.clickOnProductButton();

    // Verify Product page is visible
    await expect(productPage.allProductText).toBeVisible();

    // Hover on first product
    await productPage.hoverOnFirstProduct();

    // Click Add To Cart of first product
    await productPage.clickFirstProductAddToCartButton();

    // Click Continue Shopping
    await productPage.clickOnContinueShoppingButton();

    // Hover on second product
    await productPage.hoverOnSecondProduct();

    // Click Add To Cart of second product
    await productPage.clickSecondProductAddToCartButton();

    //Click on View Cart Button
    await productPage.clickOnViewCartButton();

    // Verify Products Added in Cart
    await productPage.verifyProductsAddedInCart();

    await page.waitForTimeout(5000);

});
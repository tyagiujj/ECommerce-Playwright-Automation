import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify Product quantity in Cart", async ({ page, homePage, productPage }) => {

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Click View Product
    await productPage.clickViewProductFirstButton();

    // Verify Quantity field is visible
    await expect(productPage.productQuantityField).toBeVisible();

    // Enter Quantity
    await productPage.enterProductQuantity("4");

    // Verify Add To Cart button
    await expect(productPage.productDetailsAddToCartButton).toBeVisible();
    await expect(productPage.productDetailsAddToCartButton).toBeEnabled();

    // Click Add To Cart
    await productPage.clickProductDetailsAddToCartButton();

    // Click View Cart
    await productPage.clickOnViewCartButton();

    // Get final quantity from Cart
  const finalQuantity = await productPage.getFirstProductCartQuantity();

console.log(`Final Quantity in Cart : ${finalQuantity}`);

// Verify quantity is at least entered quantity
expect(finalQuantity).toBeGreaterThanOrEqual(4);

    await page.waitForTimeout(5000);
});
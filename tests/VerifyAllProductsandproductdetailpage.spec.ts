import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify All Products and product detail page", async ({ page, homePage, productPage }) => {

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Click on Product button
    await homePage.clickOnProductButton();

    // Verify Product page is visible
    await expect(productPage.allProductText).toBeVisible();

    // Verify Product list is displayed
    const products = productPage.productList;

    expect(await products.count()).toBeGreaterThan(0);
    await expect(products.first()).toBeVisible();

    // Print all product names
    await productPage.printAllProductNames();

    // Store all product names in a List
    const productNames = await productPage.getAllProductNames();

    console.log("\n===== Product Names Using List =====");

    productNames.forEach((product, index) => {
        console.log(`${index + 1}. ${product}`);
    });

    // Click on the first product
    await productPage.clickViewProductFirstButton();

    // Verify Product Details page
    await expect(productPage.productName).toBeVisible();
    await expect(productPage.category).toBeVisible();
    await expect(productPage.price).toBeVisible();
    await expect(productPage.availability).toBeVisible();
    await expect(productPage.condition).toBeVisible();
    await expect(productPage.brand).toBeVisible();

});
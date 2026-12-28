import { test , expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify View and Cart Brand Products", async ({ page, homePage, productPage, categoryPage }) => {

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Click on Product button
    await homePage.clickOnProductButton();

    // Verify brands are visible on left side bar
    await expect(categoryPage.brandsText).toBeVisible();
    expect(await (categoryPage.brandLinks).count()).toBeGreaterThan(0);

    // Click on any brand name
    await categoryPage.clickOnBrandName('Polo');

    // Verify user is navigated to brand page and brand products are displayed
    await expect(page).toHaveURL(/\/brand_products\/Polo/);
    await expect(await categoryPage.getBrandProductsText('Polo')).toBeVisible();
    expect(await (productPage.productList).count()).toBeGreaterThan(0);

    // Click on any other brand name
    await categoryPage.clickOnBrandName('H&M');

    // Verify user is navigated to other brand page and products are displayed
    await expect(page).toHaveURL(/\/brand_products\/H&M/);
    await expect(await categoryPage.getBrandProductsText('H&M')).toBeVisible();
    expect(await (productPage.productList).count()).toBeGreaterThan(0);
});

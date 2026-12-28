import { test , expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("View Category Products", async ({ page, homePage, productPage, categoryPage }) => {

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Verify category text is visible
    await expect(categoryPage.categoryText).toBeVisible();

    // Click on Women category
    await categoryPage.clickOnWomenCategory();

    // Click on Dress category
    await categoryPage.clickOnDressCategory();

    // Verify Women Dress Products page is displayed
    await expect(categoryPage.womenDressProductsText).toBeVisible();

    // Click on Men category
    await categoryPage.clickOnMenCategory();

    // Click on Tshirts category
    await categoryPage.clickOnTshirtsCategory();

    // Verify Men Tshirts Products page is displayed
    await expect(categoryPage.menTshirtsProductsText).toBeVisible();

});

import { test, expect } from '@fixtures/baseTest';

import { RandomDataUtil } from '@config/rondomDataGenerator';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Remove Products From Cart", async ({ page, homePage, productPage, cartPage, loginPage, registerPage }) => {
    const emailAddress = RandomDataUtil.getEmail();
    const password = 'Password123!';

    // Verify home page is visible
    await expect(homePage.homepageLogo).toBeVisible();

    // Hover on first product
    await productPage.hoverOnFirstProduct();

    // Click Add To Cart of first product
    await productPage.clickFirstProductAddToCartButton();

    // Click Continue Shopping
    await productPage.clickOnContinueShoppingButton();

    // Click on Cart Button
    await homePage.clickOnCartButton();

    // Click on X remove button of first product
    await cartPage.clickRemoveProductButton();

    //  Verify that product is removed from the cart
    await expect(cartPage.cartIsEmptyMessage).toBeVisible();
    await expect(cartPage.cartIsEmptyMessage).toContainText('Cart is empty! Click here to buy products.');

});
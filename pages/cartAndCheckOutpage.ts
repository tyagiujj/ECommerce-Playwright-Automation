import { Page, Locator } from '@playwright/test';

export class CartAndCheckOutPage {
    private readonly page: Page;
    private readonly proceedToCheckoutButton: Locator;
    private readonly registerAndLoginLink: Locator;
    readonly addressDetailsHeading: Locator;
    readonly deliveryAddress: Locator;
    readonly billingAddress: Locator;
    readonly reviewYourOrderHeading: Locator;
    readonly orderTable: Locator;
    private readonly orderProducts: Locator;
    readonly commentTextArea: Locator;
    readonly placeOrderButton: Locator;
    private readonly nameOnCard: Locator;
    private readonly cardNumber: Locator;
    private readonly cvvNumber: Locator;
    private readonly expirationMonthField: Locator;
    private readonly expirationYearField: Locator;
    private readonly payAndConfirmOrderButton: Locator;
    readonly orderSuccessMessage: Locator;
    private readonly removeProductButton: Locator;
    readonly cartIsEmptyMessage: Locator;
    readonly cartProducts: Locator;
    readonly downloadInvoiceButton: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.proceedToCheckoutButton = page.getByText('Proceed To Checkout', { exact: true });
        this.registerAndLoginLink = page.getByText('Register / Login', { exact: true });

        // Checkout Page
        this.addressDetailsHeading = page.getByRole('heading', { name: 'Address Details' });
        this.deliveryAddress = page.locator("#address_delivery");
        this.billingAddress = page.locator("#address_invoice");
        this.reviewYourOrderHeading = page.getByRole('heading', { name: 'Review Your Order' });
        this.orderTable = page.locator("#cart_info table");
        this.orderProducts = page.locator("#cart_info tbody tr[id^='product-']");
        this.commentTextArea = page.locator("textarea[name='message']");
        this.placeOrderButton = page.locator("a.check_out[href='/payment']");

        // Name on Card
        this.nameOnCard = page.locator("//input[@name='name_on_card']");

        // Card Number
        this.cardNumber = page.locator('[name="card_number"]');

        // CVV Number
        this.cvvNumber = page.getByRole('textbox', { name: 'ex. 311' });

        // Expiration Month
        this.expirationMonthField = page.getByRole('textbox', { name: 'MM' });

        // Expiration Year
        this.expirationYearField = page.getByRole('textbox', { name: 'YYYY' });

        // Pay and Confirm Order Button
        this.payAndConfirmOrderButton = page.getByRole('button', { name: 'Pay and Confirm Order' });

        // Order Success Message
        this.orderSuccessMessage = page.locator('[data-qa="order-placed"]');

        // Remove Product Button
       this.removeProductButton = page.locator("a.cart_quantity_delete");

        // Cart is Empty Message
        this.cartIsEmptyMessage = page.locator('#empty_cart p');
        this.cartProducts = page.locator("#cart_info_table tbody tr");
        this.downloadInvoiceButton = page.getByRole('link', { name: 'Download Invoice' });
        this.continueButton = page.getByRole('link', { name: 'Continue' });
    }

    async clickOnProceedToCheckoutButton() {
        await this.proceedToCheckoutButton.click();
    }

    async clickOnRegisterAndLoginLink() {
        await this.registerAndLoginLink.click();
    }

    // Verify Address Details Heading

    // Verify Delivery Address

    // Verify Billing Address

    // Verify Review Your Order Heading

    // Verify Order Table

    // Verify Products exist in Order
    async verifyProductsPresentInOrder(): Promise<void> {
        const count = await this.orderProducts.count();

        if (count === 0) {
            throw new Error("No products found in Review Your Order section.");
        }

        console.log(`Products found in Review Order : ${count}`);

        for (let i = 0; i < count; i++) {
            await this.orderProducts.nth(i).scrollIntoViewIfNeeded();
            await this.orderProducts.nth(i).waitFor({ state: "visible" });

            const productName = await this.orderProducts
                .nth(i)
                .locator(".cart_description h4")
                .textContent();

            console.log(`Product ${i + 1}: ${productName?.trim()}`);
        }
    }

    // Get Comment Text Area

    // Enter Comment
    async enterComment(comment: string): Promise<void> {
        await this.commentTextArea.fill(comment);
    }

    // Get Place Order Button

    // Click Place Order
    async clickPlaceOrderButton(): Promise<void> {
        await this.placeOrderButton.click();
    }

    async enterNameOnCard(name: string): Promise<void> {
        await this.nameOnCard.fill(name);
    }

    async enterCardNumber(cardNumber: string): Promise<void> {
        await this.cardNumber.fill(cardNumber);
    }

    async enterCVVNumber(cvvNumber: string): Promise<void> {
        await this.cvvNumber.fill(cvvNumber);
    }

    async enterExpirationMonth(expirationMonth: string): Promise<void> {
        await this.expirationMonthField.fill(expirationMonth);
    }

    async enterExpirationYear(expirationYear: string): Promise<void> {
        await this.expirationYearField.fill(expirationYear);
    }

    async clickPayAndConfirmOrderButton(): Promise<void> {
        await this.payAndConfirmOrderButton.waitFor({
            state: "visible"
        });

        await this.payAndConfirmOrderButton.click();

        await this.page.waitForLoadState("domcontentloaded");
    }

    async clickRemoveProductButton(): Promise<void> {
        await this.removeProductButton.click();
        await this.cartIsEmptyMessage.waitFor({ state: "visible" });
    }

    async clickDownloadInvoiceButton(): Promise<void> {
        await this.downloadInvoiceButton.click();
    }

    async clickContinueButton(): Promise<void> {
        await this.continueButton.click();
    }
}

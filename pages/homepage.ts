import { Page, Locator } from "@playwright/test";

export class HomePage {
    private readonly page: Page;
    private readonly signupLoginButton: Locator;
    readonly homepageLogo: Locator;
    readonly newUserSignupText: Locator;
    private readonly nameInputField: Locator;
    private readonly emailInputField: Locator;
    readonly signupButton: Locator;
    readonly loginToYourAccountText: Locator;
    private readonly loginemailField: Locator;
    private readonly loginpasswordField: Locator;
    readonly loginButton: Locator;
    private readonly productButton: Locator;
    readonly subscriptionText: Locator;
    private readonly subscriptionEmailField: Locator;
    private readonly subscriptionArrowButton: Locator;
    readonly subscriptionSuccessMessage: Locator;
    private readonly cartButton : Locator;
    readonly recommendedItemsText: Locator;
    private readonly recommendedAddToCartButton: Locator;
    private readonly scrollUpButton: Locator;
    readonly fullFledgedPracticeText: Locator;

    constructor(page: Page) {
        this.page = page;
        this.signupLoginButton = page.getByRole('link', { name: 'Signup / Login' });
        this.homepageLogo = page.getByRole('link', { name: 'Home' });
        this.newUserSignupText = page.getByRole('heading', { name: 'New User Signup!' });
        this.nameInputField = page.getByPlaceholder('Name');
        this.emailInputField = page.locator("//input[@data-qa='signup-email']");
        this.signupButton = page.getByRole('button', { name: 'Signup' });
        this.loginToYourAccountText = page.getByRole('heading', { name: 'Login to your account' });
        this.loginemailField = page.locator('form').locator('input').nth(1);
        this.loginpasswordField = page.getByRole('textbox', { name: 'Password' });
        this.loginButton = page.getByRole('button', { name: 'Login' });
        this.productButton = page.locator('a[href="/products"]');
        this.subscriptionText = page.getByRole('heading', { name: 'Subscription' });
        this.subscriptionEmailField =page.getByRole('textbox', { name: 'Your email address' });
        this.subscriptionArrowButton = page.locator('#subscribe');
        this.subscriptionSuccessMessage = page.getByText('You have been successfully subscribed!');
        this.cartButton = page.getByText('Cart', { exact: true });
        this.recommendedItemsText = page.getByRole('heading', { name: 'recommended items' });
        this.recommendedAddToCartButton = page.locator('#recommended-item-carousel .add-to-cart').first();
        this.scrollUpButton = page.locator('#scrollUp');
        this.fullFledgedPracticeText = page.locator('#slider-carousel .item.active h2');
    }

    async clickOnSignupLoginButton() {
        await this.signupLoginButton.click();
    }

    async enterName(name: string) {
        await this.nameInputField.fill(name);
    }

    async enterEmail(email: string) {
        await this.emailInputField.fill(email);
    }

    async clickOnSignupButton() {
        await this.signupButton.click();
    }

    async enterLoginEmail(email: string) {
        await this.loginemailField.fill(email);
    }

    async enterLoginPassword(password: string) {
        await this.loginpasswordField.fill(password);
    }

    async clickOnLoginButton() {
        await this.loginButton.click();
    }

    async clickOnProductButton() {
        await this.productButton.click();
        await this.page.waitForLoadState('domcontentloaded');

        if (!this.page.url().includes('/products')) {
            await this.page.goto('/products');
        }
    }

    async enterSubscriptionEmail(email:string){
        await this.subscriptionEmailField.fill(email);
    }

    async clickOnSubscriptionArrowButton(){
        await this.subscriptionArrowButton.click();
    }
    async clickOnCartButton(){
        await this.cartButton.click();
        // Wait for the cart page "load" event, so cart.js has attached its click handlers
        await this.page.waitForURL('**/view_cart');
    }

    async clickRecommendedAddToCartButton(): Promise<void> {
        await this.recommendedAddToCartButton.click();
    }

    async scrollToBottom(): Promise<void> {
        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    }

    async clickScrollUpButton(): Promise<void> {
        await this.scrollUpButton.click();
        await this.page.waitForFunction(() => window.scrollY === 0);
    }

    async scrollToTop(): Promise<void> {
        await this.page.evaluate(() => window.scrollTo(0, 0));
        await this.page.waitForFunction(() => window.scrollY === 0);
    }
}

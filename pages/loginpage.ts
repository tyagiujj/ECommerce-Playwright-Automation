import { Page, Locator } from "@playwright/test";

export class LoginPage {
    private readonly page: Page;
    readonly loggedInUsernameText: Locator;
    readonly deleteAccountButton: Locator;
    readonly accountDeletedMessage: Locator;
    readonly incorrectCredentialsText: Locator;
    readonly logoutButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.loggedInUsernameText = page.locator('li:has-text("Logged in as") b');
        this.deleteAccountButton = page.getByRole('link', { name: 'Delete Account' });
        this.accountDeletedMessage = page.locator('b:has-text("ACCOUNT DELETED!")');
        this.incorrectCredentialsText=page.getByText('Your email or password is incorrect!', { exact: true });
        this.logoutButton=page.getByRole('link', { name: 'Logout' });
    }

    async clickDeleteAccountButton() {
        await this.deleteAccountButton.click();
    }

    async logout() {
        const logoutLink = this.page.locator('a[href*="/logout"]');
        await logoutLink.click();
    }
    async clickLogoutButton(){
        await this.logoutButton.click();
    }
}
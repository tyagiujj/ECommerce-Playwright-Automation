import{ Page , Locator } from '@playwright/test';

export class TestCasesPage{
    private readonly page : Page;
    readonly testCasesLink : Locator;
    readonly testCasesText : Locator;

    constructor(page : Page){
        this.page = page;
        this.testCasesLink = page.locator('.navbar-nav a[href="/test_cases"]');
        this.testCasesText = page.getByRole('heading', { name: 'Test Cases', exact: true });
    }

    async clickOnTestCasesLink(){
        await this.testCasesLink.click();
        await this.page.waitForURL('**/test_cases');
    }
}

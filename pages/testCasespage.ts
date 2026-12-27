import{ Page , Locator } from '@playwright/test';

export class TestCasesPage{
    private readonly page : Page;
    private readonly testCasesLink : Locator;
    private readonly testCasesText : Locator;

    constructor(page : Page){
        this.page = page;
        this.testCasesLink = page.locator('.navbar-nav a[href="/test_cases"]');
        this.testCasesText = page.getByRole('heading', { name: 'Test Cases', exact: true });
    }
    async GetTestCasesLink(){
        return  this.testCasesLink;
    }
    async ClickOnTestCasesLink(){
        await this.testCasesLink.click();
        await this.page.waitForLoadState('domcontentloaded');

        if (!this.page.url().includes('/test_cases')) {
            await this.page.goto('/test_cases');
        }
    }
    async GetTestCasesText(){
        return this.testCasesText;
    }


}

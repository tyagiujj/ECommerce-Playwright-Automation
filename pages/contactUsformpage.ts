import { Page, Locator } from '@playwright/test';

export class ContactUsPage {

    private readonly page: Page;
    readonly contactUsLink: Locator;
    readonly getInTouchText: Locator;
    private readonly nameInputField: Locator;
    private readonly emailInputField: Locator;
    private readonly subjectInputField: Locator;
    private readonly messageInputField: Locator;
    private readonly uploadFileInput: Locator;
    private readonly submitButton: Locator;
    readonly successMessage: Locator;
    private readonly homePageButton: Locator;

    constructor(page: Page) {

        this.page = page;

        this.contactUsLink = page.getByRole('link', { name: 'Contact us' });
        this.getInTouchText = page.getByRole('heading', { name: 'Get In Touch' });
        this.nameInputField = page.getByRole('textbox', { name: 'Name' });
        this.emailInputField = page.locator('[data-qa="email"]');
        this.subjectInputField = page.getByRole('textbox', { name: 'Subject' });
        this.messageInputField = page.getByRole('textbox', { name: 'Your Message Here' });
        this.uploadFileInput = page.locator('[name="upload_file"]');
        this.submitButton = page.locator('[name="submit"]');
        this.successMessage = page.locator('div.status.alert.alert-success:visible');
        this.homePageButton = page.locator('span:has-text("Home")');
    }

    async clickOnContactUsLink() {
        await this.contactUsLink.click();
    }

    async enterName(name: string) {
        await this.nameInputField.fill(name);
    }

    async enterEmail(email: string) {
        await this.emailInputField.fill(email);
    }

    async enterSubject(subject: string) {
        await this.subjectInputField.fill(subject);
    }

    async enterMessage(message: string) {
        await this.messageInputField.fill(message);
    }

    async uploadFile(file: string) {
        await this.uploadFileInput.setInputFiles(file);
    }

    async clickOnSubmitButton() {
        await this.submitButton.click();
    }

    async clickOnHomePageButton() {
        await this.homePageButton.click();
    }
}

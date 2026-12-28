import { Page, Locator } from "@playwright/test";

export class CommonActions {

    constructor(private page: Page) {}

    // Generic Scroll Method
    async scrollToElement(locator: Locator): Promise<void> {
        await locator.waitFor({ state: "visible" });
        await locator.scrollIntoViewIfNeeded();
    }

    // Scroll to Bottom
    async scrollToBottom(): Promise<void> {
        await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    }

    // Scroll to Top
    async scrollToTop(): Promise<void> {
        await this.page.evaluate(() => window.scrollTo(0, 0));
    }
}
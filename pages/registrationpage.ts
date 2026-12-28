import { Page, Locator } from '@playwright/test';

export class RegistrationPage {
    private readonly page: Page;
    readonly enterAccountInformationText: Locator;
    readonly mrTitleRadioButton: Locator;
    readonly nameTextField: Locator;
    readonly emailTextField: Locator;
    readonly passwordTextField: Locator;
    private readonly dobDay: Locator;
    private readonly dobMonth: Locator;
    private readonly dobYear: Locator;
    readonly newsLetterCheckBox: Locator;
    readonly specialOffersCheckBox: Locator;
    readonly firstNameTextField: Locator;
    readonly lastNameTextField: Locator;
    readonly companyTextField: Locator;
    readonly address1TextField: Locator;
    readonly address2TextField: Locator;
    readonly countryDropDown: Locator;
    readonly stateTextField: Locator;
    readonly cityTextField: Locator;
    readonly zipCodeTextField: Locator;
    readonly mobileNumberTextField: Locator;
    readonly createAccountButton: Locator;
    readonly accountCreatedText: Locator;
    private readonly continueButton: Locator;
    readonly loggedInAsText: Locator;
    private readonly deleteAccountButton: Locator;
    readonly emailAlreadyExistsText: Locator;

    constructor(page: Page) {
        this.page = page;
        this.enterAccountInformationText = page.locator('b:has-text("ENTER ACCOUNT INFORMATION")');
        this.mrTitleRadioButton = page.getByRole('radio', { name: 'Mr.' });
        this.nameTextField = page.locator('input[data-qa="name"]');
        this.emailTextField = page.locator('input[data-qa="email"]');
        this.passwordTextField = page.locator('input[data-qa="password"]');
        this.dobDay = page.locator('#days');
        this.dobMonth = page.locator('#months');
        this.dobYear = page.locator('#years');
        this.newsLetterCheckBox = page.getByRole('checkbox', { name: 'Sign up for our newsletter!' });
        this.specialOffersCheckBox = page.getByRole('checkbox', { name: 'Receive special offers from our partners!' });
        this.firstNameTextField = page.locator('input[data-qa="first_name"]');
        this.lastNameTextField = page.locator('input[data-qa="last_name"]');
        this.companyTextField = page.locator('input[data-qa="company"]');
        this.address1TextField = page.locator('input[data-qa="address"]');
        this.address2TextField = page.locator('input[data-qa="address2"]');
        this.countryDropDown = page.locator('select[data-qa="country"]');
        this.stateTextField = page.locator('input[data-qa="state"]');
        this.cityTextField = page.locator('input[data-qa="city"]');
        this.zipCodeTextField = page.locator('input[data-qa="zipcode"]');
        this.mobileNumberTextField = page.locator('input[data-qa="mobile_number"]');
        this.createAccountButton = page.locator('button[data-qa="create-account"]');
        this.accountCreatedText = page.getByText('Account Created!');
        this.continueButton = page.getByRole('link', { name: 'Continue' });
        this.loggedInAsText = page.getByText(/Logged in as/i);
        this.deleteAccountButton = page.getByRole('link', { name: 'Delete Account' });
        this.emailAlreadyExistsText=page.getByText('Email Address already exist!', { exact: true });
    }

    async clickMrTitleRadioButton(): Promise<void> {
        await this.mrTitleRadioButton.click();
    }

    async enterPassword(password: string): Promise<void> {
        await this.passwordTextField.fill(password);
    }

    async selectDOBDay(day: string): Promise<void> {
        await this.dobDay.selectOption(day);
    }

    async selectDOBMonth(month: string): Promise<void> {
        await this.dobMonth.selectOption(month);
    }

    async selectDOBYear(year: string): Promise<void> {
        await this.dobYear.selectOption(year);
    }

    async clickNewsLetterCheckBox(): Promise<void> {
        await this.newsLetterCheckBox.check();
    }

    async clickSpecialOffersCheckBox(): Promise<void> {
        await this.specialOffersCheckBox.check();
    }

    async enterFirstName(firstName: string): Promise<void> {
        await this.firstNameTextField.fill(firstName);
    }

    async enterLastName(lastName: string): Promise<void> {
        await this.lastNameTextField.fill(lastName);
    }

    async enterCompany(company: string): Promise<void> {
        await this.companyTextField.fill(company);
    }

    async enterAddress1(address1: string): Promise<void> {
        await this.address1TextField.fill(address1);
    }

    async enterAddress2(address2: string): Promise<void> {
        await this.address2TextField.fill(address2);
    }

    async selectCountry(country: string): Promise<void> {
        await this.countryDropDown.selectOption(country);
    }

    async enterState(state: string): Promise<void> {
        await this.stateTextField.fill(state);
    }

    async enterCity(city: string): Promise<void> {
        await this.cityTextField.fill(city);
    }

    async enterZipCode(zipCode: string): Promise<void> {
        await this.zipCodeTextField.fill(zipCode);
    }

    async enterMobileNumber(mobileNumber: string): Promise<void> {
        await this.mobileNumberTextField.fill(mobileNumber);
    }

    async clickCreateAccountButton(): Promise<void> {
        await this.createAccountButton.click();
    }

    async clickContinueButton(): Promise<void> {
        await this.continueButton.click();
    }

    async clickDeleteAccountButton(): Promise<void> {
        await this.deleteAccountButton.click();
    }
}

# 🛒 E-Commerce Automation Framework | Playwright + TypeScript

[![Playwright Tests](https://github.com/tyagiujj/ECommerce-Playwright-Automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/tyagiujj/ECommerce-Playwright-Automation/actions/workflows/playwright.yml)

A UI automation framework built with **Playwright**, **TypeScript** and the **Page Object Model (POM)** for the public e-commerce application **Automation Exercise**.

The framework is being hardened step by step towards industry standards: environment-based configuration, custom fixtures, CI with GitHub Secrets, and stable, non-flaky tests. Every change is logged with its reason in [FRAMEWORK_JOURNEY.md](FRAMEWORK_JOURNEY.md), and every concept is explained with interview questions in [INTERVIEW_PREP.md](INTERVIEW_PREP.md).

> **Last updated:** 2026-12-28 · **CI status (main):** ⚠️ red on commit e89afb8 because the site's Cloudflare bot check blocked the GitHub runner (not a test failure; the same code was green in PR #1: 25 passed, 1 flaky) · **Local, branch `feature/page-object-naming`:** 24 passed, 2 flaky long sign-up flows (different tests each run, all pass alone), 0 retries

---

# 🚀 Project Overview

This project automates complete user journeys of an e-commerce application:

- User Registration and Authentication
- Product Search and Product Details
- Shopping Cart
- Checkout, Payment and Order Placement
- Invoice Download
- Category and Brand Navigation
- Product Reviews and Recommended Products
- Subscription, Contact Us and Scroll Validations

---

# 🌐 Application Under Test

**Automation Exercise**: https://automationexercise.com/

A public e-commerce application widely used to practise manual and automation testing.

---

# 🛠 Tech Stack

| Technology | Purpose |
|------------|---------|
| Playwright Test | Test runner and browser automation |
| TypeScript (strict mode) | Programming language and type checking |
| Page Object Model | Design pattern |
| Custom fixtures | Shared test setup: ad blocking, page objects and config injected into tests |
| dotenv | Environment variables from `.env` |
| Faker | Dynamic test data |
| GitHub Actions | CI/CD |
| GitHub Secrets / Variables | Credentials and config in CI |
| HTML Report / Allure | Reporting |

---

# 📂 Project Structure

```text
AutomationExerciseProject
│
├── .github/workflows/
│   └── playwright.yml          # CI: type check, tests, report upload
│
├── config/
│   ├── testconfig.ts           # requireEnv() + TestConfig (USER_EMAIL, USER_PASSWORD from the environment)
│   └── rondomDataGenerator.ts  # Faker-based test data (unique emails)
│
├── fixtures/
│   └── baseTest.ts             # Custom test: blocks Google ads, creates every page object and testConfig
│
├── pages/                      # Page objects
│   ├── homepage.ts
│   ├── loginpage.ts
│   ├── registrationpage.ts
│   ├── productpage.ts
│   ├── cartAndCheckOutpage.ts
│   ├── Categorypage.ts
│   ├── contactUsformpage.ts
│   └── testCasespage.ts
│
├── tests/                      # 26 spec files, one scenario each
├── utils/
│   └── commonActions.ts
├── testData/
│   └── sample.pdf              # Upload file for the Contact Us test
│
├── .env.example                # Template for your local .env (never commit .env)
├── playwright.config.ts        # Loads .env, reporters, retries, browser settings
├── tsconfig.json               # Strict mode and path aliases (@pages, @config, @utils, @fixtures)
├── package.json                # npm scripts
├── COMMANDS.md                 # Every command explained: what, why, when
├── FRAMEWORK_JOURNEY.md        # Daily log of framework improvements
├── INTERVIEW_PREP.md           # Every concept explained, with interview Q&A
└── README.md
```

---

# ⚙️ Setup

**1. Clone and install**

```bash
git clone https://github.com/tyagiujj/ECommerce-Playwright-Automation.git
cd ECommerce-Playwright-Automation
npm ci
npx playwright install
```

**2. Create your `.env` file**

Copy `.env.example` to `.env` and fill in a test account:

```text
BASE_URL=https://automationexercise.com/
USER_EMAIL=your-test-email@example.com
USER_PASSWORD=your-test-password
```

`.env` is git-ignored, so your credentials never reach GitHub. If a variable is missing, tests stop at once with a clear message, for example `Missing environment variable "BASE_URL"`.

---

# ▶️ Running Tests

| Command | What it does |
|---------|--------------|
| `npm test` | Run all tests (headless) |
| `npm run test:headed` | Run with the browser visible |
| `npm run test:ui` | Open Playwright UI mode |
| `npm run test:debug` | Step through a test in the Playwright Inspector |
| `npm run test:list` | List tests without running them |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | Check TypeScript errors without opening a browser |

Pass extra arguments after `--`:

```bash
npm test -- tests/SearchProduct.spec.ts   # one file
npm test -- -g "Login"                     # tests whose name contains "Login"
```

See [COMMANDS.md](COMMANDS.md) for every command with an explanation.

---

# 🏗 Framework Design

### Page Object Model
Each page class holds its locators and actions, so tests read like business steps and a locator change is fixed in one place. Locators are `readonly`: set once in the constructor and never reassigned. Locators that tests assert on are public `readonly` properties (`await expect(homePage.loginButton).toBeVisible()`); actions are `camelCase` methods (`homePage.clickOnLoginButton()`); assertions stay in the tests.

### Custom fixtures
All tests import `test` and `expect` from `@fixtures/baseTest` instead of `@playwright/test`. The file does two things:

- **Ad blocking:** it overrides the browser `context` and aborts requests to Google ad servers. The site's full-screen ads and injected ad links used to block clicks and change page text, which made CI fail at random.
- **Page objects and config as fixtures:** it creates every page object (`homePage`, `loginPage`, `cartPage`, ...) and the `testConfig` object (credentials), typed with a `PageFixtures` type. A test asks for what it needs in its signature, and Playwright creates a fresh object for that test:

```ts
import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');                    // baseURL + '/'
});

test('Logout user', async ({ page, homePage, loginPage, testConfig }) => {
    await homePage.enterLoginEmail(testConfig.emailaddress);
    // ...
    await expect(page).toHaveURL('/login');
});
```

No test declares `let` variables or creates objects in `beforeEach`; `new HomePage(page)` and `new TestConfig()` exist in one place only.

### Environment-based configuration
Values come from `process.env` through `requireEnv()` (in `config/testconfig.ts`). Locally they come from `.env` (loaded by `dotenv` in `playwright.config.ts`); in CI they come from GitHub Secrets and Variables. `BASE_URL` is set as Playwright's `baseURL`, so tests and page objects use only relative paths (`page.goto('/')`, `toHaveURL('/login')`). Switching environments means changing one value.

### Stability practices
- Wait for real conditions (`waitForURL`, web-first assertions) instead of fixed sleeps.
- Locators based on the site's own structure (`#empty_cart p`) instead of long exact text.
- Unique sign-up emails (`<username>.<timestamp>@example.com`) on this shared public site.
- `test.slow()` only for long end-to-end flows (full sign-up), so short tests keep the 30 s timeout.
- Real user actions only: no `force: true`, no `dispatchEvent`, no empty `catch`, no "open the URL if the click failed" fallbacks. Playwright's actionability checks must pass, so a broken feature makes the test fail instead of hiding it.

---

# 🔄 Continuous Integration

GitHub Actions (`.github/workflows/playwright.yml`) runs on every push and pull request to `main`:

1. Checkout and install Node.js
2. `npm ci` and install Playwright browsers
3. **Type check** (`npm run typecheck`): fails in seconds on a code error
4. **Run tests** (`npm test`) with `BASE_URL` from a repository Variable and `USER_EMAIL` / `USER_PASSWORD` from repository Secrets
5. Upload the HTML report as an artifact

To run CI in your own fork, add under **Settings → Secrets and variables → Actions**:

| Type | Name |
|------|------|
| Secret | `USER_EMAIL` |
| Secret | `USER_PASSWORD` |
| Variable | `BASE_URL` |

---

# 📊 Reporting

- Playwright HTML report (`npm run report`)
- Allure results in `allure-results/` (generating the report needs the Allure CLI: `allure generate allure-results --clean -o allure-report`, then `allure open allure-report`)
- Screenshot and video on failure, trace on first retry

---

# ✅ Automated Test Scenarios

| # | Test Scenario | Spec file |
|---|---------------|-----------|
| 1 | Register User | `RegisterUser.spec.ts` |
| 2 | Login with Correct Email and Password | `LoginWithCorrectEmailAndPassword.spec.ts` |
| 3 | Login with Incorrect Email and Password | `LoginWithIncorrectEmailAndPassword.spec.ts` |
| 4 | Logout User | `LogOutUser.spec.ts` |
| 5 | Register User with Existing Email | `RegisterUserWithExistingEmail.spec.ts` |
| 6 | Contact Us Form | `ContactUsForm.spec.ts` |
| 7 | Verify Test Cases Page | `VerifyTestCasesPage.spec.ts` |
| 8 | Verify All Products and Product Detail Page | `VerifyAllProductsandproductdetailpage.spec.ts` |
| 9 | Search Product | `SearchProduct.spec.ts` |
| 10 | Verify Subscription in Home Page | `VerifySubscriptioninhomepage.spec.ts` |
| 11 | Verify Subscription in Cart Page | `VerifySubscriptioninCartpage.spec.ts` |
| 12 | Add Products in Cart | `AddProductsinCart.spec.ts` |
| 13 | Verify Product Quantity in Cart | `VerifyProductquantityinCart.spec.ts` |
| 14 | Place Order: Register while Checkout | `PlaceOrderRegisterwhileCheckout.spec.ts` |
| 15 | Place Order: Register before Checkout | `PlaceOrderBeforeRegisterCheckout.spec.ts` |
| 16 | Place Order: Login before Checkout | `PlaceOrderLoginBeforeCheckOut.spec.ts` |
| 17 | Remove Products from Cart | `RemoveProductsFromCart.spec.ts` |
| 18 | View Category Products | `ViewCategoryProducts.spec.ts` |
| 19 | View and Cart Brand Products | `ViewAndCartBrandProducts.spec.ts` |
| 20 | Search Products and Verify Cart After Login | `SearchProductsAndVerifyCartAfterLogin.spec.ts` |
| 21 | Add Review on Product | `AddReviewOnProduct.spec.ts` |
| 22 | Add to Cart from Recommended Items | `AddToCartFromRecommendedItems.spec.ts` |
| 23 | Verify Address Details in Checkout | `VerifyAddressDetailsInCheckoutPage.spec.ts` |
| 24 | Download Invoice after Purchase Order | `DownloadInvoiceAfterPurchaseOrder.spec.ts` |
| 25 | Verify Scroll Up using Arrow Button | `VerifyScrollUpUsingArrowButtonAndScrollDown.spec.ts` |
| 26 | Verify Scroll Up without Arrow Button | `VerifyScrollUpWithoutArrowButtonAndScrollDown.spec.ts` |

---

# 🗺 Improvement Roadmap

| # | Step | Status |
|---|------|--------|
| 1 | Foundation: `tsconfig.json`, path aliases, npm scripts, `.env`, CI with GitHub Secrets | ✅ Done |
| 2 | Custom fixtures: ad blocking, page objects and config injected into tests, `baseURL` | ✅ Done |
| 3 | Page Object cleanup: naming conventions, `readonly` locators, no `force: true` | ✅ Done |
| 4 | Reusable business flows (register user) and API-based setup | ⬜ |
| 5 | Remove hard waits (`waitForTimeout`) and use web-first assertions | ⬜ |
| 6 | Test data management: data files, typed models, builders | ⬜ |
| 7 | Tagging (`@smoke`, `@regression`) | ⬜ |
| 8 | ESLint, Prettier and Husky pre-commit hooks | ⬜ |
| 9 | Logging and reporting: Allure steps, attachments | ⬜ |
| 10 | CI/CD: parallel runs, sharding, environments, report publishing | ⬜ |
| 11 | Authentication reuse with `storageState` | ⬜ |
| 12 | API testing layer | ⬜ |

Details, reasons and lessons for each step: [FRAMEWORK_JOURNEY.md](FRAMEWORK_JOURNEY.md).

---

# 📝 Recent Updates

### 2026-12-28 (Day 7)
- **Step 3 (Page Object cleanup) is done.**
- Removed 71 `async` getter methods that only returned a locator. Tests now use the locator directly as a `readonly` property: `await expect(homePage.loginButton).toBeVisible()` instead of `await expect(await homePage.GetLoginButton()).toBeVisible()`.
- All methods use `camelCase` (84 renamed, e.g. `ClickOnLoginButton` → `clickOnLoginButton`); typos fixed (`EnterPaasword` → `enterPassword`, `YouremailorpasswordisincorrectText` → `incorrectCredentialsText`, ...).
- Removed one more "open the URL if the click failed" fallback (`clickOnTestCasesLink`).
- Recorded the Day 6 CI story: first Pull Request merged; CI failures caused by Cloudflare blocking GitHub runners (`403` / bot-check page), not by the tests.

### 2026-12-27 (Day 6)
- All page object locators are now `private readonly` (68 fields in 5 files), so they cannot be reassigned by mistake.
- Removed `force: true` and other workarounds that let tests pass while the feature was broken (false positives):
  - Scroll-up test: no more `force: true` click followed by a JavaScript scroll to the top. Now only the arrow button can scroll the page up.
  - Category menu: `dispatchEvent('click')`, a swallowed error (`.catch(() => {})`) and a "go to the URL if the menu did not open" fallback replaced with real clicks plus `waitForURL`.
  - Deleted `CloseAdIfVisible()` (dead code since the ad-blocking fixture).
- `allure-playwright` 3.14 and Playwright 1.64.1; run `npx playwright install` after updating.
- Day 5 CI result recorded: 26 passed in 1.9 min.

### 2026-10-31 (Day 5)
- `baseURL` in `playwright.config.ts` (read with `requireEnv('BASE_URL')`): tests open the site with `page.goto('/')` and assert with relative URLs such as `toHaveURL('/login')`.
- New `testConfig` fixture: credentials are injected like page objects. The `TestConfig` import, `let` variable and `new TestConfig()` are gone from all 26 tests.
- Page objects navigate with relative paths (`this.page.goto('/products')`) instead of building URLs from the current page.
- Removed the unused URL fields from `TestConfig`. 33 files changed, 140 fewer lines; 26 of 26 tests pass with no retries. **Step 2 (custom fixtures) is done.**
- Day 4 CI result recorded: 26 passed, 0 flaky, 2.1 min.

### 2026-10-29 (Day 4)
- Work now happens on feature branches and reaches `main` through Pull Requests (first branch: `feature/page-object-fixtures`).
- Page objects are custom fixtures in `fixtures/baseTest.ts`. All 26 tests ask for them in their signature; the repeated imports, `let` variables and `beforeEach` object creation are gone (about 160 fewer lines, 26 of 26 tests pass with no retries).
- New `INTERVIEW_PREP.md`: every concept used so far, explained with interview questions and answers.
- `COMMANDS.md` rewritten in English, with a new Git feature branch section.

### 2026-10-29 (Day 3)
- Fixed a race condition on the cart page: tests now wait for the page to load (`waitForURL`) before clicking delete or Proceed To Checkout.
- Stable empty-cart locator (`#empty_cart p`).
- Unique sign-up emails with a timestamp.
- **CI is green again** for the first time since July (25 passed, 1 flaky). Run time dropped from about 8.5 to 2.3 minutes.

### 2026-10-28
- npm scripts for every common task, documented in `COMMANDS.md`.
- URL and credentials moved to `.env` (dotenv); `.env.example` template added.
- CI runs a type check first and takes credentials from GitHub Secrets.
- Custom fixture `fixtures/baseTest.ts` blocks Google ads that broke tests in CI.
- `test.slow()` for the 7 tests that run the full sign-up flow.

### 2026-10-27
- `tsconfig.json` with strict mode and path aliases (`@pages`, `@config`, `@utils`).

---

# 👨‍💻 Author

## Ujjwal Tyagi

**QA Automation Engineer | SDET**

### Technical Skills

- Playwright
- Selenium WebDriver
- TypeScript
- Java
- TestNG
- Page Object Model
- API Testing (Learning)
- Git
- GitHub
- CI/CD
- Jenkins

---

⭐ If you found this project useful, feel free to fork it, star the repository, and connect with me on LinkedIn.

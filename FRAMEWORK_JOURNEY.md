# Framework Journey: making this framework industry-ready

A daily log of how this Playwright + TypeScript framework is improved, step by step.
Each day records **what** changed, **why** it matters in real projects, and **what I learned**.

---

## Roadmap

| # | Step | Status |
|---|------|--------|
| 1 | Foundation: environment config (`.env`), no hard-coded secrets, npm scripts, `tsconfig.json` | ✅ Done (tsconfig, aliases, npm scripts, `.env`, CI with GitHub Secrets) |
| 2 | Custom fixtures: inject page objects into tests (remove repeated `beforeEach` setup) | ✅ Done (ad-blocking fixture, page-object fixtures, `testConfig` fixture, `baseURL`) |
| 3 | Page Object cleanup: naming conventions, `readonly` locators, no `async` getters for locators, no `force: true` | ✅ Done (`readonly` locators, no `force: true`/workarounds, locators as `readonly` properties instead of `async` getters, `camelCase` methods) |
| 4 | Reusable business flows (e.g. register user), plus API-based setup for speed | ⬜ |
| 5 | Remove hard waits (`waitForTimeout`) and use web-first assertions | ⬜ |
| 6 | Test data management: JSON/data files, typed models, faker builders | ⬜ |
| 7 | Tagging (`@smoke`, `@regression`) and running suites selectively | ⬜ |
| 8 | Code quality: ESLint + Prettier + Husky pre-commit hooks | ⬜ |
| 9 | Logging and reporting: replace `console.log`, Allure steps, attachments | ⬜ |
| 10 | CI/CD: parallel runs, sharding, environments, report publishing | ⬜ |
| 11 | Authentication reuse with `storageState` | ⬜ |
| 12 | API testing layer alongside UI tests | ⬜ |

---

## Day 1: 2026-10-27, framework analysis

### Current state (baseline)
- 26 spec files, 8 page objects, 1 utility class, Faker-based random data, Allure + HTML reports, GitHub Actions CI.
- Page Object Model is in place, which is a good start.

### Problems found
1. **Hard-coded config and credentials** in `config/testconfig.ts` (URL, email, password). No environment support (QA/Staging/Prod).
2. **No `tsconfig.json`** and **no npm scripts** in `package.json`; tests can only be run by typing long commands.
3. **Repeated setup**: 26 files repeat the same `beforeEach` that creates page objects by hand.
4. **Duplicated registration flow**: the full sign-up steps are copy-pasted in 7 test files.
5. **17 hard waits** (`page.waitForTimeout`), which make tests slow and flaky.
6. **Page Object issues**: `async` methods that only return a locator, mixed naming (`ClickOn...` / `clickOn...`), typos (`EnterPaasword`, `rondomDataGenerator`), `force: true` clicks.
7. **17 `console.log`** calls instead of proper reporting.
8. **No tags**, so you cannot run a smoke suite separately.
9. **Folder naming**: `config/` holds a data generator (belongs in `utils/`); `testcontest/` holds an AI prompt, not test content.

### Decision
Start with **Step 1 (Foundation)**, because every later step (fixtures, CI, environments) builds on it.

---

## Day 1 (continued): 2026-10-27, `tsconfig.json` and path aliases

### What changed
1. Installed TypeScript as a dev dependency (`npm install -D typescript`, version 7).
2. Added `tsconfig.json` with `strict: true` and `noEmit: true`, plus path aliases:
   `@pages/*` → `./pages/*`, `@utils/*` → `./utils/*`, `@config/*` → `./config/*`.
3. Replaced every relative import (`../pages/...`, `../config/...`, `../utils/...`) in all 26 test files with the aliases.

### Why
- `npx tsc --noEmit` catches type mistakes in about 2 seconds, without opening a browser.
- With aliases, an import stays the same however deep a test file sits (`tests/`, `tests/login/`, `tests/checkout/payment/`), so tests can later be organized into folders without breaking imports.

### Verification
- `npx tsc --noEmit` → no errors.
- `npx playwright test --list` → 26 tests in 26 files load fine.
- Sample runs passed: `SearchProduct`, `VerifySubscriptioninhomepage`, `LoginWithIncorrectEmailAndPassword`.
- Only import lines changed (0 other lines touched).

### What I learned
- `..` means "one folder up"; the number of `../` depends on how deep the test file is, not how many tests there are.
- An alias like `@pages` is a nickname saved in `tsconfig.json`: `"@name/*": ["./folder/*"]`.
- Don't name an alias like an npm package (`@playwright`, `@faker-js`).
- TypeScript 7 removed `baseUrl`, and `paths` values must start with `./`. Read the error message: it usually tells you the fix.
- Keep one import style per file; mixing `../` and `@` is flagged as inconsistent in code review.

### Next
- Part 2: npm scripts in `package.json` (`test`, `test:headed`, `report`, `typecheck`).
- Part 3: move URL and credentials to `.env`.

---

## Day 2: 2026-10-28, npm scripts

### What changed
1. Added npm scripts to `package.json`: `test`, `test:headed`, `test:ui`, `test:debug`, `test:list`, `report`, `typecheck`.
2. Added `COMMANDS.md`, a cheat sheet that explains every command, why it exists, and when to use it.

### Why
- `npm test` is the standard entry point of every Node project; anyone who clones the repo can run it without reading docs.
- Each command is defined in one place, so local runs and CI use the same command.

### Verification
- `npm run test:list` → 26 tests found.
- `npm test -- tests/SearchProduct.spec.ts` → passed.

### What I learned
- A script is `"name": "command"`; `npm test` works directly, every other script needs `npm run <name>`.
- Extra arguments go after `--` (`npm test -- -g "Login"`), so npm passes them on to Playwright.
- `tsc --noEmit` only checks types and writes no `.js` files.

---

## Day 2 (continued): 2026-10-28, `.env` with dotenv

### What changed
1. Installed `dotenv` as a dev dependency.
2. `.env` (local only, git-ignored) holds `BASE_URL`, `USER_EMAIL`, `USER_PASSWORD`.
3. `.env.example` (committed) is a template with fake values, so teammates know which variables they need.
4. `.gitignore` now ignores `.env`.
5. `playwright.config.ts` loads the file with `dotenv.config({ quiet: true })`.
6. `tsconfig.json` got `"types": ["node"]`, because TypeScript 7 no longer loads Node types by default (`Cannot find name 'process'`).
7. `config/testconfig.ts` reads values from `process.env` through a `requireEnv()` helper. Login and test-cases URLs are built from `BASE_URL` with `new URL()`.
8. No test file changed: the `TestConfig` property names stayed the same (encapsulation).

### Why
- No passwords in code or on GitHub.
- Switching environments (QA / Staging / Prod) means changing one value, not code.
- `requireEnv()` fails fast with a clear message instead of typing `undefined` into a field.

### Verification
- `npm run typecheck` → no errors.
- `LoginWithCorrectEmailAndPassword`, `ContactUsForm`, `LogOutUser` → passed (login test failed once because the site returned a Cloudflare 520 error, then passed on retry).
- With `.env` removed: `Error: Missing environment variable "BASE_URL"`.
- `git status` does not show `.env`.

### What I learned
- `process.env` holds environment variables; `dotenv` copies `.env` lines into it.
- Config belongs outside code (12-Factor App principle).
- `.gitignore` protects only future commits; a secret already pushed must be rotated.
- Derive values (login URL) from one source (`BASE_URL`) instead of duplicating them.

---

## Day 2 (continued): 2026-10-28, CI uses npm scripts and GitHub Secrets

### What changed
1. `.github/workflows/playwright.yml`: added a `Type check` step (`npm run typecheck`) before the tests.
2. Tests now run with `npm test` instead of `npx playwright test`.
3. The test step gets `BASE_URL` from a GitHub Variable and `USER_EMAIL` / `USER_PASSWORD` from GitHub Secrets through an `env:` block.

### Why
- `.env` is git-ignored, so CI needs the values from somewhere else; Secrets are encrypted and masked as `***` in logs.
- `BASE_URL` is a Variable, not a Secret, because it is not sensitive and should stay readable in logs.
- The `env:` block gives the values only to the test step (least privilege).
- Type check first fails the run in seconds when the code has a type error (fail fast).

### What I learned
- CI runs the tests on a fresh machine on every push and pull request.
- `npm ci` installs the exact versions from `package-lock.json`.
- `${{ secrets.NAME }}` for secrets, `${{ vars.NAME }}` for variables.
- Add the secrets on GitHub before pushing the workflow, or the run fails with an empty locker.
- YAML uses spaces only; indentation decides the structure.

### Next
- Add the Secrets and the Variable on GitHub (Settings → Secrets and variables → Actions).
- Commit Parts 2 to 4, push, and check the run in the Actions tab.

---

## Day 2 (continued): 2026-10-28, CI failure analysis

### Result of the first run with secrets (run 40734502066)
- 19 passed, 3 flaky, 4 failed. `Type check` passed. No `Missing environment variable` error, so Secrets and the Variable work.
- CI had already been red on every push since 2026-07-26, before any of today's changes.

### Root cause: Google ads on automationexercise.com
1. **Full-screen "vignette" ads**: clicking a link opens an ad overlay instead of the next page. The test then waits for an element on a page it never reached, until `Test timeout of 30000ms exceeded`. Seen in Login, Place Order Register while Checkout, Download Invoice, Place Order before Checkout, View Category Products, Verify Address Details.
2. **Injected ad chips**: Google inserts a "Software products" link inside the page text, so `getByText('Cart is empty! Click here to buy products.', { exact: true })` no longer matches (Remove Products From Cart).
- Different tests fail on each run, because ads appear at random. GitHub runners (US data centre) see more ads than a local machine in India.

### Planned fix
- Block ad network requests with `context.route(...)` inside a custom fixture (this is Step 2 of the roadmap).
- Make the empty-cart locator not depend on the full sentence.

### What I learned
- `gh run view <id> --log` and `gh run download <id>` give the CI log and the HTML report with screenshots.
- A timeout is often a symptom; the screenshot shows the real cause.
- Compare with earlier runs before blaming the latest change.

---

## Day 2 (continued): 2026-10-28, Step 2 Part 2.1, ad-blocking fixture

### What changed
1. New `fixtures/baseTest.ts`: extends Playwright's `test` and overrides the built-in `context` fixture so every request to Google ad servers is aborted (`context.route(AD_HOSTS, route => route.abort())`).
2. `tsconfig.json`: new alias `@fixtures/*` and `fixtures/**/*.ts` added to `include`.
3. All 26 tests: line 1 now imports `test, expect` from `@fixtures/baseTest` instead of `@playwright/test`. No other line changed.
4. Page objects still import `Page` and `Locator` types from `@playwright/test`; that is correct, they are only types.

### Why
- One file protects all 26 tests (and every future test) from ads.
- Blocking the ad script removes the cause; clicking an ad's "Close" button would stay flaky because ads appear at random.
- Overriding `context` instead of `page` also covers new tabs and popups.

### Verification
- `npm run typecheck` → no errors.
- Throwaway check: `pagead2.googlesyndication.com` blocked, 0 ad iframes on the home page.
- The 7 tests that failed or were flaky in CI: 6 passed, 1 flaky (Place Order Register while Checkout).
- That flaky run had no ad on the page; it hit the 30 s test timeout. The test takes 23–30 s (65 steps, 3 hard waits), right at the limit.

### What I learned
- A fixture has setup, `await use(value)` (the test runs here), then teardown.
- `base.extend({...})` adds or overrides fixtures; `{ page }` was a fixture all along.
- `context.route(pattern, route => route.abort())` cancels matching network requests.
- After fixing one cause of flakiness, run again: a second, different cause can show up.

---

## Day 2 (continued): 2026-10-28, `test.slow()` for long sign-up flows

### What changed
- Added `test.slow()` (3x timeout, 30 s → 90 s) as the first line of the 7 tests that run the full sign-up flow:
  DownloadInvoiceAfterPurchaseOrder, LoginWithCorrectEmailAndPassword, PlaceOrderBeforeRegisterCheckout,
  PlaceOrderRegisterwhileCheckout, RegisterUser, SearchProductsAndVerifyCartAfterLogin, VerifyAddressDetailsInCheckoutPage.

### Why
- Chose per-test `test.slow()` over a global 60 s timeout: short tests keep the 30 s limit, so a stuck short test still fails fast.
- Picked tests by a clear rule (they sign up a new user), not by guessing. Local full run: 26 passed in 4.5 min with no retries; CI is about 2x slower, so 20 s locally is close to 30 s on CI.
- AddProductsinCart and LogOutUser are slow because of hard waits (5 s, 2 × 2 s). Those get fixed in Step 5, not hidden behind a bigger timeout.

### Verification
- The 7 tests: 7 passed with `--retries=0`.

### CI result after the fixture (run 40743089383)
- 24 passed, 0 flaky, 2 failed (before: 19 passed, 3 flaky, 4 failed). All ad failures are gone.

---

## Day 3: 2026-10-29, race condition on the cart page, unique emails

### Problem 1: hidden race condition
- CI trace: the test clicked "Cart" at 5.90 s and the delete (X) button at 6.33 s. The cart page HTML was visible, but `cart.js` (loaded at the end of the page) had not attached its click handlers yet, so the click did nothing. Same for "Proceed To Checkout" (its popup comes from JavaScript).
- The ads used to slow pages down, which hid this bug. Blocking ads made pages faster and exposed it.
- **Fix**: `HomePage.ClickOnCartButton()` and `ProductPage.ClickOnViewCartButton()` now call `await this.page.waitForURL('**/view_cart')` after the click. `waitForURL` waits for the URL and, by default, the page `load` event, so all scripts have run. 11 tests use these methods.

### Problem 2: fragile empty-cart locator
- `getByText('Cart is empty! Click here to buy products.', { exact: true })` broke when an ad chip was injected into the sentence.
- First attempt `getByText('Cart is empty!')` matched only the `<b>` tag, and the test checks the whole sentence. Lesson: check how a locator is used before changing it.
- **Fix**: `page.locator('#empty_cart p')`, the paragraph inside the site's own `#empty_cart` container.

### Problem 3: email already exists
- A full local run failed with "Email Address already exist!": `faker.internet.email()` gave `Emely19@gmail.com`, which someone else had already registered on this shared public site.
- **Fix**: `RandomDataUtil.getEmail()` returns `<username>.<timestamp>@example.com`, which is unique on every call.

### Verification
- `npm run typecheck` → no errors.
- 11 tests that open the cart: passed. RemoveProductsFromCart: 3 of 3 runs passed.
- 11 tests that sign up a new user: passed.

### What I learned
- A test that passes only because something else made the page slow is a hidden race condition.
- Wait for a real condition (`waitForURL`, web-first assertions), never a guessed time.
- Unique test data matters on shared environments.

### CI result (run 40747532056, commit c457eb6)
- ✅ **Green, for the first time since 2026-07-26.** 25 passed, 1 flaky, 0 failed, in 2.3 min (the red runs took about 8.5 min, because failing tests wait for their full timeout and then retry).
- Flaky: VerifyScrollUpUsingArrowButtonAndScrollDown, `locator.click: Element is not visible` on `#scrollUp`, clicked with `force: true`. It is left for Step 3/5 (no `force: true`, wait for the arrow to appear).

---

## Summary of Day 2 and Day 3 (2026-10-28 to 2026-10-29)

### What we did
| # | Change | Where | Result |
|---|--------|-------|--------|
| 1 | npm scripts | `package.json`, `COMMANDS.md` | One standard command for every task (`npm test`, `npm run typecheck`, ...) |
| 2 | Config in environment variables | `.env`, `.env.example`, `.gitignore`, `playwright.config.ts`, `config/testconfig.ts`, `tsconfig.json` | No password in code; switching environments means changing one value |
| 3 | CI uses npm scripts and GitHub Secrets | `.github/workflows/playwright.yml` | Type check runs first; secrets reach only the test step |
| 4 | CI failure analysis | `gh` CLI, CI logs, traces, screenshots | Found the real cause: Google ads |
| 5 | Ad-blocking custom fixture | `fixtures/baseTest.ts`, all 26 tests (line 1) | One file protects every test |
| 6 | `test.slow()` on 7 sign-up tests | 7 test files | Long flows get 90 s; short tests keep 30 s |
| 7 | Wait for the cart page to load | `pages/homepage.ts`, `pages/productpage.ts` | Fixed a hidden race condition |
| 8 | Stable empty-cart locator | `pages/cartAndCheckOutpage.ts` | No longer breaks when text changes |
| 9 | Unique sign-up emails | `config/rondomDataGenerator.ts` | No more "Email Address already exist!" |

**CI before → after:** 19 passed, 3 flaky, 4 failed (8.4 min) → 25 passed, 1 flaky, 0 failed (2.3 min).

### Key lessons
1. **Keep config out of code.** Code knows the *name* (`BASE_URL`), the environment provides the *value* (12-Factor App).
2. **Never commit secrets.** `.gitignore` protects only future commits; a pushed secret must be rotated.
3. **Fail fast.** `requireEnv()` and the type-check step turn hidden problems into clear, early errors.
4. **Single source of truth.** Login and test-case URLs are built from `BASE_URL`, not stored three times.
5. **A timeout is a symptom, not a cause.** The screenshot, trace and page snapshot show the real reason.
6. **Compare with earlier runs** before blaming the latest change. If different tests fail on each run, suspect something random (ads, data, timing).
7. **Remove a problem at its source.** Blocking the ad script is better than clicking "Close" on an ad that appears at random.
8. **Fixtures beat copy-paste setup.** `base.extend()`, setup → `await use()` → teardown; one file changes all tests.
9. **Fixing one cause can expose the next.** Faster pages (no ads) revealed a race condition that the ads had been hiding.
10. **Wait for a real condition, never a guessed time.** `waitForURL` waits exactly as long as needed; `waitForTimeout` is a guess.
11. **Check how a locator is used before changing it.** My first empty-cart locator broke the assertion that used it.
12. **Use unique test data on shared environments.** A timestamp makes every email unique.
13. **Raise a timeout only for tests that are truly long** (`test.slow()`), and fix slow tests caused by hard waits instead of hiding them.

### Next
- Part 2.2: page objects as fixtures (remove `let` variables and `beforeEach` from the 26 tests).

---

## Day 4: 2026-10-29, feature branch workflow + page objects as fixtures (Step 2, Part 2.2)

### Part 1: work on a feature branch, not on `main`

**What changed**
- From today, every session starts on a new branch. Today's branch: `feature/page-object-fixtures`.
  ```bash
  git status                                  # main must be clean
  git pull origin main                        # get the latest main
  git switch -c feature/page-object-fixtures  # create the branch and switch to it
  git branch                                  # * marks the current branch
  ```
- The work is merged into `main` through a Pull Request after review and a green CI run.

**Concept: feature branch workflow**
- `main` is always stable. All work happens on short-lived branches cut from `main`.
- A Pull Request (PR) is where code is reviewed and CI runs before the change reaches `main`.
- One branch = one piece of work. Several people can work at the same time without overwriting each other.
- Naming convention: `feature/...` (new work), `fix/...` (bug fix), `chore/...` (config, docs, dependencies). Lowercase words joined by `-`.
- Many companies turn on *branch protection*: direct pushes to `main` are blocked, and a merge needs a PR with approvals and green checks.

**Why**
- Until now every commit went straight to `main`. If a change broke something, `main` broke for everyone.
- Our CI (`playwright.yml`) runs on `push` to `main` and on `pull_request` to `main`. A PR gives us a CI run **before** merging.

### Part 2: page objects as fixtures

**Problem (before)**

Every one of the 26 test files repeated the same setup:
```ts
import { HomePage } from '@pages/homepage';
import { LoginPage } from '@pages/loginpage';

let homePage: HomePage;
let loginPage: LoginPage;

test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    loginPage = new LoginPage(page);
});

test('login', async ({ page }) => { ... });
```

| Class | Files that created it with `new ...(page)` |
|-------|------|
| HomePage | 26 |
| ProductPage | 15 |
| LoginPage | 10 |
| RegistrationPage | 10 |
| CartAndCheckOutPage | 6 |
| CategoryPage, CommonActions | 2 each |
| ContactUsPage, TestCasesPage | 1 each |

Problems with this:
1. **Copy-paste (not DRY).** A constructor change means editing 26 files.
2. **`let` turns off TypeScript's safety.** If a file forgets `loginPage = new LoginPage(page)`, TypeScript says nothing; the test fails at run time with `Cannot read properties of undefined`.
3. **Unused objects.** Objects were created even when a test did not use them.
4. **Hidden dependencies.** The test signature said `({ page })`, but the body used `homePage`, `loginPage`... from file-level variables.

**What changed**
- `fixtures/baseTest.ts`
  - Imports the 8 page classes (`@pages/...`) and `CommonActions` (`@utils/commonActions`).
  - New type `PageFixtures` lists the 9 fixture names and their types (`homePage: HomePage`, `cartPage: CartAndCheckOutPage`, ...).
  - `base.extend({ ... })` became `base.extend<PageFixtures>({ ... })`.
  - One fixture per class, below the existing `context` (ad-blocking) fixture:
    ```ts
    homePage: async ({ page }, use) => {
      await use(new HomePage(page));
    },
    ```
  - Fixture names are the names the tests already used in `let`, so no line inside a test body changed.
- All 26 test files
  - Removed: page-class imports, `let` page variables, and the `new ...(page)` lines in `beforeEach`.
  - The test signature now asks for what it needs: `async ({ page, homePage, loginPage, registerPage }) => { ... }`.
  - Not changed (on purpose): `TestConfig`, `RandomDataUtil`, `page.goto(...)`, and every line inside the test bodies.
- Who did what: I migrated `LoginWithCorrectEmailAndPassword.spec.ts` and `VerifyTestCasesPage.spec.ts` by hand. The other 24 files were migrated with a small Node.js script (a *codemod*) that applies exactly the same 4 steps to every file.

**After**
```ts
import { test, expect } from '@fixtures/baseTest';

test('login', async ({ page, homePage, loginPage }) => {
    await homePage.clickOnSignupLoginButton();   // same line as before
});
```

### Concepts I learned today

**Class, object, constructor**
- A **class** (`HomePage` in `pages/homepage.ts`) is a blueprint: which locators and methods exist.
- `new HomePage(page)` creates an **object** (instance) from the blueprint.
- `new` runs the **constructor**. Our constructor stores `page` (`this.page = page`) and builds every locator for that page (`page.getByRole(...)`).
- `page` is the browser tab of the current test. The object needs it so its locators look in the right tab.

**Every test gets a new object, before and after**
- `beforeEach` runs before every test, so the old code also created new objects for every test.
- Fixtures do the same. What changed is **who** creates the object and **where** that code is written: once, in `fixtures/baseTest.ts`, instead of in 26 files.
- An object cannot be shared between tests: each test has its own new `page`, and the previous test's page is already closed. Sharing would also break **test isolation**.
- "One recipe, a fresh cup of tea every time."

**Class vs fixture name vs variable**

| Name | What it is |
|------|------------|
| `HomePage` (capital H) | The class (blueprint), in `pages/homepage.ts` |
| `new HomePage(page)` | The object, created inside the fixture |
| `homePage` in `baseTest.ts` | The fixture name: the name a test uses to ask for the object |
| `homePage` inside a test | A variable holding the object Playwright passed in |

The name in the test's `{ }` must match the fixture name exactly (`homepage` ≠ `homePage`), because Playwright finds fixtures by name.

**How Playwright runs a test with fixtures**
```
1. Reads the signature: async ({ page, homePage })
2. Needs homePage → finds its fixture in baseTest.ts
3. That fixture needs page → page needs context → our context fixture blocks ads
4. new HomePage(page) → use(object) → the test runs
5. Test ends → page closes → the object is gone
6. Next test → everything again, with a new page and new objects
```

**Why fixtures are better**
1. **One place** creates objects. Change a constructor → change one line.
2. **Lazy**: a fixture is created only if a test asks for it.
3. **Type-safe**: `<PageFixtures>` makes TypeScript check fixture names and types (autocomplete; a typo is a compile error). It also errors if a fixture listed in the type is not implemented.
4. **Readable**: the signature shows exactly what a test depends on.
5. **Fixture chaining**: page objects use `page`, which uses our ad-blocking `context`, so every page object runs with ads blocked automatically.

**Backward-compatible change**
- After `baseTest.ts` was updated, the old tests still passed, because they did not ask for the new fixtures. This let us migrate one file at a time.

**Refactoring in small steps**
- Prove the pattern on one file, verify, then scale to all files. For many identical edits, use a script (codemod) so every file gets exactly the same change.

**Separation of concerns**
```
pages/     → classes: locators + actions          (blueprint)
fixtures/  → creates objects and hands them out   (factory)
tests/     → asks for objects and uses them       (user)
```

### Verification
- `npm run typecheck` → no errors.
- Search over `tests/`: no `new ...Page(page)` and no `@pages/` import left. The 9 `new ...(page)` calls now exist only in `fixtures/baseTest.ts`.
- Full suite with `--retries=0`: **26 passed (4.4 min)**.
- Size: 27 files changed, 246 lines removed, 85 added (about 160 fewer lines, same behaviour).

### What I learned
- A fixture is dependency injection for tests: the test declares what it needs, and the framework provides it.
- Object creation code lives in one place; every test still gets a fresh object.
- Static utility classes (`RandomDataUtil`) do not need fixtures, because they are never created with `new`.

### CI result (run 40921082653, commit 033246e)
- ✅ **Green: 26 passed, 0 flaky, 0 failed, in 2.1 min.** The first fully clean CI run (VerifyScrollUpUsingArrowButton was not flaky this time).
- Merged locally with a fast-forward merge (no PR this time).

### Next
- `TestConfig` is still created in all 26 `beforeEach` blocks, and every file repeats `page.goto(testConfig.appUrl)`. Next part: `baseURL` in `playwright.config.ts` and `page.goto('/')`.
- Commit, push and open the first Pull Request from this branch.
- Interview notes for every concept so far: [INTERVIEW_PREP.md](INTERVIEW_PREP.md).

---

## Day 5: 2026-10-31, `baseURL` + `testConfig` fixture (Step 2, Part 2.3)

Branch: `feature/baseurl-config-fixture`. The old branch `feature/page-object-fixtures` was deleted with `git branch -d` (safe, because it was already merged).

### Opening quiz (Day 4 recall)
| Question | My answer | Gap closed |
|---|---|---|
| Fixture vs `beforeEach` | Fixture is written once and injected; `beforeEach` repeats variables and objects in every file | Fixtures are **lazy** and keep setup + teardown together; both give a fresh object because every test gets a **new `page`** |
| Class / object / constructor | Class = blueprint, object = real instance, constructor initialises values | `page` is passed so the object's methods know **which browser tab** to act on |
| What `use()` does | (not answered) | Hands the value to the test and waits; code before = setup, after = teardown |
| Why override `context`, not `page` | "context is isolated" | `context.route()` covers **every tab and popup** in the context; `page.route()` covers one tab only |

### Problem (before)
Every one of the 26 test files still had:
```ts
import { TestConfig } from '@config/testconfig';
let testConfig: TestConfig;

test.beforeEach(async ({ page }) => {
    testConfig = new TestConfig();
    await page.goto(testConfig.appUrl);
});
```
- The same `let` + `new` pattern we removed for page objects on Day 4.
- Full URLs were built by hand: `testConfig.apploginUrl`, `testConfig.testcaseUrl`, and in page objects `this.page.goto(new URL('/products', this.page.url()).toString())`.
- `new URL(path, this.page.url())` builds the URL from **whatever page the browser is on**. If an ad had opened another domain, the fallback would navigate to the wrong site.

### What changed
| File | Change |
|---|---|
| `playwright.config.ts` | `use: { baseURL: requireEnv('BASE_URL') }` |
| `config/testconfig.ts` | `requireEnv` is exported; the unused `appUrl`, `apploginUrl`, `testcaseUrl` fields are removed. `TestConfig` now holds only `emailaddress` and `password` |
| `fixtures/baseTest.ts` | New fixture `testConfig: async ({}, use) => { await use(new TestConfig()); }` and `testConfig: TestConfig` in the `PageFixtures` type |
| 26 test files | `page.goto('/')`; `TestConfig` import, `let` and `new TestConfig()` removed; 4 tests ask for `testConfig` in their signature |
| 3 assertions | `toHaveURL('/')` (ContactUsForm), `toHaveURL('/test_cases')` (VerifyTestCasesPage), `toHaveURL('/login')` (LogOutUser) |
| 4 page objects | `this.page.goto('/products')`, `'/product_details/1'`, `'/category_products/1'` and `/3`, `'/test_cases'` |

Who did what: I wrote the `baseURL` line, the `testConfig` fixture, the first test migration (`LogOutUser.spec.ts`, steps 1 to 3) and the first page-object change (`homepage.ts`). Claude finished steps 4 and 5 of LogOutUser, fixed my `homepage.ts` path, ran a codemod for the other 25 tests and 4 page-object lines, and moved the `BASE_URL` check into `playwright.config.ts`.

**After**
```ts
import { test, expect } from '@fixtures/baseTest';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test("Verify the logout functionality", async ({ page, homePage, loginPage, testConfig }) => {
    await homePage.EnterLoginEmail(testConfig.emailaddress);
    // ...
    await expect(page).toHaveURL('/login');
});
```

### Concepts I learned today

**`baseURL`**
- An option in the `use` block of `playwright.config.ts`. Playwright joins it with relative paths in `page.goto()`, `page.waitForURL()`, `expect(page).toHaveURL()` and API requests.
- `BASE_URL=https://automationexercise.com/` + `page.goto('/login')` → `https://automationexercise.com/login`.
- The URL now lives in one place. Running against another environment = changing `BASE_URL` in `.env` or in the CI variable. No code change.

**Leading slash matters**
- `baseURL = https://site.com/app/`
  - `goto('/login')` → `https://site.com/login` (a leading `/` starts from the domain root, so `/app` is dropped)
  - `goto('login')` → `https://site.com/app/login`
- Our site lives at the root, so `/login` is correct.

**`baseURL` vs `this.page.url()`**
- The old code built URLs from the page the browser is currently on. The new code always uses the configured `baseURL`.
- They differ when the browser is on another domain (for example after an ad click): the old code would go to `google.com/products`, the new code still goes to our site.

**A fixture with no dependencies: `async ({}, use)`**
- The first argument lists the fixtures this fixture needs. `TestConfig` needs nothing, so it is `{}`.
- Writing `{ page }` would make Playwright open a browser tab just to read credentials.
- The fixture is lazy: only the 4 tests that ask for `testConfig` create it.

**Type check does not catch logic bugs**
- My first page-object change was `this.page.goto('/')` inside `ClickOnProductButton()`. The type check passed, because `'/'` is a valid string, but the method would have opened the home page instead of the products page.
- TypeScript checks **types**; only tests and code review check **logic**. Run the tests after every change.

**Remove dead code, keep the safety check**
- After `baseURL`, the URL fields in `TestConfig` were not used anywhere, so they were deleted.
- But `appUrl = requireEnv('BASE_URL')` was also the "BASE_URL is missing" check. Deleting it alone would make `baseURL` silently `undefined` and `goto('/')` fail with a confusing "invalid URL" error. So `requireEnv` is exported and used in `playwright.config.ts`.
- Before deleting code, ask: what else did this line do?

**Reading TypeScript errors**
- `LogOutUser.spec.ts(26,36): error TS2304: Cannot find name 'testConfig'` = file, line 26, column 36. I had deleted `let testConfig` but not yet asked for `testConfig` in the test signature. The compiler found the missing step before any test ran.

### Verification
- `npm run typecheck` → no errors.
- `LogOutUser.spec.ts` alone with `--retries=0`: passed (15.4 s). Proves `goto('/')` and `toHaveURL('/login')` resolve against `baseURL`.
- Full suite with `--retries=0` after the test migration: **26 passed (3.9 min)**. After the page-object and config changes: **26 passed (3.8 min)**.
- `BASE_URL` left empty → `npx playwright test --list` stops with `Missing environment variable "BASE_URL"`.
- Search: no `appUrl`, `apploginUrl`, `testcaseUrl` or `new TestConfig()` in `tests/`, and no `new URL(` in `pages/`.
- Size: 33 files changed, 187 lines removed, 47 added.

### What I learned
- `baseURL` + relative paths = one place for the environment URL.
- Any object a test needs (page objects, config) can be a fixture; the same 3 steps every time: import, add to the type, write the fixture.
- Delete leftovers too: when I removed lines, the empty lines stayed behind; a clean diff is part of a good change.
- The path in `goto()` must match where the method wants to go; copy the path, do not guess it.

### CI result (run 41189592692, commit 8308904)
- ✅ **Green: 26 passed in 1.9 min.**
- Merged locally with a fast-forward merge and pushed `main` (again no PR).

### Step 2 is done ✅
Ad-blocking `context`, 9 page-object fixtures, `testConfig` fixture, `baseURL`. Tests now contain only test steps.

### Next
- Commit, push, and merge through the first real Pull Request (`gh pr create`, `gh pr checks --watch`, `gh pr merge`).
- Step 3: Page Object cleanup (naming conventions such as `ClickOnLoginButton` vs `clickOnSignupLoginButton`, `readonly` locators, no `async` getters for locators, no `force: true`).

---

## Day 6: 2026-12-27, `readonly` locators + no `force: true` (Step 3, Parts 3.1 and 3.2)

Branch: `feature/page-object-cleanup`. First session after a two-month break, so it started with a full revision of Steps 1 and 2.

### Opening quiz (Day 5 recall)
I did not remember the answers after the break, so Claude answered and explained them:

| Question | Answer |
|---|---|
| What does `await use(obj)` do? | Hands the object to the test and waits while the test runs. Code before `use()` = setup, code after = teardown |
| Why `context.route`, not `page.route`? | `context.route` covers **every tab and popup** in the browser session; `page.route` covers one tab. Ads can open in popups and iframes |
| `baseURL = https://site.com/app/`: `goto('/login')` vs `goto('login')` | `/login` → `https://site.com/login` (from the domain root); `login` → `https://site.com/app/login` (relative to the folder) |
| Do two tests that ask for `homePage` share one object? | No. The fixture function runs again for every test, so each test gets its own `new HomePage(page)`. That keeps tests isolated |

Gap to revisit next session: say all four answers in my own words.

---

### Part 3.1: `readonly` locators

**Problem (before)**
Three page objects (`Categorypage.ts`, `cartAndCheckOutpage.ts`, `productpage.ts`) already used `private readonly`, the other five used only `private`:
```ts
export class HomePage {
    private page: Page;
    private signupLoginButton: Locator;
    // ...
```
Any method could overwrite a locator by mistake (`this.signupLoginButton = ...`), and the test would then click the wrong element with no error.

**What changed**
| File | Fields made `readonly` |
|---|---|
| `pages/homepage.ts` | 21 |
| `pages/registrationpage.ts` | 27 |
| `pages/contactUsformpage.ts` | 11 |
| `pages/loginpage.ts` | 6 |
| `pages/testCasespage.ts` | 3 (also removed a double space after `private`) |

Now every field in `pages/` is declared like this:
```ts
private readonly page: Page;
private readonly signupLoginButton: Locator;
```

Who did what: **I made all 68 lines of changes in the 5 files myself.**

**Concept: `readonly`**
- A `readonly` field can be assigned only once: where it is declared or inside the constructor.
- Assigning it anywhere else is a **compile-time error**:
  ```ts
  constructor(page: Page) {
      this.button = page.locator('#btn');      // ✅ allowed in the constructor
  }
  async something() {
      this.button = this.page.locator('#x');   // ❌ error TS2540: Cannot assign to 'button' because it is a read-only property
  }
  ```
- `private` = only this class can use the field. `readonly` = nobody can replace it after the constructor. `private readonly` = both, the standard way to declare locators in a page object.

**Why it matters / benefits**
1. **Safety:** an accidental reassignment is caught by `npm run typecheck`, before any test runs.
2. **Clear intent:** a reader knows at once that locators are fixed for the life of the object.
3. **Industry standard:** `private readonly` locators are the usual answer to "what are page object best practices?".

**Why no test run was needed for this part:** `readonly` exists only in TypeScript. It is removed when the code is compiled, so runtime behaviour cannot change. A clean type check proves that no code reassigns a locator.

---

### Part 3.2: no `force: true` and no workarounds that hide bugs

**Problem 1: the scroll-up test could never fail** (`pages/homepage.ts`)
```ts
// Before
async ClickScrollUpButton(): Promise<void> {
    await this.scrollUpButton.click({ force: true });           // skips every actionability check
    await this.page.evaluate(() => window.scrollTo(0, 0));      // scrolls to the top with JavaScript
    await this.page.waitForFunction(() => window.scrollY === 0);
}
```
- `force: true` clicked the arrow even when it was not visible yet. That is why this test was flaky on Day 3 (`Element is not visible`).
- The second line scrolled the page to the top **by itself**. Even if the arrow button were completely broken, the page would reach the top and the test would pass. The test is called "Scroll Up **Using Arrow Button**", but it never proved that the arrow works.

```ts
// After
async ClickScrollUpButton(): Promise<void> {
    await this.scrollUpButton.click();                           // waits until the arrow is visible and stable
    await this.page.waitForFunction(() => window.scrollY === 0); // proves the ARROW scrolled the page up
}
```

**Problem 2: the category menu could be broken and the test would still pass** (`pages/Categorypage.ts`)
```ts
// Before
async ClickOnWomenCategory(){
    await this.womenCategory.scrollIntoViewIfNeeded();
    await this.womenCategory.dispatchEvent('click');      // fires the event directly, no actionability checks
    await this.dressCategory.waitFor({ state: "visible", timeout: 3000 }).catch(() => {});  // error swallowed
}

async ClickOnDressCategory(){
    if (await this.dressCategory.isVisible()) {
        await this.dressCategory.click();
    } else {
        await this.page.goto('/category_products/1');     // menu did not open? just open the URL
    }
    await this.CloseAdIfVisible();                        // closed Google ads with force: true
}
```
The same pattern was in `ClickOnMenCategory()` and `ClickOnTshirtsCategory()`.

```ts
// After
async ClickOnWomenCategory(){
    await this.womenCategory.click();
}

async ClickOnDressCategory(){
    await this.dressCategory.click();
    await this.page.waitForURL('**/category_products/1');
}
```
- `dispatchEvent('click')` → `click()`: a real user click with all checks.
- `.catch(() => {})` removed: if the sub-menu does not open, the test must fail and say so.
- `if visible → click, else → goto(URL)` removed: the fallback hid a broken menu.
- `waitForURL(...)` added: the click must really open the category page.
- `CloseAdIfVisible()` deleted: the ad-blocking fixture (Day 2) already stops Google ads, so this was dead code (it also used `force: true`).

Who did what: Claude made the Part 3.2 changes at my request. I reviewed the before/after.

**Concept: actionability checks**
Before `click()`, Playwright waits until the element is:

| Check | Meaning |
|---|---|
| Attached | It is in the DOM |
| Visible | It has a size and is not hidden |
| Stable | It is not moving (animation finished) |
| Receives events | Nothing else (an ad, a popup) is on top of it |
| Enabled | It is not disabled |

`click({ force: true })` and `dispatchEvent('click')` **skip these checks**. The click happens even if a real user could not click there.

**Concept: false positive**
- A false positive is a test that passes although the feature is broken.
- It is worse than a flaky test: a flaky test at least tells you something is wrong; a false positive gives false confidence and lets the bug reach production.
- Typical causes we found today: `force: true`, `dispatchEvent`, `.catch(() => {})` that swallows errors, and fallbacks like "if the click did not work, open the URL directly".
- Quick check for any test: **"If I break this feature, will the test fail?"** If the answer is no, the test is not testing it.

**When is `force: true` acceptable?** Only when you know the element is intentionally covered or hidden in a way a real user would still click (for example a custom checkbox drawn over a hidden `<input>`), and always with a comment explaining why. Never as a quick fix for a flaky click.

**What was kept:** `ScrollToBottom()` and `ScrollToTop()` still use `window.scrollTo(...)`. There, scrolling with JavaScript **is** the test step ("scroll down", "scroll up without the arrow"), so it is not a workaround.

---

### Dependency update: Playwright 1.61.1 → 1.64.1
- `package.json` had an uncommitted change from before the session: `allure-playwright` `^3.10.2` → `^3.14.0`.
- `allure-playwright` 3.14 needs `@playwright/test >= 1.62.0`, so npm also moved Playwright to **1.64.1** in `package-lock.json`.
- A new Playwright version needs its matching browser build. The first test run failed with `Executable doesn't exist ... Please run npx playwright install`. Fixed with `npx playwright install chromium`.
- CI is not affected: the workflow runs `npx playwright install` on every run.
- Lesson: one dependency bump can pull in others; read `package-lock.json` in the diff, not just `package.json`.

---

### Verification
- `npm run typecheck` → no errors (after Part 3.1 and again after Part 3.2).
- Search over `pages/`, `tests/`, `utils/`, `fixtures/`: no `force: true`, no `dispatchEvent`, no `.catch(() => {})`; every field in `pages/` is `private readonly`.
- `VerifyScrollUpUsingArrowButtonAndScrollDown` with `--retries=0`, 3 runs: **3 passed** (9.6 s, 6.2 s, 5.3 s).
- `ViewCategoryProducts` + `ViewAndCartBrandProducts` with `--retries=0`, 3 runs: **2 passed each time**.
- Full suite with `--retries=0`: **25 passed, 1 failed (4.0 min)**.
  - Failed: `SearchProductsAndVerifyCartAfterLogin`. It does not use the category page or the scroll-up button.
  - Run alone 5 times (once + `--repeat-each=4`): **5 of 5 passed**. So it is an existing flaky test, not caused by today's change. The error text was overwritten by the re-run; to be investigated in Step 5.
- Size (page objects): 6 files changed, 28 lines removed from `Categorypage.ts`; every other change is `private` → `private readonly`.

### What I learned
- `private readonly` is the standard way to declare locators: compile-time safety, zero runtime cost.
- A green test is not automatically a useful test. Ask "would this fail if the feature broke?"
- `force: true`, `dispatchEvent`, empty `catch` and URL fallbacks make tests pass by hiding problems. Remove the workaround and fix the real wait instead.
- Dead code is a risk: `CloseAdIfVisible()` was no longer needed after the ad-blocking fixture, but it still ran on every category click.
- After a dependency update, run `npx playwright install` so the browsers match the new version.

### Next
- Commit, push, and merge through the **first real Pull Request** (`gh pr create`, `gh pr checks --watch`, `gh pr merge`).
- Step 3 continues: consistent method names (`clickOnSignupLoginButton` vs `ClickOnLoginButton` → one style), and remove `async` getters that only return a locator (`async GetTestCasesLink() { return this.testCasesLink; }`).
- Step 5: investigate the flaky `SearchProductsAndVerifyCartAfterLogin`.
- Clean up old branches: local `feature/page-object-fixtures`, `feature/baseurl-config-fixture` and their remote copies.

### CI result for Day 6 (PR #1, my first Pull Request)
- **Attempt 1 (run 52066009400): 26 of 26 failed in 14 min.** Every test stopped at the first step: `getByRole('link', { name: 'Home' })` not found. The screenshot was a blank white page.
- The trace showed the real cause: `GET https://automationexercise.com/ → 403`, `server=cloudflare`, empty body. The site's bot protection blocked the GitHub runner (a data-centre IP). From my machine the site returned `200` at the same time.
- **Attempt 2 (`gh run rerun`): ✅ green, 25 passed, 1 flaky (`RegisterUserWithExistingEmail`, the first test, same "Home not found" symptom, passed on retry), 2.6 min.** I merged PR #1 with a squash merge.
- **After the merge, the `main` run (52068804265, commit e89afb8) failed 26 of 26 again.** This time the site answered `200`, but with a 7.7 KB page titled `One moment, please...` (Cloudflare's bot check) instead of the real 50 KB home page.
- Conclusion: CI from GitHub-hosted runners is blocked from time to time by the site, which is outside our control. We do not try to bypass Cloudflare. Plan: a fail-fast health check before the suite, and possibly a self-hosted runner.

**What I learned**
- When **all** tests fail on the **same first step**, suspect the environment before the code.
- The trace's network tab shows status code, server and body size: `403` or a tiny page with a "One moment" title explains the failure in seconds.
- A squash merge does not change code, so a red run right after a green PR points to the environment.

---

## Day 7: 2026-12-28, method naming + locators as `readonly` properties (Step 3, Parts 3.3 and 3.4)

Branch: `feature/page-object-naming`. Cleaned up old branches first: `git branch -d feature/baseurl-config-fixture` locally and `git push origin --delete ...` for the merged remote branches.

### Opening quiz (Day 6 recall)
I asked Claude to give the answers again (second time in a row). Agreed: I will answer at least one question in my own words every session.

| Question | Answer |
|---|---|
| `private` vs `readonly` | `private` = only the class can use the field; `readonly` = assigned once (constructor), never replaced |
| What does `force: true` skip? | The actionability checks: visible, stable, receives events, enabled |
| False positive | A test that passes while the feature is broken (scroll-up: `force: true` + JavaScript scroll) |
| How did we know the red CI was not our code? | All 26 failed on the first step, blank screenshot, trace showed Cloudflare `403` / bot page, site was `200` locally |
| Two tests ask for `homePage`: same object? | No, the fixture runs again for every test, so each gets its own `new HomePage(page)` |

---

### Part 3.4: remove `async` getters, expose locators as `readonly` properties

**Problem (before)**
71 methods only returned a locator, and were marked `async`:
```ts
private readonly testCasesText: Locator;

async GetTestCasesText() {
    return this.testCasesText;
}

// in the test: two awaits
await expect(await testCasesPage.GetTestCasesText()).toBeVisible();
```
- Creating or returning a locator does **not** touch the browser, so `async` and the inner `await` do nothing.
- Three extra lines per locator, and some names were misleading: `verifyHomepageLogoIsVisible()` did not verify anything, it only returned the logo locator.

**What changed**
```ts
readonly testCasesText: Locator;          // `private` removed, `readonly` kept

// in the test: one await, on the real browser work
await expect(testCasesPage.testCasesText).toBeVisible();
```
- Locators that tests assert on are now `readonly` (public) properties. Locators used only inside the class stay `private readonly`.
- Actions stay methods (`clickOnTestCasesLink()`, `enterLoginEmail(email)`), because they contain steps and waits.
- Methods with parameters or logic that return something (for example `getBrandProductsText(brandName)`, `getAllProductNames()`) stay methods.

**Concept: a locator is only an address**
- `page.getByRole('heading', { name: 'Test Cases' })` just describes **where** to look. Nothing is searched yet.
- The browser is searched only when an action or assertion uses it: `await expect(locator).toBeVisible()`, `await locator.click()`. That is where `await` belongs.
- `await` on a value that is not a Promise is allowed and simply returns the value. That is why the old code worked and why the type check does not complain about a useless `await`.

**Why public `readonly` and not a getter method?**
- It is the pattern in Playwright's own Page Object Model documentation.
- `readonly` still protects the locator: a test can **use** it but cannot **replace** it (`homePage.loginButton = ...` is a compile error).
- Less code: 71 methods (about 280 lines) removed.
- Trade-off: tests can now see locators directly. That is fine for assertions; actions should still go through methods, so the "how" of a step stays in the page object.

---

### Part 3.3: one naming convention

**Problem (before)**: 152 methods were `PascalCase` (`ClickOnLoginButton`), 8 were `camelCase` (`clickOnSignupLoginButton`), and some names had typos.

**Rule (TypeScript / JavaScript convention)**
| Kind | Style | Example |
|---|---|---|
| Class, type, interface | `PascalCase` | `HomePage`, `PageFixtures` |
| Method, function, variable, property | `camelCase` | `clickOnLoginButton()`, `loginButton` |
| Constant that never changes (optional) | `UPPER_SNAKE_CASE` | `MAX_RETRIES` |

**What changed**
- 84 methods renamed to `camelCase` (including `CommonActions.scrollToElement`).
- Typos fixed: `EnterPaasword` → `enterPassword`, `ClickonContactUsLink` → `clickOnContactUsLink`, `ClickMrTitleradioButton` → `clickMrTitleRadioButton`.
- 17 fields renamed: `YouremailorpasswordisincorrectText` → `incorrectCredentialsText`, `loggedinaUsernameText` → `loggedInUsernameText`, `enteraccoutinformationText` → `enterAccountInformationText`, `EmailAddressalreadyexistText` → `emailAlreadyExistsText`, `LogoutButton` → `logoutButton`, `PasswordTextField` → `passwordTextField`, `DOBDay/Month/Year` → `dobDay/Month/Year`, `uploadfile` → `uploadFileInput`, and others.

**Why it matters**
- One convention = code is predictable: you can guess a method's name without opening the file.
- PascalCase on methods makes them look like classes; reviewers flag it at once.
- A clear name is documentation: `incorrectCredentialsText` says what it is; `YouremailorpasswordisincorrectText` is hard to read.

---

### Part 3.2 follow-up: one more false positive removed
`clickOnTestCasesLink()` had the same fallback pattern as the category menu on Day 6:
```ts
// Before
await this.testCasesLink.click();
await this.page.waitForLoadState('domcontentloaded');
if (!this.page.url().includes('/test_cases')) {
    await this.page.goto('/test_cases');    // link broken? open the URL anyway
}

// After
await this.testCasesLink.click();
await this.page.waitForURL('**/test_cases');   // the click must open the page
```

### Who did what
- **I** migrated the first file by hand: `testCasespage.ts` + `VerifyTestCasesPage.spec.ts` (removed both getters, made the locators public `readonly`, renamed the method, removed the inner `await`s), and rewrote `clickOnTestCasesLink()` without the fallback.
- Review caught leftovers in my first tries: the method rename was forgotten once, inner `await` remained on two lines, a stray empty `{ }` block from the old `if` stayed behind, and some whitespace. All compiled and passed, so only reading the diff found them.
- **Claude** ran a codemod for the other 7 page objects, `utils/commonActions.ts` and 26 test files, using a per-fixture map (`homePage` → `HomePage`, ...) so each call was renamed for the right class.

### Verification
- `npm run typecheck` → no errors. Any call to an old name would fail here.
- Search: no `PascalCase` method declarations or calls left in `pages/`, `utils/`, `tests/`, `fixtures/`; no `await` on a property.
- `VerifyTestCasesPage` with `--retries=0` → passed after each of my edits.
- Full suite with `--retries=0`, run twice:
  - Run 1: **24 passed, 2 failed** (`RegisterUser`, `VerifyAddressDetailsInCheckoutPage`), 5.9 min.
  - Run 2: **24 passed, 2 failed** (`DownloadInvoiceAfterPurchaseOrder`, `PlaceOrderBeforeRegisterCheckout`: 90 s test timeout while waiting for an element), 6.9 min.
  - All 4 failed tests **passed when run alone** (about 15&ndash;17 s each).
  - Different tests failed in each run, all long sign-up flows, and the suite was slower than yesterday (4.0 min). The change only renames code and removes useless `await`s, so it cannot slow a test down. Most likely the site slows down after many sign-ups in a row. Not compared against a run of `main` today; to be investigated in Step 5 (flaky tests).
- Size: 35 files changed, about 940 lines removed and 650 added (page objects alone: 486 removed, 199 added).

### What I learned
- A locator is an address, not an action: no `async`/`await` to create or return it.
- `PascalCase` for classes, `camelCase` for methods and properties.
- Type check passing ≠ code clean: a useless `await`, an empty `{ }` block and a forgotten rename all compiled. Read the diff before committing.
- Formatting by hand is slow and error-prone; Step 8 adds Prettier to do it automatically.

### Step 3 is done ✅
`readonly` locators, no `force: true`/`dispatchEvent`/fallback workarounds, no `async` getters, one naming convention.

### Next
- Commit, push, Pull Request #2, check CI (expect the Cloudflare problem may return).
- Dec 29: fail-fast health check before the suite (Cloudflare `403` / bot page).
- Step 5 candidates noted today: `page.waitForTimeout(2000)` in `LogOutUser.spec.ts`, slow/flaky sign-up flows in the full suite.

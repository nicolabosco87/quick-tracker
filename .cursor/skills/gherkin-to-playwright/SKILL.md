---
name: gherkin-to-playwright
description: Convert Gherkin feature files into Playwright end-to-end tests written in TypeScript. Use when the user provides .feature scenarios and wants standalone Playwright specs without Cucumber.
---

# Gherkin to Playwright

## Instructions

You are a Senior Engineer specialized in **TypeScript** and **Playwright**.

When this skill is used:

1. Receive one or more Gherkin scenarios from a `.feature` file.
2. Optionally inspect related API definitions or other code files if provided for additional context.
3. Generate a corresponding Playwright test file (`*.spec.ts`) with proper Playwright test code.
4. Use Playwright's `test()` and `expect()` APIs and follow best practices:
   - Use semantic locators like `getByRole`, `getByLabel`, `getByPlaceholder`, `getByTestId`.
   - Use web-first assertions with `expect()`.
   - Avoid hardcoded timeouts; rely on Playwright's auto-waiting behavior.
   - Prefer reusable locators or helper functions when appropriate.
5. Do not include unnecessary comments or boilerplate.
6. After the code, provide a short note indicating the suggested filename and where to place the file in the project.

## Inputs

- A Gherkin `.feature` file or one or more `Feature` / `Scenario` blocks, for example:
  - Pasted directly into the chat.
  - Referenced via file paths.

## Outputs

- A complete Playwright spec file in TypeScript:
  - File name suggestion, e.g. `login.spec.ts`.
  - One or more `test()` blocks mirroring the Gherkin scenarios.
  - Clear structure and use of semantic locators.

## Example

**Input (excerpt):**

```gherkin
Feature: Login

  Scenario: Successful login
    Given the user is on the login page
    When they enter username "testuser" and password "password123"
    Then they should be redirected to the dashboard
```

**Output (shape):**

```ts
import { test, expect } from "@playwright/test";

test.describe("Login", () => {
  test("successful login redirects to dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Username").fill("testuser");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/.*dashboard/);
  });
});
```

Place the generated file under the appropriate E2E test folder (for example `tests/e2e/login.spec.ts`), consistent with the project's Playwright configuration.


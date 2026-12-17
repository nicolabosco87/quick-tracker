---
name: tdd-workflow
description: Enforces test-driven development with 80%+ coverage including unit, integration, and E2E tests.
---

# Test-Driven Development Workflow

This skill defines how to apply **TDD** consistently in this project.

## When to Use

- Writing new features or functionality.
- Fixing bugs.
- Refactoring existing code.
- Adding API endpoints or new components.

## Core Principles

- Always write tests **before** implementation (RED → GREEN → REFACTOR).
- Target at least **80%** coverage (unit + integration + E2E).
- Cover edge cases, error scenarios, and boundary conditions.

## Workflow

1. **Define user journeys** in business terms.
2. **Generate test cases** from those journeys (unit/integration/E2E).
3. Write failing tests and confirm they fail for the right reason.
4. Implement the minimal code required to make tests pass.
5. Refactor while keeping tests green.
6. Re-run tests with coverage and check thresholds.

## Test Types

- **Unit tests**: pure functions, component logic, helpers.
- **Integration tests**: API routes, database interactions, services.
- **E2E tests**: critical user flows (Playwright or Cypress, based on project rules).

## Tooling Integration

- Use the `/tdd` command and `tdd-guide` agent to drive step-by-step TDD sessions.
- Combine with:
  - Jest + React Testing Library (see `rules/jest-typescript-react.mdc`).
  - Playwright/Cypress E2E (see `rules/playwright-tests.mdc` and `rules/cypress-tests.mdc`).

For full examples and patterns, see the detailed global version at `~/.cursor/skills/tdd-workflow/SKILL.md`.


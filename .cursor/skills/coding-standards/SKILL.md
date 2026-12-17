---
name: coding-standards
description: Universal coding standards, best practices, and patterns for TypeScript, JavaScript, React, and Node.js development.
---

# Coding Standards & Best Practices

This skill defines **project-wide coding standards** that apply across all stacks (frontend, backend, tests).

## Code Quality Principles

- **Readability first**: clear naming, self-documenting code, consistent formatting.
- **KISS**: prefer the simplest solution that works, avoid over-engineering.
- **DRY**: extract and reuse common logic (functions, components, utilities).
- **YAGNI**: do not build features or abstractions before they are needed.

## TypeScript/JavaScript Standards

- Use descriptive variable and function names (`marketSearchQuery`, `fetchMarketData`).
- Prefer explicit types and interfaces over `any`.
- Enforce immutability patterns (no in-place mutation for objects/arrays).
- Handle errors explicitly with `try/catch` and meaningful messages.
- Run async work in parallel where appropriate via `Promise.all`.

## React Standards

- Prefer functional components with hooks.
- Use custom hooks to encapsulate stateful logic.
- Keep components small and focused on a single responsibility.
- Use proper state management patterns (context + reducer or query libraries) where needed.

## API & Validation

- Follow REST conventions for routes and HTTP methods.
- Use a consistent `ApiResponse<T>` envelope for JSON APIs.
- Validate all external input (e.g. with Zod or similar).

## Comments & Documentation

- Comment **why**, not what.
- Use JSDoc/TSDoc on public functions and modules when they form part of a public API.

For concrete examples and anti-patterns, see the more detailed canonical version in `~/.cursor/skills/coding-standards/SKILL.md`. This project-level copy serves as the local reference for assistants working inside this repository.


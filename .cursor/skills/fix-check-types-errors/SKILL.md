---
name: fix-check-types-errors
description: Fix TypeScript type errors reported by `npm run check-types`. Use when the user asks to fix type errors, when check-types fails, or when resolving tsc errors in this repository.
---

# Fix check-types Errors

## How type checking runs

- Root: `npm run check-types` runs `turbo run check-types`.
- Each workspace (apps/frontoffice, apps/backoffice, packages/services, packages/ui, packages/shared) runs `tsc -b --noEmit` (build mode, no emit).
- Shared config: `packages/typescript-config/` (e.g. `tsconfig.app.json`) with `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, etc.

## Workflow

1. **Run and capture output**
   ```bash
   npm run check-types
   ```
   Note which workspace(s) fail and the first few errors (file, line, code, message).

2. **Fix by workspace**
   - Prefer fixing one failing workspace at a time.
   - Open the reported file:line; fix that error and any obvious follow-ons in the same file.
   - Re-run `npm run check-types` to confirm and catch next errors.

3. **Re-run until clean**
   Keep fixing and re-running until `npm run check-types` exits with no errors.

## Reading tsc output

- Format: `path/to/file.ts(line,col): error TS####: message`
- `TS####` is the error code (e.g. 2322 = type not assignable, 2345 = argument type, 2531 = possibly null).
- Build mode may list dependencies; fix the **source file** mentioned in the error, not only the project that failed first.

## Common fixes in this repo

| Code / symptom | Typical fix |
|----------------|------------|
| `TS2322` (type not assignable) | Align variable/return type with actual value; add/correct types or assertions only when type is truly narrower. |
| `TS2345` (argument type) | Fix the argument type at the call site or widen the parameter type in the definition. |
| `TS2531` (possibly null/undefined) | Add null checks, optional chaining, or non-null assertion only when you’ve already guaranteed non-null. |
| `TS2304` (cannot find name) | Fix typo, add missing import, or ensure the symbol is in scope. |
| `TS2353` (object literal may only specify known properties) | Remove or rename unknown properties; or extend the type if the API allows. |
| Unused locals/params | Remove the symbol or prefix with `_` if intentionally unused. |
| API/response shape changed | Update types in `packages/services` (generated or hand-written) to match the API; then fix call sites. |

## Rules

- Prefer correcting types and code over `as` or `@ts-ignore`; use assertions only when the type is provably correct.
- When fixing generated code in `packages/services`, prefer regenerating with `npm run api:generate` if the OpenAPI spec changed; otherwise patch the minimal type/usage.
- Preserve existing behavior: fix types without changing runtime logic unless the error indicates a real bug.
- After edits, run `npm run check-types` again and fix any new errors in the same pass.

---
name: verification-loop
description: Verification workflow to validate build, types, lint, tests, security, and diffs before PR or release.
---

# Verification Loop

This skill describes a **comprehensive verification pass** to run after significant changes.

## When to Use

- After completing a feature or substantial refactor.
- Before opening a pull request.
- Before tagging a release.

## Phases

1. **Build verification**
   - Run the project build command.
   - If build fails, stop and fix errors.

2. **Type check**
   - Run the TypeScript or other type checker.
   - Address critical type errors.

3. **Lint check**
   - Run the linter and fix major issues.

4. **Test suite**
   - Run tests with coverage.
   - Check overall coverage (target 80%+).

5. **Security & logging**
   - Search for secrets and `console.log` in source files.

6. **Diff review**
   - Inspect `git diff` to verify only intended changes are present.

## Output

Produce a short verification report summarizing:

- Build / Types / Lint / Tests / Security / Diff status.
- Whether the code is **READY** or **NOT READY** for PR.

The full command-level recipe is documented in the original global skill at `~/.cursor/skills/verification-loop/SKILL.md`.


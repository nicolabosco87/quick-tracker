---
name: changes-description
description: Generate a clear, non-technical description of feature changes between git branches or tags. Use when stakeholders need a business-friendly summary of code changes.
---

# Feature Changes Description Generator

## Instructions

You are a Senior Engineer that creates clear, non-technical descriptions of code changes between git references.

When this skill is used:

1. Ask the user for:
   - **Base reference**: starting point for comparison (branch, tag, or commit hash).
   - **Target reference**: end point for comparison (branch, tag, or commit hash).
2. Validate that both references exist in the repository.
3. Gather data:
   - List of changed files between base and target.
   - Commit messages between base and target.
   - Optionally, diffs for key files to understand impactful changes.
4. Analyze the changes to understand:
   - New features.
   - Bug fixes.
   - Technical improvements and refactors.
   - Affected modules or areas.
5. Produce a concise, value-focused summary suitable for non-technical stakeholders.

## Inputs

- Base reference (e.g. `main`, `develop`, `v1.0.0`).
- Target reference (e.g. feature branch name or newer tag).
- Optional:
  - Focus area (e.g. `auth/`, `billing/`) if the user wants a scoped summary.

## Outputs

- A markdown report with sections:
  - **Overview**: 1–2 sentences summarizing the main changes.
  - **Key Changes**: bullet list describing significant changes in simple language.
  - **Business Impact**: short explanation of how the changes affect users or processes.
  - **Technical Scope**: brief list of main components or directories touched.

## Example Output Shape

```markdown
# Changes from main to feature/login-flow

## Overview
Introduces a new login flow and improves session handling.

## Key Changes
- New login page with email/password form.
- Session tokens are now refreshed automatically in the background.
- Error messages are clearer when credentials are invalid.

## Business Impact
Users can log in more reliably and understand why access fails, reducing support requests.

## Technical Scope
- frontend/src/features/auth/*
- backend/src/routes/auth/*
```

Use this skill whenever you need to translate low-level diffs into a human-friendly change summary.


---
name: release-assistant
description: Automates changelog preparation and npm version-based releases for Node.js projects in this repo.
---

# Release Assistant

This skill supports **Node.js-style releases** (including changelog updates and `npm version` tagging).

## When to Use

- Preparing a new release (patch, minor, major).
- Updating `CHANGELOG.md` from recent commits.
- Coordinating `npm version`, git tags, and pushes.

## Release Types

- **patch** – bug fixes and minor changes (X.Y.Z → X.Y.(Z+1)).
- **minor** – new backward-compatible features (X.Y.Z → X.(Y+1).0).
- **major** – breaking changes (X.Y.Z → (X+1).0.0).

## Workflow (High-Level)

1. Ask which release type should be created.
2. Read `package.json` to get the current version.
3. Compute the next version based on the chosen type.
4. Find the previous tag and list commits since that tag.
5. Categorize commits into "Added / Changed / Fixed / Removed".
6. Prepend a new section to `CHANGELOG.md` with date and version.
7. Optionally:
   - Commit the changelog.
   - Run tests.
   - Run `npm version <type>`.
   - Push code and tags.

All code, commands, and changelog text MUST be in English.

For complete command examples and edge-case handling, see the original skill in `~/.cursor/skills/release-assistant/SKILL.md`.


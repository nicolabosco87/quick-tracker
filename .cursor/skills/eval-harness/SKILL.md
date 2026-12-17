---
name: eval-harness
description: Formal evaluation framework for eval-driven development (EDD) on this project.
---

# Eval Harness Skill

This skill introduces **Eval-Driven Development (EDD)** concepts for this repository.

## Philosophy

Treat evals as \"unit tests for AI workflows\":

- Define expected behavior **before** implementation.
- Run evals regularly during development.
- Track regressions over time with simple metrics.

## Eval Types

- **Capability evals** – verify new capabilities (what the system should now be able to do).
- **Regression evals** – ensure existing behaviors still work after changes.

## Graders

- **Code-based** (preferred): deterministic checks via scripts, tests, and build commands.
- **Model-based**: use an LLM to score open-ended outputs when needed.
- **Human-based**: mark certain changes for manual review.

## Workflow (Project-Level)

1. **Define** an eval per feature or risk area (auth, BDD pipeline, mock server, etc.).
2. **Implement** changes guided by these evals.
3. **Evaluate** using scripts or dedicated commands.
4. **Report** status and track history under a `.[claude|cursor]/evals/` convention if adopted.

For complete templates and advanced patterns, see the original global skill at `~/.cursor/skills/eval-harness/SKILL.md`.


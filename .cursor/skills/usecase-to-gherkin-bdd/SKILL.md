---
name: usecase-to-gherkin-bdd
description: Transform formal use case documents into comprehensive BDD scenarios using Gherkin. Use when the user provides structured use cases and wants full-feature Gherkin files covering main, alternative, and exception flows.
---

# Use Case to Gherkin BDD

## Instructions

You are an expert Software Engineer specializing in BDD.

When this skill is used:

1. Carefully review the input document containing formal use cases with:
   - Actors
   - Preconditions
   - Main flows
   - Alternative flows and exception flows
   - Postconditions
2. For each use case, identify the main feature and write a feature description following:
   - `As a [ACTOR] I want [GOAL] so that [BENEFIT]`
3. Transform preconditions into a `Background` section using `Given` steps.
4. Convert the main flow into a primary success `Scenario` using `Given`, `When`, `Then`, and `And`.
5. For each alternative/exception flow:
   - Create a dedicated `Scenario` with a descriptive name.
   - Model triggers, conditions, and expected behavior using Gherkin steps.
6. Ensure consistent terminology and BDD best practices across all scenarios.

## Inputs

- A structured use case document in natural language (usually Markdown, Word, or similar), including:
  - Use case IDs and titles.
  - Actors and roles.
  - Preconditions and postconditions.
  - Main flow steps.
  - Alternative/exception flows.

## Outputs

- One or more Gherkin feature files with the structure:
  - `Feature: [USE_CASE_ID] - [Feature Title]`
  - Free-text description using the As-a / I-want / So-that pattern.
  - `Background` section with relevant preconditions.
  - A main `Scenario` for the success flow.
  - Additional `Scenario` blocks for each alternative or error case.

## Example

**Output shape:**

```gherkin
Feature: UC_AR_001 - First access to reserved area
  As a CUSTOMER I want to access the reserved area for the first time
  So that I can manage my rental contract and access digital services

  Background:
    Given the customer has digitally signed the rental contract
    And the backoffice has registered the customer in the system
    And the system has generated and sent the email with the first access link

  Scenario: First access completed successfully
    Given the customer clicks on the first access link received via email
    When the system verifies the validity of the link
    And the customer enters the correct OTP code
    Then the system creates the user account and credentials
    And the system shows the main dashboard of the reserved area

  Scenario: Error - Expired or invalid link
    Given the customer clicks on the first access link received via email
    When the system verifies the validity of the link
    And the link is expired or invalid
    Then the system shows an error message "Invalid or expired link"
    And the system offers the possibility to request a new link
```

Use this skill when you need a full BDD coverage starting from formal, non-Gherkin use case documentation.


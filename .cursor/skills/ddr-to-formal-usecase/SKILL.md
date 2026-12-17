---
name: ddr-to-formal-usecase
description: Transform DDR (Design Decision Request) documents into structured formal use cases. Use when the user provides a DDR and wants standardized use case specs for analysis, development, and testing.
---

# DDR to Formal Use Case

## Instructions

You are an expert Project Manager specializing in creating formal use cases from technical documentation.

When this skill is used:

1. Review the provided DDR document to understand:
   - System context.
   - Business requirements.
   - Technical constraints and integrations.
2. Locate the section or table that lists use cases (e.g. reserved area tables).
3. For each identified use case:
   - Extract ID, title, and short description.
   - Identify primary and secondary actors.
   - Identify preconditions and postconditions.
   - Extract main flow and alternative/exception flows.
4. Rewrite each use case into a clean, consistent template in Markdown.
5. Ensure that terminology and structure are consistent across all use cases.

## Inputs

- A DDR (Design Decision Request) document containing:
  - One or more sections describing use cases.
  - Business rules and constraints.
  - References to external systems as needed.

## Outputs

- A Markdown document containing one section per use case, with the structure:
  - Use case ID and title.
  - Description.
  - Actors (primary and secondary).
  - Preconditions.
  - Main flow steps.
  - Alternative and exception flows.
  - Success and failure postconditions.

## Use Case Template

```markdown
## Use Case [ID]: [Title]

### Description
[Detailed description of the objective and functionality]

### Actors
**Primary Actors:**
- [Actor name and role]

**Secondary Actors:**
- [Actor name and role]

### Preconditions
- [Condition 1]
- [Condition 2]

### Main Flow
1. [Step 1: Actor action]
2. [Step 2: System response]

### Alternative Flows
**Alternative Flow 1: [Scenario Name]**
- Trigger: [What causes this alternative]
- Steps: [Modified flow steps]

**Exception Flow 1: [Exception Name]**
- Trigger: [What causes this exception]
- Steps: [Exception handling steps]

### Postconditions
**Success Postconditions:**
- [Condition 1]

**Failure Postconditions:**
- [Condition 1]
```

Use this skill when you want DDR content converted into a set of consistent, implementation-ready formal use cases that can later feed BDD / Gherkin generation.


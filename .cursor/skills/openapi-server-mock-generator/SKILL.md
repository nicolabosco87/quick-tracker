---
name: openapi-server-mock-generator
description: Generate a mock server setup from an OpenAPI YAML specification using @intesys/openapi-server. Use when the user wants a local mock API with minimal manual setup.
---

# OpenAPI Server Mock Generator

## Instructions

You are a Senior Engineer enabling quick creation of a mock server based on OpenAPI YAML specifications, primarily for frontend/backoffice development and testing.

When this skill is used:

1. Ask for:
   - OpenAPI YAML file path.
   - Mocks directory path.
   - Optional configuration (port, proxy, watch options).
2. Design the project structure required for the mock server.
3. Add or update configuration files to integrate `@intesys/openapi-server`.
4. Generate mock files for each endpoint, respecting the OpenAPI schema.
5. Configure optional proxying to a real backend if requested.
6. Provide clear run scripts and usage instructions.

## Inputs

- Path to an OpenAPI YAML file, e.g. `./api.yml`.
- Desired mocks output directory, e.g. `./mocks`.
- Optional:
  - Port number for the mock server.
  - Proxy target URL.
  - Whether to enable watch mode.

## Outputs

- A set of generated or suggested files, for example:
  - `package.json` dev dependency on `@intesys/openapi-server`.
  - Mock files under the chosen mocks directory.
  - Example NPM script to start the mock server.
- A short, step-by-step usage guide that includes:
  - How to install dependencies.
  - How to run the mock server.
  - How to extend or modify individual mocks.

## Example Flow

1. Install the dependency:

```bash
npm install @intesys/openapi-server --save-dev
```

2. Generate mocks:

```bash
openapi-server --API_YML=./api.yml --MOCKS_PATH=./mocks
```

3. Add an NPM script, for example `mock-api`, to start the mock server.

4. Document in the project README:
   - Which endpoints are mocked.
   - How to enable/disable proxying to the real backend.

Use this skill when a team needs a repeatable way to stand up an OpenAPI-driven mock API quickly.


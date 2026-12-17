---
name: backend-patterns
description: Backend architecture patterns, API design, database optimization, and server-side best practices for Node.js, Express, and Next.js API routes.
---

# Backend Development Patterns

This skill summarizes recommended backend patterns for APIs and server-side logic.

## API Design

- Use RESTful resource-based URLs (e.g. `/api/markets`, `/api/markets/:id`).
- Separate **repository**, **service**, and **route/handler** layers.
- Use middleware for cross-cutting concerns (auth, logging, rate limiting).

## Data Access

- Implement a `Repository<T>` interface per domain entity.
- Avoid N+1 queries by batching or joining data.
- Select only required columns (no `SELECT *` in production paths).

## Transactions & Consistency

- Use database transactions for operations that must succeed or fail together.
- Handle errors and rollbacks explicitly; surface user-friendly messages.

## Caching

- Apply cache-aside pattern with Redis (or equivalent) for hot data.
- Invalidate cache entries consistently when underlying data changes.

## Error Handling

- Centralize API error handling (e.g. `errorHandler(error, request)` function).
- Distinguish between operational errors (user input, validation) and programmer errors.

## Security & Auth

- Validate and verify JWT or session tokens on every protected route.
- Use role-based helpers (e.g. `hasPermission(user, permission)`).

The full reference implementation, including SQL/Redis/Rate limiting examples, is available in `~/.cursor/skills/backend-patterns/SKILL.md`.


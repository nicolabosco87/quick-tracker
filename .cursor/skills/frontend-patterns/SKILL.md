---
name: frontend-patterns
description: Frontend development patterns for React, Next.js, state management, performance optimization, and UI best practices.
---

# Frontend Development Patterns

This skill collects **recommended patterns** for React/Next.js code in this project.

## Component Patterns

- Prefer **composition over inheritance**.
- Use **compound components** for complex widgets (Tabs, Card, Modal).
- Consider **render props** only when composition is not sufficient.

## Custom Hooks

- Extract reusable stateful logic into hooks (e.g. `useToggle`, `useQuery`, `useDebounce`).
- Use `useCallback` and `useMemo` to avoid unnecessary re-renders where it matters.

## State Management

- Start with local state.
- Use context + reducer when sharing state across a subtree.
- Keep reducers small and explicit in how they update state.

## Performance

- Memoize expensive computations and pure presentational components where profiling shows a need.
- Use code splitting and lazy loading for heavy components.
- For long lists, consider virtualization.

## Forms & UX

- Model forms as controlled components with validation.
- Provide clear error messages and visual feedback.

For full code examples (Tabs, Debounce, Virtualized lists, ErrorBoundary, animations, accessibility patterns), refer to the original global skill at `~/.cursor/skills/frontend-patterns/SKILL.md`.


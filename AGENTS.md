# Shared AI agent instructions

This is the canonical project guide for every AI coding agent working in this repository. Read it before planning, editing, reviewing, or running commands. Tool-specific instruction files should reference this file rather than duplicate its rules. Follow higher-priority platform instructions and the user's explicit instructions; apply more specific directory instructions within their scope.

## Communication and execution

- Respond in Thai by default unless the user requests another language. Keep code identifiers consistent with the existing codebase.
- Complete authorized work through appropriate verification. Ask only when missing information blocks progress or an action is destructive, external, or outside the authorized scope.
- Check `git status --short` before editing. Preserve existing user changes, credentials, and unrelated files. Do not reset, clean, stash, commit, push, or deploy unless authorized.
- Use `rg` for targeted searches. Exclude dependencies and generated files. Never print `.env` contents, database credentials, tokens, personal health data, or full sensitive request payloads.
- Report what changed, what was actually verified, and remaining blockers. Distinguish local checks from staging and production results.

## Automatic skill selection

Select skills yourself; the user does not need to name one or approve routine skill use.

1. Identify the requested outcome and the affected code before choosing skills. For a trivial explanation or edit, skip skills that add no value.
2. If the user names a skill, use it when available and applicable. Otherwise use the routing table below to select the smallest useful set, based on the task rather than keywords alone.
3. Resolve each skill from `.agents/skills/<name>/SKILL.md` first. If unavailable, use `.agent/skills/<name>/SKILL.md`, then an equivalent skill advertised by the current runtime. Read the selected `SKILL.md` before applying it. Do not execute duplicate copies or assume skill contents from their names.
4. Briefly tell the user which skills you are applying and why. Read referenced files only when needed for the current task; do not load the entire skill library.
5. Apply skill guidance within the user's scope and higher-priority instructions. A skill does not authorize deployment, database writes, contacting people, or delegation. Do not spawn sub-agents unless the user or applicable instructions explicitly request delegation.
6. If a skill is missing or cannot run, state the limitation and use the best available workflow. Ask only if the missing capability prevents completion. Reassess selection when the task scope changes.

| Task or trigger | Primary skill | Add when needed |
| --- | --- | --- |
| Design or change an API contract, endpoint, pagination, or HTTP behavior | `api-design-principles` | `backend-architect` for architecture changes |
| Backend architecture, database integration, or service boundaries | `backend-architect` | `api-design-principles` for public API changes |
| Investigate a bug, exception, incorrect data, or failed runtime behavior | `debugger` | `error-handling-patterns` when changing failure handling |
| Error propagation, retries, validation errors, or recovery behavior | `error-handling-patterns` | `debugger` for an existing incident |
| Refactor existing code while preserving behavior | `code-refactoring-refactor-clean` | `test-automator` for meaningful regression coverage |
| Authentication, authorization, sensitive data, dependencies, or a security review | `security-auditor` | Relevant backend or API skill |
| Test strategy, substantial automated coverage, or regression suite changes | `test-automator` | Relevant implementation skill |
| Frontend components, interactions, or browser behavior | `frontend-developer` | `ui-ux-designer` for interaction or layout design |
| UX design, accessibility, navigation, or information hierarchy | `ui-ux-designer` | `frontend-developer` for implementation |
| Tailwind tokens, shared component styling, or a design system | `tailwind-design-system` | `frontend-developer` |
| Next.js App Router, server components, routing, or caching | `nextjs-app-router-patterns` | `frontend-developer` |
| TypeScript types, generics, or compiler issues | `typescript-pro` | Relevant implementation skill |

Examples: use `debugger` to trace a failing export; add `api-design-principles` if its response contract needs changes. Use `security-auditor` for an authorization fix. Do not apply Next.js or TypeScript guidance to this Express JavaScript backend unless the requested work actually introduces or touches those technologies.

## Repository conventions

- This project is a Node.js Express API using CommonJS JavaScript and MySQL through `mysql2`. Inspect `package.json` for current dependencies and scripts.
- Entry point: `app.js`. Keep route registration and global middleware consistent with existing ordering.
- Follow the existing separation: `routes/` for routing, `controllers/` for request handling, `models/` for data access, `validation/` for input rules, `middlewares/` for shared request controls, `helpers/` for small reusable utilities, and `config/` for configuration.
- Reuse existing authentication, API-key, role, validation, logging, and rate-limit middleware. Check each affected endpoint's intended access policy before changing it.
- Preserve existing API contracts unless a change is requested. Validate input, use parameterized SQL, avoid exposing internal errors, and do not log sensitive records.
- Confirm the actual database host and target environment before database writes. Do not assume that a local process uses a local database. Use read-only inspection first; require explicit authorization for destructive or production data changes.
- Keep changes focused. Do not migrate frameworks, convert the project to TypeScript, add dependencies, or modify sibling repositories without a task-specific reason.

## Verification

- Inspect available scripts before choosing checks. Currently `npm start` runs `node app.js` and `npm run dev` runs `nodemon app.js`; neither is a test suite.
- Use `node --check <file>` for changed JavaScript when appropriate. Run existing relevant checks if available; do not claim a test or build passed when no such script exists.
- Before running integration scripts such as `test_db.js` or starting the server, inspect their effects and connection targets. Do not trigger database writes or external side effects merely to perform a syntax check.
- For API behavior changes, verify relevant success, validation, authorization, and failure cases when the environment permits. Use authorized fixtures and avoid exposing real patient data.
- For documentation-only changes, check paths, references, skill names, and the final diff; application startup is unnecessary.
- A passing syntax check is not evidence that database access, live authentication, or production deployment works. State any verification limits directly.

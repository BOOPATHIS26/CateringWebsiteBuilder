# CateringWebsiteBuilder development instructions

## Start every development task

- Read this file, PLANS.md, and PROGRESS.md before changing the project. Use PLANS.md for scope and acceptance criteria and PROGRESS.md for the current state.
- When the user says “Start next phase,” identify the next pending phase in order, inspect the relevant files and available evidence, and present the phase plan, affected files, risks, and tests. Wait for explicit approval before implementation. A request to plan a phase is permission to analyze it.
- Once the user approves a phase, implement that phase, run its required checks, and fix implementation-related test failures. Record any blocked or unverified acceptance criteria in PROGRESS.md. Mark a phase complete only when its required checks have passed or the user has explicitly accepted a documented exception.
- Update PROGRESS.md after each phase. Include the implementation summary, changed files, architectural decisions, test outcomes, known warnings, open issues, and next recommended action. Distinguish observed evidence from previously reported results.
- Explain changes and test results in simple English. Stop at the end of the approved phase and request approval before implementing the next one.

## Project boundaries

- Work only inside CateringWebsiteBuilder. Preserve the original customer project and its production deployment.
- Keep frontend themes reusable, public business configuration centralized, and FastAPI backend source common. Shared frontend modules must be independent of any specific theme.
- Each generated customer project must contain only its selected theme and required dependencies, with an independent backend deployment and a separate database.
- Use SQLite for local development and tests. Preserve PostgreSQL support for production.
- Keep credentials in backend environment variables. Never expose credentials or connect to the existing customer's production database.
- GitHub pushes, Vercel deployments, and real email delivery require explicit approval for those actions. Use local checks and mocked email for ordinary development.
- Keep work within the approved phase and preserve existing behavior except where the phase explicitly changes it.

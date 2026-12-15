# CateringWebsiteBuilder roadmap

Use AGENTS.md for the project boundaries and approval process. PROGRESS.md records current status and evidence. Each phase ends with a test summary and a progress update.

## Phase 1 — Separate master project creation

- **Objective** — Create a clean, local builder from reusable customer project source.
- **Implementation** — Create the sibling project, copy reusable React and FastAPI source, add safe environment examples and a README, use demo business content, and install dependencies. Start with a fresh local SQLite database.
- **Restrictions** — Preserve the original project. Exclude credentials, Git history and remotes, Vercel connections, customer data and unapproved assets, and copied build or dependency folders.
- **Testing** — Check the homepage, menu, quote submission and SQLite persistence, chat, API health, frontend lint and build, and backend suite.
- **Acceptance** — The builder runs locally with its own data and documented setup, and the original customer system remains separate.

## Phase 2 — Centralized dynamic business configuration

- **Objective** — Use one authoritative set of public business values across React and FastAPI.
- **Implementation** — Define the business, menu, and content JSON files and their shared validation schema. Connect pages, metadata, quote event options, chatbot context, and notification subjects to that configuration.
- **Restrictions** — Keep secrets in backend environment variables. Preserve the UI, existing quote event IDs, database compatibility, and current API behavior.
- **Testing** — Use temporary name, phone, price, SEO, chat, and notification subject values. Verify validation errors, use mocked email, and run lint, build, and backend tests.
- **Acceptance** — One configuration edit reaches every relevant consumer, invalid input is reported clearly, and the normal demo configuration is available after testing.

## Phase 3 — Extract the Traditional theme

- **Objective** — Make the existing UI an independent Traditional theme with the same appearance and functionality.
- **Implementation** — Capture desktop and mobile baselines. Move pages, presentation components, route-to-section mapping, and theme styles into Traditional. Extract reusable quote, chat, and API logic. Load Traditional directly from App.jsx.
- **Restrictions** — Preserve markup behavior, routes, fonts, CSS order, asset URLs, and responsive layout. Keep configuration outside the theme and leave the backend unchanged unless compatibility requires a documented change.
- **Testing** — Compare before and after screenshots. Test desktop and mobile navigation, menu aliases, validation, quote persistence, chat, temporary configuration, asset loading, lint, build, and all backend tests.
- **Acceptance** — The current site still works and looks the same in the tested views. Traditional can be used with the common frontend files and backend independently of other themes.

## Phase 4 — Create the Modern theme

- **Objective** — Build a visually distinct Modern theme that provides the same catering functionality.
- **Implementation** — Add Modern pages, components, styles, and assets in a separate theme directory. Reuse public configuration and shared quote and chat logic. Use an isolated local entry or harness for verification.
- **Restrictions** — Preserve Traditional and the public API. Keep theme selection and the generator for their scheduled phases.
- **Testing** — Verify desktop and mobile layouts, configured content and metadata, menu navigation, quote validation and SQLite persistence, chat, accessibility basics, and the frontend production build. Run relevant backend checks.
- **Acceptance** — Modern has a distinct presentation, fulfills the same customer workflows, and has no dependency on Traditional presentation.

## Phase 5 — Verify the two themes share the common architecture

- **Objective** — Confirm both themes use the same configuration, API services, and FastAPI code.
- **Implementation** — Trace imports and network calls. Remove unnecessary duplication where consolidation preserves behavior. Confirm theme-independent modules have no theme imports.
- **Restrictions** — Keep presentation owned by each theme. Preserve deployment independence, data compatibility, and public API contracts.
- **Testing** — Exercise both themes with a temporary configuration and a local FastAPI instance. Verify metadata, menu prices, quotes, chat, lint, builds, and the backend suite.
- **Acceptance** — Both themes pass equivalent workflows with the same API and configuration. Shared modules have no dependency on a theme.

## Phase 6 — Theme selection and preview

- **Objective** — Let the master project select and preview its available themes.
- **Implementation** — Add a small registry, preserve the configured default, and wire selection and previews into the master project. Scope styles and assets so the two previews do not interfere.
- **Restrictions** — Keep the preview local to the master workflow. Keep generator and customer packaging work for Phase 7.
- **Testing** — Check both previews, switching, the default, invalid selections, responsive behavior, and the frontend build. Verify navigation and shared quote and chat behavior still work.
- **Acceptance** — Both themes can be selected and previewed reliably without CSS leakage or workflow regressions.

## Phase 7 — Python Project Generator

- **Objective** — Generate a standalone customer project from customer information and one selected theme.
- **Implementation** — Validate input and output paths, write one authoritative customer configuration, and package the selected theme, required frontend dependencies, common backend, and setup instructions. Include safe environment examples for an independent backend and database.
- **Restrictions** — Exclude every unselected theme and unrelated files, credentials, live data, and deployment connections. Preserve existing output directories unless replacement has explicit approval.
- **Testing** — Generate projects for each theme using sample data. Check file contents and exclusions, invalid input handling, and local startup and build.
- **Acceptance** — Each output is runnable on its own with exactly one theme and the files needed to configure its own backend deployment and database.

## Phase 8 — Verify generated customer projects

- **Objective** — Validate project isolation, production build compatibility, and deployment readiness.
- **Implementation** — Generate independent customer examples. Verify separate configuration, backend instances, and databases. Inspect frontend output and backend runtime packaging for required files.
- **Restrictions** — Use isolated databases and sample data. Production credentials and live deployment require separate authorization. Keep email mocked or disabled during ordinary verification.
- **Testing** — Run builds and backend suites, then verify navigation, SEO, chat, and quote persistence. Submit to one instance and confirm the other cannot see that quote. Check source and built output for excluded themes. Validate the intended PostgreSQL and Vercel setup with authorized test environments where available.
- **Acceptance** — Each tested project builds and runs independently, contains only its selected theme, and has clear deployment instructions. Any unverified deployment criterion is recorded before completion.


## Phase 9 — Visual Website Builder Dashboard

- **Objective** — Let a Windows user create, customize, preview, and generate a standalone customer website using graphical controls.
- **Implementation** — Add a React dashboard, local administration and preview services, project revisions, image decoding and compression, appearance controls, dynamic theme manifests, and a Windows launcher. Reuse the existing public schema, themes, and generator.
- **Restrictions** — Keep administration local and out of generated customer sites. Preserve earlier standalone builds and CLI behavior. Use sample responses for preview quotes and chat.
- **Testing** — Verify the Windows launcher, two customer projects in Chrome, forms, compressed images, isolated previews, generation and standalone startup, plus the existing frontend, generator and backend checks.
- **Acceptance** — A user can complete the customer workflow from the dashboard. Each resulting project contains its selected theme, public configuration, and independent customer backend. Preview and admin state remain scoped to the project.

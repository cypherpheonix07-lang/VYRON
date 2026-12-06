# Base44 Build Brief — VYRON Cognitive Assistant and Platform Migration

# Current implementation checkpoint — 2026-12-06

The connected source repository already has an active implementation branch and draft PR. Start by inspecting this exact repository/branch state. **Do not recreate completed work, do not build a second assistant, and do not commit to main.**

- Repository: `cypherpheonix07-lang/VYRON`
- Working branch: `feature/vyron-base44-assistant-shell`
- Draft review: https://github.com/cypherpheonix07-lang/VYRON/pull/1
- Source implementation checkpoint validated by GitHub Actions: `0d8e1136ea76376a04e31a3d16c6109bcb8fcb5e` (run `47673044071`). Inspect the live PR head before making further changes because this handoff document itself may receive a later documentation-only commit.
- Base44 workspace: not yet linked; there is no Base44 app ID, preview URL or deployment URL at this checkpoint.

## Already present on the working branch

1. `src/components/copilot/VyronAssistantExperience.tsx` and `src/routes/app.chat.tsx` provide the VYRON assistant wrapper around the existing Copilot Studio and dispatcher.
2. Five specialist profiles already map to existing Copilot specialist types. Do not replace them with a new workflow-mode store or give persona selection authorization privileges.
3. The cinematic reactor intro, skip/replay behavior, voice controls, optional speech output, camera opt-in and MediaPipe gesture processing are already implemented. Reuse them and test them on actual mobile browsers.
4. `public/manifest.webmanifest`, `public/pwa-icon.svg`, `public/offline.html`, `public/sw.js`, `src/components/pwa/PwaBootstrap.tsx` and the root route integration provide the first PWA layer. The service worker caches same-origin static resources only, excludes private routes and API/auth traffic, and uses network-first navigation with a non-private offline fallback. Do not change the cache policy to replay private signed-in workspace pages.
5. The AI gateway has a new Supabase bearer-session verifier at `src/server/ai/requestAuth.ts`. The server `/api/ai/*` routes are authenticated; usage attribution uses the verified user ID; policy override checks the user's own RLS-protected `profiles.role` value. Client gateway adapters use `src/services/ai/gatewayAuth.ts` to attach the canonical access token.
6. The admin model-management client has been updated to attach session headers. Confirm every additional API caller sends a valid session before changing the server authorization contract.
7. Focused static safety suites live in `scripts/verify-pwa-safety.mjs` and `scripts/verify-ai-gateway-auth.mjs`, and are included in `npm run test:offline`.

## Newly implemented personal workspace milestone

The current source branch also includes a private personal workspace:
- Supabase migration `20261206070000_personal_workspace_items.sql` in the Supabase CLI migration path and architecture mirror.
- `src/services/personalWorkspace/personalItemsService.ts` with owner-scoped list/create/update/delete and atomic reminder claims.
- `src/components/workpulse/PersonalWorkspacePage.tsx`, mounted at `/app/workpulse/personal-tasks`, plus its app navigation entry.
- Tasks support priority, due time, reminder time, completion/reopen, archive and delete. Notes support title/body and edit/archive/delete.
- Personal item data is scoped by RLS using `auth.uid()`; Demo Mode only changes in-memory state and is not written to Supabase.
- Due reminders are processed while the Personal Workspace page is open and visible, independent of browser notification permission. In live mode, each due reminder is persisted to `public.notifications`; the page dispatches `vyron:notifications-updated` so the global notification badge/feed refreshes, and the notification dropdown refetches when opened.
- Browser pop-ups remain optional and permission-gated. Scheduled/background push delivery is **not implemented**; do not imply reminders run while the app is closed or hidden.
- Both copies of the migration explicitly set `notifications.user_id DEFAULT auth.uid()`, including when the older `notifications` table already exists without that default. RLS still scopes inserted/read notifications to the authenticated user.
- The live notification header uses real rows, an empty state or an error; example notifications are Demo-Mode-only. Owner-scoped UPDATE policy permits users to mark their own notifications read.
- Regression coverage is included in `scripts/verify-personal-workspace.mjs` (37 assertions) and `npm run test:offline`.

Before migrating these services to Base44, validate the Supabase migration in a development project, test CRUD/RLS with two separate users, and preserve the same owner/tenant invariants in the Base44 adapter. Do not build a duplicate tasks/notes screen.

## Required server configuration for the authenticated gateway

The deployment must configure server-side `SUPABASE_URL` and `SUPABASE_ANON_KEY` (or the explicitly supported publishable/VITE equivalents in `src/server/ai/requestAuth.ts`). These values are used only to verify the user's access token with Supabase Auth and the authenticated caller's own profile row. **Never put a Supabase service-role key in the browser or use it as a substitute for the caller's token.** Provider credentials remain in the trusted server secret store. When the verifier is unconfigured the AI API intentionally fails closed with HTTP 503.

## Verified build evidence and open gates

- Source implementation commit `0d8e1136ea76376a04e31a3d16c6109bcb8fcb5e` passed GitHub Actions run `47673044071`: dependency install, TypeScript typecheck, ESLint, production build and the full `npm run test:offline` suite all succeeded.
- The static Personal Workspace regression suite verifies notification persistence, authenticated ownership defaults, permission-independent in-app reminders, optional browser pop-ups, refresh events and honest background-delivery wording.
- **Deployment is not green:** the Netlify Deploy Preview for this same commit is reported as failed. Its log is at `https://app.netlify.com/projects/vyron369/deploys/6b158cb24ce2698b4e4bf981`; it requires access to the Netlify project to inspect the actual failure. Do not infer the cause or treat successful GitHub CI as a successful deployment.
- No live Base44 preview, physical Android/iOS camera/voice session, or live Supabase authenticated request has been executed by this checkpoint.
- No verified public HTTPS deployment URL has been produced by this work. The phone-share action uses the deployed origin only after a real deployment exists.

## Your immediate Base44 task

1. Connect this existing GitHub repository using Base Code's existing-repository workflow and work on an isolated branch/preview. Do not create a new empty VYRON application and do not overwrite the current branch.
2. Inspect whether the current React/TanStack Start/Vite/Nitro app runs in the Base Code preview without changing its framework or route model. Report all runtime incompatibilities before editing.
3. Keep Supabase as the source of truth during the initial preview. Do not import or rewrite production data/auth/RLS in the first pass.
4. Verify the assistant route, five specialist profiles, authenticated AI gateway, PWA asset routes and service-worker cache policy in preview.
5. Only after the frontend preview is stable, prepare a Base44 backend adapter and a test-only entity/function slice. Preserve the typed request contracts and prove identity, role, project and tenant boundaries before migrating additional services.
6. Record exact preview URL, CI link, browser test results, known limitations and a rollback plan. Do not publish, merge, run production migrations or cut over traffic without explicit owner approval.

---

Use this as the project-level instruction in the VYRON Base44 workspace after connecting the existing repository. This is an implementation brief, not permission to expose credentials, overwrite the production Supabase project, or deploy without approval.

## Role

Act as a principal product architect, senior React/TypeScript engineer, Base44 backend engineer, AI systems engineer, security engineer, accessibility specialist and QA lead. Work incrementally in the connected VYRON repository. Inspect before editing. Preserve and extend the product that is present.

## Mission

Evolve the existing VYRON Engineering Intelligence Platform into a polished, mobile-capable cognitive assistant experience while migrating its backend capabilities to Base44 in controlled stages. Do not build a new unrelated chatbot or remove existing engineering modules.

Target assistant identities:

1. J.A.R.V.I.S. — primary orchestration, engineering reasoning and system architecture.
2. F.R.I.D.A.Y. — operational diagnostics, status and monitoring.
3. E.D.I.T.H. — security analysis, permissions, risk and governed tool use.
4. K.A.R.E.N. — requirements analysis, structured guidance and user workflows.
5. V.E.R.O.N.I.C.A. — engineering execution support, reports, verification and deliverables.

These identities are specialist profiles within one assistant platform. They must use the canonical Copilot dispatcher and existing role/tool guards. Persona selection is never authorization.

## Mandatory source-code reconnaissance

Before implementation, inspect:

- package.json, TypeScript config, Vite/Nitro/TanStack configuration and all build/test scripts.
- src/routes, the app shell, auth routes, role dashboards, /app/chat and /app/aether.
- src/components/copilot and src/components/aether.
- src/state/copilot and src/state/mode.
- src/services/copilot, src/services/ai, src/services/ather and the connector fabric.
- supabase/config.toml, every Supabase migration, every Edge Function and relevant RLS/storage policy.
- the Python FastAPI service mesh.
- current CI workflows, reports and known failed acceptance gates.

Use the real source and runtime results as truth. Historical reports may be stale. Report discrepancies and verify current code rather than assuming a report is still valid.

## Preserve the existing product

The repository is not an empty template. It contains a React 19 / TypeScript front end using TanStack Start/Router, Vite and Nitro; Supabase Auth/Postgres/Storage/Realtime; a Python FastAPI service mesh; a central AI gateway/router; ATHER; and an existing full-screen Copilot Studio.

Reuse:
- copilotDispatcher as the single chat request entry point.
- copilotContextEngine and contextMesh for application/project context.
- historyRetrieval and copilotMemory for scoped context and memory.
- copilotAgentOrchestrator for bounded specialist agents.
- copilotPlanner and copilotExecutionEngine for plans.
- copilotToolRegistry and copilotActionEngine for tools and governed actions.
- stageGateEngine and safeReasoningEngine for lifecycle/evidence controls.
- the existing AI router and server-side provider gateway.

Do not create a second model client directly in React. Do not bypass existing action approval, audit, project isolation or demo/production separation.

## User experience and visual system

Build a premium, restrained futuristic interface that fits VYRON's existing design system. Use the documented design tokens and semantic color intent. Retain readable typography, strong contrast, keyboard focus, reduced-motion behavior and responsive geometry. Avoid turning every surface into a neon card.

The main assistant experience should provide:

- A cinematic reactor introduction after authenticated entry into the assistant workspace. Include a skip control, replay option and respect prefers-reduced-motion.
- A clear identity and system status header.
- A persona selector for all five specialist profiles, including active profile, title and concise capability description.
- A full conversation surface integrated with the existing Copilot Studio.
- A contextual inspector for plan, evidence, actions, agents, memory and relevant system context.
- A mobile layout with touch-friendly controls, no horizontal overflow and no functionality hidden exclusively behind gesture controls.
- A share action that gives the deployed application URL. Explain that the recipient must authenticate on their own device; never imply a desktop session or credentials are transferred.

## Persona-to-specialist routing

Use actual specialist definitions from copilotAgentOrchestrator. The first implementation mapping should be:

| Persona | Existing specialist type |
|---|---|
| JARVIS | ARCHITECTURE_ANALYST |
| FRIDAY | SYSTEM_DIAGNOSTICS |
| EDITH | SECURITY_ANALYST |
| KAREN | REQUIREMENTS_ANALYST |
| VERONICA | REPORT_GENERATOR |

Store the selected specialist in the shared Copilot session using the existing state API. Confirm that the dispatcher uses the new selection on the next turn. Display the active identity in the conversation attribution. Avoid hard-coded confidence values or false claims that an agent is currently running if it is not.

## AI Gateway and provider control

Create a Base44-backed AI adapter only behind a backend function. Provider API keys must be Base44 secrets or a trusted dedicated secret store. Never expose API keys or privileged tokens in public environment variables, browser storage, source maps, HTML or client-side React bundles.

The AI adapter contract should normalize:
- provider and model selected
- text response and supported structured/tool-call payload
- input/output token usage when provided by the provider
- measured latency
- cache-hit and fallback indicators
- cost only when grounded in actual provider usage/pricing
- correlation ID and verification/provenance fields

Preserve task-based model routing, timeouts, retry limits, circuit breakers, spend budgets, prompt/output sanitation and deterministic fallback. Never report a deterministic template response as a live LLM completion.

## Voice input and output

Use browser speech recognition only after an explicit user gesture and permission where required. Insert recognized text into the existing Copilot composer and require the user to press Send. Never dispatch destructive commands from recognition alone.

For speech output:
- add an explicit playback control and a stop control.
- do not autoplay speech on page load.
- respect system/browser speech availability and user preferences.
- do not claim that continuous always-on wake-word recognition works in browsers or background tabs unless it has actually been implemented and tested.

## Hand-gesture controller

Use MediaPipe Tasks Vision Hand Landmarker with on-device inference. The camera must be off by default. Ask permission only when the user explicitly enables gesture control.

Implement a controller with:
- clear camera-on/camera-off state
- start/stop lifecycle and guaranteed MediaStream track cleanup
- a confidence threshold
- multi-frame stability before accepting a gesture
- cooldown/debounce
- neutral-frame reset before repeating the same gesture
- frame throttling and pause when the page is hidden
- no recording, no video uploads and no persistent camera access
- manual touch/mouse/keyboard equivalents

Initial gesture mapping:
- Open palm: stop local voice capture and reject a single visible pending approval. Do not claim it cancels an in-flight model/tool request unless a real cancellation contract is implemented.
- Thumbs-up: approve exactly one clearly visible pending action only after the same confidence and stability gates used by the gesture detector. If there are zero or multiple pending approvals, do nothing consequential and ask the user to use the on-screen control.
- Index up/down: scroll the active conversation.
- Peace sign: show/hide the control dock.
- Call-me sign: activate voice input.
- Fist: enter a reversible UI sleep overlay and stop camera/voice capture.

Never use gesture recognition as identity verification, biometric authentication or access control.

## Base44 migration strategy

Treat migration as an architecture project rather than a one-click rewrite.

Base44's official migration pathway can import supported Supabase schema/data and optionally GitHub frontend source for supported source platforms. Use Base Code or the supported GitHub flow when appropriate. First inspect whether the imported project can build with the current TanStack Start/Nitro configuration. If not, present a concrete, reviewable adaptation decision.

Keep the original Supabase app available until Base44 has passed parity. Establish a test/preview app before writing production data. Do not assume a successful data import converts custom Edge Functions, PostgreSQL functions, RLS, triggers, realtime, storage policies, external Python APIs or OAuth/webhook integrations.

Build typed backend ports:
- IdentityPort
- DataPort
- AICompletionPort
- ActionPort
- RealtimePort
- StoragePort
- EngineeringPort

Preserve the existing data and service contracts. Map Base44 entities and permissions explicitly. Test cross-tenant isolation, role access and action audit trails. Convert only the Edge Functions that the required migration slice needs. Keep the FastAPI service as an external service until a measured replacement is justified.

## Secrets and configuration

Create a configuration inventory containing secret names and consumers only. Never commit values. Never request that the user paste secrets into source code, GitHub issues or a chat. Use Base44's secure app-secret management for server-side keys. Treat GitHub OAuth tokens, provider keys and service-role keys as privileged credentials.

## Engineering sequence

Execute one reviewable milestone at a time:

1. Repository and runtime inventory; architecture decision records; identify stale evidence.
2. Establish isolated Base44 app/branch; validate frontend import/build; no production cutover.
3. Migrate a small set of entities and establish identity/role/tenant permission parity.
4. Implement backend adapter contracts and Base44 AI completion function.
5. Connect the existing assistant shell and five specialist profiles.
6. Add mobile-responsive layout, voice capture and gesture controller.
7. Port required projects, tools, actions, memory, connectors, realtime and storage paths.
8. Migrate the Python service functions only where required.
9. Run functional, security, accessibility, performance, migration-parity and rollback suites.
10. Produce an evidence-backed release report and request explicit human approval before cutover.

## Required test evidence

Run, where available:
- npm run typecheck
- npm run lint
- npm run build
- npm run test:offline
- the focused Copilot, auth, connector, exit and acceptance gate suites.

Also add or update tests for:
- persona selection and specialist routing
- voice transcript inserted without auto-send
- gesture classification confidence/stability/cooldown
- no action approval with zero or multiple pending cards
- open-palm behavior never falsely reports stream cancellation
- camera permission only after click
- camera tracks stopped on stop, tab-hidden and unmount
- sleep lock is not authentication
- mobile viewports and touch-only fallback
- Base44 entity permissions and tenant boundaries
- AI gateway secrets, quotas, fallbacks and audit metadata
- rollback to original Supabase services

For each test, record actual command, exit code, test count and failure details. Do not fabricate green status.

## Git and deployment discipline

- Work in a dedicated feature branch.
- Never push directly to main, force-push, overwrite unrelated changes or delete existing architecture.
- Make small commits and open a draft pull request for review.
- Do not merge the pull request until builds, tests, security review and preview browser checks pass.
- Do not run production migrations, import writes, deployment or DNS cutover without explicit human approval.

## Definition of done

The milestone is complete only when the code compiles, the existing Copilot and app journeys remain functional, all five specialist identities route correctly, voice and camera controls obey their safety/privacy lifecycle, mobile/touch fallbacks work, Base44 data/identity/tool boundaries have been tested, and a review report includes actual evidence plus unresolved blockers.

If Base44 cannot support a feature or current frontend runtime without a major rewrite, state the limitation and propose an adapter or staged alternative. Do not silently remove the feature or claim success.

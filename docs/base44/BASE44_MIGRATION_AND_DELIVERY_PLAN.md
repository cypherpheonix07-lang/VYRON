# VYRON → Base44 Migration and Delivery Plan

**Status:** Discovery complete · Assistant UI, PWA, AI gateway authentication and Personal Workspace reminder milestone implemented on `feature/vyron-base44-assistant-shell` · GitHub CI green at source checkpoint `0d8e1136ea76376a04e31a3d16c6109bcb8fcb5e` · Netlify preview still failing · Base44 workspace not yet linked  
**Repository:** cypherpheonix07-lang/VYRON  
**Audited default branch:** main  
**Audit date:** 2026-12-06

## 1. Executive decision

Do not replace VYRON with a fresh Base44 starter and do not treat the existing application as an empty chatbot project.

The inspected repository is a mature React/TypeScript engineering platform. Its production frontend is React 19 with TanStack Start/Router, Vite 8 and Nitro. It already has Supabase authentication, PostgreSQL data, storage/realtime integration, Supabase Edge Functions, and a separate Python FastAPI service mesh. It contains 90 numbered architecture domains and a large route/component/service inventory.

The existing AI surface is already substantial:

- /app/chat mounts CopilotFullScreenStudio.
- /app/aether mounts AetherControlCenter.
- copilotDispatcher is the common entry point for chat requests.
- copilotContextEngine, contextMesh, historyRetrieval, copilotMemory, copilotAgentOrchestrator, copilotPlanner, copilotExecutionEngine, copilotToolRegistry, copilotActionEngine, and stageGateEngine already provide context, memory, bounded agents, plans, governed tools, approval and lifecycle controls.
- aiRouter selects Claude, OpenAI, OpenRouter, Kimi or deterministic fallback adapters.
- The server gateway already handles provider routing, usage metering, semantic/exact cache, budget caps, response provenance and artifact storage.

**Recommended path:** use Base44 as the target app/runtime only after a controlled migration assessment. Preserve the current app and Supabase project as the baseline until functional parity is proven. Start with a preview/test environment. Migrate or adapt service by service; do not switch production traffic simply because the import wizard completes.

## 2. What Base44 can import versus what must be engineered

Base44's official Lovable migration path can read a connected Supabase project's schema and selected data, and can optionally import frontend source from GitHub. Its migration page says the importer reads the source Supabase project without modifying it. Base44 also documents a separate Base Code workflow for connecting an existing GitHub repository and working on it with AI.

That is a useful starting point, but it does not prove that every custom VYRON runtime contract is automatically migrated. Treat the following as separate workstreams:

| Existing VYRON capability | Migration treatment | Required evidence before cutover |
|---|---|---|
| React pages and UI components | Import through the supported GitHub/Base Code or Lovable flow, then resolve router/build/runtime incompatibilities | Every existing route renders; all major user journeys pass |
| Supabase tables and records | Use the supported importer only after selecting and reviewing entities | Row-count reconciliation, representative record checks, relationship and constraint review |
| Supabase Auth / OAuth / profile bootstrap | Recreate and configure Base44 identity only after defining a user migration and sign-in transition plan | Sign-up, sign-in, callback, password reset, role routing, MFA policy and account continuity tests |
| PostgreSQL RLS / tenant policy | Re-express as Base44 entity/data permissions and backend authorization; do not assume a direct semantic translation | Adversarial cross-user and cross-role read/write tests |
| Supabase Edge Functions | Port each required function to a Base44 backend function or keep it behind a secured external service during transition | Contract tests for request/response, authentication, quotas, retries, logs and secrets |
| Realtime channels / broadcasts | Map to Base44 supported events/workflows or retain a compatible event service | Reconnect, delivery, duplicate, ordering and tenant-isolation tests |
| Python FastAPI engine | Keep as a separately hosted service or deliberately port only the required functions | Health checks, latency/error budget, auth between services, network policy |
| GitHub OAuth, webhook and repository tooling | Reconnect through Base44 connectors/custom OAuth or keep the current connector service | Scope review, token custody, webhook signature checks, repo-level permission tests |
| LLM provider routing | Port behind server-side functions; keep keys in Base44 app secrets or a dedicated secret manager | Provider fallback, timeout, rate/cost metering, redaction and budget tests |
| Local gesture/voice controls | Keep in the browser UI; no server-side webcam forwarding | Permission prompts, opt-out, mobile fallback, reduced-motion and cleanup tests |

## 3. Non-negotiable architecture invariants

1. **Preserve the existing VYRON source of truth until cutover approval.** Do not delete or overwrite Supabase resources during import.
2. **No provider credentials in browser bundles.** Claude, OpenAI, OpenRouter, GitHub and service credentials must be used only from a trusted backend.
3. **Personas are not permissions.** JARVIS, FRIDAY, EDITH, KAREN and VERONICA select specialist prompts/capability profiles. They never grant user, tenant or tool authority.
4. **Keep one canonical request path.** The existing dispatcher is the current common chat entry point. A Base44 adapter must not create a competing direct model-call path from UI components.
5. **Consequential writes require visible approval.** Preserve preview, approval, reject, audit and postcondition checks.
6. **No fabricated telemetry or evidence.** Distinguish live observations, configured services, deterministic fallbacks, estimates and unavailable capabilities.
7. **Camera is opt-in and local.** Hand landmarks are processed in the browser. Do not record or upload video. Stop camera tracks on disable, lock, route exit and tab visibility change.
8. **Voice is review-before-send.** Browser speech recognition may populate the composer but must not silently dispatch a command.
9. **Demo and production contexts stay isolated.** Do not share demo memories, data, connectors or approvals with normal mode.
10. **No destructive migration or deployment without explicit human go/no-go.**

## 4. Base44 migration workflow

### Phase A — connect and baseline

1. In Base44, use the supported existing-project flow:
   - For the Lovable-style migration, connect the VYRON Supabase project and GitHub repository, then review which database entities will be imported.
   - Alternatively, use Base Code to connect cypherpheonix07-lang/VYRON and work on the existing repository.
2. Do not paste Supabase service-role credentials into GitHub, issue comments, source files or chat prompts. Enter a credential only into Base44's official secure migration form when that form explicitly requests it.
3. Before importing, capture the Supabase schema, selected table row counts, auth configuration, bucket policies, Edge Function names, environment secret names and current deployment URLs.
4. Confirm Base44 can build the repository's TanStack Start/Nitro entrypoint. If it cannot, choose a deliberate frontend adaptation plan or preserve the current VYRON frontend and use Base44 as a service layer. Do not silently rewrite routes to a different router.

### Phase B — isolated import

1. Create a Base44 development/test app or branch.
2. Import a small representative entity set first: profiles, projects and the AI usage/artifact/routing data required by the selected workflow. Validate each table before importing the rest.
3. Map user identity and roles explicitly. The current app contains Student, Faculty, Working Professional, Admin, Startup and Reviewer roles. Preserve the actual access decisions, not just role labels.
4. Map tenant and project boundaries. Rebuild and test permissions for reads, inserts, updates, deletes, exports, uploads and function invocations.
5. Import source code through the official route, then restore required dependencies and environment configuration without committing credentials.

### Phase C — backend compatibility layer

Build a typed adapter boundary so UI components remain independent of the backend vendor:

- IdentityPort: current user, session lifecycle, OAuth callback, logout and role claims.
- DataPort: profiles, projects, copilot sessions/messages, memories, tasks, notes and settings.
- AICompletionPort: server-side model routing, normalized responses, usage and cost metadata.
- ActionPort: preview, approval, reject, execute, idempotency and audit receipts.
- RealtimePort: typed event subscription, reconnect and duplicate protection.
- StoragePort: upload, signed URL, download and tenant-scoped access.
- EngineeringPort: repository inspection, code health, analysis jobs and report generation.

Implement a Supabase adapter first and a Base44 adapter second. Keep contracts identical and use test fixtures to compare their observable behavior. This allows a phased migration and a rollback path.

### Phase D — service porting order

Port only services needed by the user journeys being moved. Suggested order:

1. Chat completion and provider secrets.
2. User/profile lookup and roles.
3. Conversation/session persistence and memory.
4. Governed tool/action approvals and audit history.
5. Projects, requirements and engineering reports.
6. GitHub connector/OAuth and webhooks.
7. Notifications and scheduled workflows.
8. Remaining analytics, billing and admin services.

For each Edge Function, write down the original request and response contract before porting it. Do not assume Deno/Supabase environment APIs, PostgREST behavior, PostgreSQL functions, triggers or RLS rules work unchanged in a Base44 function.

### Phase E — dual-run and parity

Run the original Supabase implementation and the Base44 preview against controlled test fixtures. Compare:
- auth/user/role resolution
- project ownership and tenant boundaries
- chat request, response and model/provider attribution
- token usage, cost and fallback indication
- action approval and rejection state transitions
- conversation history and memory scope
- connector scopes, webhook verification and audit events
- uploads, downloads and storage permissions
- timeouts, retries, duplicate requests and network disconnects

Record each mismatch in a parity ledger with severity, owner, remediation and retest evidence. Do not use production users as migration test fixtures.

### Phase F — cutover and rollback

Cut over only when all critical journeys pass and a human approves. Keep the old Supabase resources and deployment available during the rollback window. Use a controlled migration checkpoint, maintenance/compatibility window if required, final delta sync for records, DNS/domain decision, and an explicit rollback trigger. Never run simultaneous writes to both backends without an idempotent reconciliation design.

## 5. First user-facing milestone

The first branch adds a wrapper around the existing Copilot rather than replacing it:

- Five selectable specialist identities: JARVIS, FRIDAY, EDITH, KAREN, VERONICA.
- Cinematic reactor boot overlay with skip and replay behavior.
- Phone share link generated from the deployed origin.
- Opt-in camera permission and MediaPipe hand landmark processing.
- Four-frame stability threshold, confidence threshold and gesture cooldown.
- Voice input via browser speech recognition, inserted into the existing composer for review.
- Camera cleanup and stop behavior.
- A sleep overlay that is explicitly a convenience lock, not an authentication feature.
- Approval gestures require exactly one visible pending approval. Otherwise, the user must use the on-screen approval card.

Gesture mapping currently implemented:
- Open palm: stop voice and reject a single pending approval; it does not claim to cancel every running tool or interrupt the model stream.
- Thumbs up: approve only one clearly visible pending action when the landmark confidence threshold is met.
- Index up/down: scroll the chat stream.
- Peace sign: collapse/expand the profile/control dock.
- Call-me sign: begin voice input.
- Fist: enter the reversible sleep overlay.

### Current Personal Workspace and reminder delivery update — 2026-12-06

The working branch also contains a private tasks-and-notes workspace at `/app/workpulse/personal-tasks`. Its CLI migration and architecture-folder mirror create `public.personal_items`, owner-scoped RLS and due-reminder indexing. Demo data remains in component memory only.

Reminder behavior now has a durable in-app path:
- When the page is open and visible, due open tasks are atomically claimed.
- In live mode, a due reminder is inserted into `public.notifications` for the signed-in user. The migration sets `notifications.user_id DEFAULT auth.uid()` explicitly so the insert works even when an earlier VYRON migration created the table without a default.
- A same-tab `vyron:notifications-updated` event refreshes the global badge/feed, and opening the notification dropdown also refetches current rows.
- Browser notification pop-ups are optional. No background scheduler or push service is implemented; reminder checks do not run while VYRON is closed or the page is hidden.

The current offline verification suite includes 37 static assertions for this feature. GitHub Actions run `47673044071` passed dependency install, TypeScript, ESLint, production build and offline suites for source commit `0d8e1136ea76376a04e31a3d16c6109bcb8fcb5e`.

**Deployment caveat:** Netlify reports its Deploy Preview failed for that source commit. The deploy log is available only through the Netlify project: `https://app.netlify.com/projects/vyron369/deploys/6b158cb24ce2698b4e4bf981`. The failure cause has not been verified. Base44 remains unlinked, and no live Base44 preview, live Supabase test or physical mobile camera/voice session has been completed.

## 6. Acceptance checklist

### Existing-platform regression
- [ ] /login, /register, /onboarding and all role dashboards still work.
- [ ] /app, /app/chat, /app/aether, /app/projects, /app/settings and connector routes still render.
- [ ] Existing Copilot single-dispatch behavior, plans, specialist routing and evidence receipts remain intact.
- [ ] Normal/demo isolation remains intact.

### Assistant experience
- [ ] Each persona switches the selected specialist in the shared Copilot store.
- [ ] The selected persona is reflected in the assistant header and response attribution.
- [ ] Intro is skippable, replayable and respects reduced motion.
- [ ] Speech inserts draft text only; Enter/Send is still a deliberate user action.
- [ ] Camera permission appears only after explicit click.
- [ ] Gesture actions require stable frames, sufficient confidence and cooldown.
- [ ] Open palm rejects only a single pending approval and does not misrepresent execution cancellation.
- [ ] Thumbs up cannot approve if zero or multiple pending approvals exist or the card is not visible.
- [ ] Camera tracks stop on disable, hidden tab and unmount.
- [ ] Mobile viewport has no horizontal overflow; touch controls remain fully available without camera permission.
- [ ] Phone share link uses the deployed HTTPS origin, not an unusable localhost URL.

### Base44 parity
- [ ] Every imported entity has explicit permission rules.
- [ ] User and role mapping has been verified.
- [ ] RLS-equivalent tests prove zero cross-user/tenant reads or writes.
- [ ] All selected server functions have request/response contract tests.
- [ ] Provider keys and service tokens are never exposed to the client.
- [ ] Realtime, storage and GitHub connector journeys pass.
- [ ] Build, lint, typecheck and offline journey suites pass on the Base44-connected branch.
- [ ] Rollback rehearsal succeeds.

## 7. Local Base44 CLI onboarding (when a Base44 app is linked)

The official Base44 CLI requires Node.js 20.19.0 or newer. The repository inventory identifies a recent Node runtime in its original developer environment; verify the current machine before using the CLI.

Example commands (do not run until the Base44 owner has created/linked the target app):

    npx base44 login
    npx base44 link
    npx base44 --help
    npx base44 dev

Use the isolated/local development mode first. Do not use a remote mode that writes to the live app during discovery. Read the current CLI command help before running entity/function/site deployment commands. Keep Base44 secrets in the Base44 secret manager, not .env committed to Git.

## 8. Current blockers and honest status

- GitHub access is connected and repository write permission is available.
- A feature branch exists and the first assistant UI changes are committed there.
- No authenticated Base44 workspace/app ID or Base44 CLI session is available in this execution environment.
- Therefore no Base44 app has been linked, no Base44 backend has been provisioned, no secrets have been entered, and no Base44 URL has been deployed.
- GitHub Actions run `47645700216` for branch head `fd766ec0d342a29bf40365c1f4f47376fc483628` passed TypeScript typecheck, ESLint, production build and the complete offline journey suite, including PWA and AI-gateway safety checks. No physical-phone camera/speech session, live Supabase session or Base44 preview has been exercised.

**Do not mark migration complete until Base44 preview and parity evidence exist.**


## 9. Original JARVIS prompt — requirement traceability

This table distinguishes the first implemented assistant milestone from capabilities that exist in VYRON under different labels and capabilities that remain unbuilt. “Exists” means code was inspected; it does not automatically mean that its upstream backend is currently online or that its data is live.

| Original requirement | Repository evidence / current state | Delivery status |
|---|---|---|
| JARVIS-style chat and multi-agent intelligence | Existing Copilot Studio, central dispatcher, ATHER orchestration, specialist agents, tools, context and memory | **Existing foundation reused** |
| Five assistant identities | Five profile selector maps to the existing specialist types and updates the Copilot session; inner Studio header reflects selected persona | **Implemented in this branch** |
| Cinematic reactor launch | Reactor boot overlay with skip/replay and reduced-motion handling | **Implemented in this branch** |
| Voice input | Browser speech recognition; transcript is inserted into the existing composer for review, never auto-sent | **Implemented in this branch** |
| Voice output | Explicit browser speech-synthesis control for the latest assistant answer; speech is stopped on sleep/route cleanup | **Implemented in this branch** |
| Always-on wake word | Not implemented. Browsers do not provide reliable cross-browser always-on wake-word behavior in background tabs | **Not implemented; do not claim always-on** |
| Hand gestures | Opt-in MediaPipe landmark detection with confidence, stable-frame threshold, cooldown, cleanup and manual controls | **Implemented in this branch; browser/device QA remains** |
| Gesture approval/cancellation | Thumbs-up approves one visible pending action; open palm rejects a single pending approval and stops voice input. It does not claim to cancel an in-flight generation | **Implemented with bounded semantics** |
| Phone accessibility/share | Share action produces the deployed-origin /app/chat URL and tells the recipient to sign in on their own device; localhost is rejected with a deployment hint | **Implemented in this branch; no public URL deployed** |
| Installable PWA / service worker | Manifest, VYRON icon, root install bootstrap, install prompt, iOS guidance, network-only private navigation and static-asset cache; offline fallback does not expose workspace data | **Implemented in branch; device/browser acceptance pending** |
| CPU/GPU/RAM/network and battery monitor | /app/status uses fixed illustrative metrics. The task queue monitor calls the Python engine but supplies sample fallback worker/queue records on errors. No browser battery API or system resource metrics were found | **Not yet truthful live device telemetry** |
| Weather | No Open-Meteo or equivalent weather integration found in code search | **Not implemented** |
| Public web search | Existing /app/search and semanticSearch perform VYRON record/tool discovery; no DuckDuckGo web search adapter was found | **Internal search exists; public web search not implemented** |
| Calendar UI | A reusable calendar UI component exists. The new WorkPulse personal workspace now persists task due times and reminder times per user; it does not yet provide a month-grid calendar or scheduled background delivery | **Task due/reminder data implemented; calendar UI and background scheduling remain** |
| Personal tasks and notes | `personal_items` migration creates user-owned tasks/notes with RLS; `PersonalWorkspacePage` supports create/edit/complete/archive/delete and due/reminder timestamps. Demo changes stay in component memory and never write to Supabase | **Implemented in feature branch; database migration must be applied to the linked Supabase project** |
| Notifications | The header notification hook now uses sample records only in Demo Mode; live accounts show actual rows, a truthful empty state or a visible query error. A new RLS update policy allows users to mark their own notifications read | **Live notification truthfulness and read-state policy implemented; push delivery remains separate** |
| Notes and long-term memory | Copilot memory has layered types and localStorage persistence, with strict demo/production mode distinction | **Copilot memory exists; personal notes workspace not confirmed** |
| Media controls | No MediaSession integration or media player control surface found | **Not implemented** |
| Authentication | Existing Supabase PKCE/OAuth/profile/role system is already in place | **Existing foundation; do not replace with gesture or face recognition** |
| AI gateway access control | All `/api/ai/*` endpoints now verify Supabase bearer sessions; inference usage is attributed to the verified user; routing-policy overrides require an admin role read from the authenticated caller's RLS-protected `profiles` row | **Implemented in branch; live Supabase and deployment configuration validation pending** |
| Base44 migration | Migration plan and Base44 agent prompt are committed; no Base44 workspace/project is linked in this execution | **Preparation only; platform migration not started** |

### Next build order after this assistant milestone

1. Truthful device telemetry panel. Use browser Battery Status and Network Information APIs only when the current browser exposes them. Label hardwareConcurrency as a logical-thread hint, performance.memory as JavaScript heap (not total system RAM), and WebGPU as capability (not GPU utilization). Never fabricate total CPU/GPU/RAM utilization.
2. Month-grid calendar, task recurrence/timezone controls, and trusted scheduled/background reminder delivery. The first private tasks/notes and while-open reminder slice is already implemented on this branch; do not claim background push support.
3. Weather and public search through secured server-side adapters with source attribution and explicit unavailable states.
4. Media controls using MediaSession when a supported media session exists; do not claim to control unrelated operating-system players from an ordinary web page.
5. PWA device acceptance: test Android Chrome and iOS Safari install behavior, manifest/icon rendering, cache version rollover, HTTPS camera permissions and offline navigation without exposing private data.
6. Base44 entity/function adapters and data parity work in the isolated Base44 environment.

Do not mark any row complete from a static card, fallback fixture, UI component or architecture document alone. Require live service evidence or a documented browser capability test.


## 10. Verified CI evidence for the assistant branch

**Latest validated branch head:** 2bb33a9f7f479d78d6f809a069d3b5bc288e6391  
**GitHub Actions run:** https://github.com/cypherpheonix07-lang/VYRON/actions/runs/47642713972  
**Final conclusion:** SUCCESS

The validation workflow completed all steps on the latest code-bearing branch head:

- [x] Dependency install completed using the repo's documented Node 24/npm 12 toolchain and peer-resolution compatibility flag.
- [x] TypeScript typecheck passed.
- [x] ESLint passed.
- [x] Production Vite/Nitro build passed.
- [x] Offline test: 10/10 complete journey verification steps passed.
- [x] Offline test: 32/32 ATHER conversation/acceptance scenarios passed, including the screen-reader label and responsive-layout scenario.
- [x] Offline test: 20/20 workspace-exit acceptance tests passed.
- [x] Offline test: 12/12 workspace acceptance journeys passed.
- [x] Offline test: 8/8 Part G connector checks passed.
- [x] Remaining auth/deployment and fleet journey commands in the chained offline suite completed successfully (the overall workflow exited 0).

This is repository CI evidence, not a substitute for live browser/camera/speech tests. No webcam session, mobile device, or Base44 preview has been exercised as part of this workflow.

The branch has one later documentation-only traceability update after this validated code head; the latest source-code change is the ATHER specialist mapping listed above. Keep the PR in draft until the Base44 import/preview and manual browser acceptance work is completed.


## 11. Latest implementation work — PWA and AI gateway security (2026-12-06)

### Installable phone experience

The feature branch now adds:
- `public/manifest.webmanifest`, a VYRON app icon, and a branded offline fallback page.
- `PwaBootstrap` at the application root to register the service worker and show the browser-supported install prompt or iOS Add to Home Screen instructions.
- A versioned service worker that caches same-origin static assets only. Navigation is network-first. API, auth, dashboard and private `/app` routes are explicitly excluded from the cache. When offline, the service worker serves a clear offline page instead of replaying a cached signed-in page.
- A PWA static safety test included in `npm run test:offline`.

The PWA is code-complete for the first pass, but must still be tested on physical Android and iOS devices before release. A PWA install does not create an independent backend or a public URL; it installs the deployed HTTPS site.

### AI gateway authentication boundary

The original server route handler accepted AI requests without verifying a signed-in user and returned permissive wildcard CORS headers. That is not acceptable for a public mobile deployment.

The feature branch now:
- Verifies the caller's bearer token with the Supabase Auth `/auth/v1/user` endpoint.
- Rejects missing/invalid sessions and fails closed if the server-side Supabase verifier is not configured.
- Uses the verified Supabase user ID for AI gateway usage attribution, overriding any client-supplied ID.
- Removes wildcard CORS headers from the same-origin AI API.
- Restricts `/api/ai/override-policy` to administrators. VYRON's migration stores platform roles in `public.profiles.role`, gives authenticated users access only to their own profile row, and includes a database trigger that prevents self-changing that role. The override check therefore reads the verified caller's own role through the authenticated PostgREST session rather than trusting browser state or user-editable metadata.
- Adds the canonical Supabase access token to the OpenAI, OpenRouter, LLM gateway and admin-model control requests.
- Adds static security-contract checks to the offline validation suite.

Configure server runtime variables `SUPABASE_URL` and `SUPABASE_ANON_KEY` (or the documented publishable/legacy VITE equivalents) for the AI endpoints. Use only the public anon/publishable key for this user-token verification; never use the service-role key here. The real provider secrets remain server-side. The gateway endpoints will return 503 when the verifier is unconfigured and 401 when a request has no valid session.

### Remaining gates before public phone use

1. Confirm the live Supabase project URL and anon/publishable key are configured in the deployment's server environment.
2. Confirm that the actual administrator account has the expected `profiles.role = 'admin'` record and that its authenticated session can read its own row through RLS.
3. Validate all authenticated AI routes and admin policy behavior in a staging environment. Confirm no other client call site is still relying on unauthenticated gateway access.
4. Run live browser testing for voice, camera, gestures, offline behavior and PWA installation on real Android and iOS devices.
5. Link the VYRON repository to Base Code, inspect its live preview and review the generated changes/CI. Do not merge or publish the Base44-connected changes without the existing PR review.

Base44 workspace/account access is not available in this execution environment; no Base44 project has been linked and no Base44 URL has been deployed.


## 12. Personal workspace and notification truthfulness milestone (2026-12-06)

### User-owned tasks, notes and reminders

The working branch adds:
- `public.personal_items` with owner ID defaulted by `auth.uid()`, task/note type, title/body, open/completed/archived status, priority, due timestamp, reminder timestamp, local timezone label, reminder claim timestamp and created/updated timestamps.
- RLS SELECT/INSERT/UPDATE/DELETE policies scoped to the authenticated user's own rows.
- A typed Supabase query-builder service at `src/services/personalWorkspace/personalItemsService.ts`. No service-role key is used in the client.
- The `/app/workpulse/personal-tasks` screen and app navigation entry, with create/edit/complete/reopen/archive/delete controls and filters.
- Demo mode is explicitly isolated: item changes are in component memory only and are never written to Supabase.
- Browser reminders are opt-in. The page requests Notification permission only after the user clicks Enable reminders, checks due items while the page is visible, and uses an atomic database claim to avoid duplicate notifications from multiple open tabs.

**Reminder limitation:** the current implementation is not a scheduled or background push service. The browser must have VYRON open and visible for reminders to be checked. Service-worker push, server scheduling and delivery retries remain unimplemented.

### Migration delivery

Two identical migration copies are committed:
- CLI migration: `supabase/migrations/20261206070000_personal_workspace_items.sql`
- Architecture mirror: `12 — DATABASE PLATFORM/supabase/migrations/20261206070000_personal_workspace_items.sql`

Applying the migration to the actual Supabase project remains a deployment/database-owner step. GitHub repository changes do not automatically mutate the live database.

### Live notification correction

The existing notification header hook used its demo fixtures when a live query returned no rows or failed. That behavior could present example alerts as if they were real. It now:
- Uses example records only in Demo Mode.
- Leaves an empty live query empty.
- Displays a real query error rather than silently substituting sample data.
- Adds the missing owner-scoped UPDATE policy for notification read state.

### Required acceptance before live use

1. Apply the migration in a development Supabase project and verify each CRUD operation with two different test users; neither user may see or mutate the other's items.
2. Verify an authenticated user can add/edit/complete/archive/delete items; verify the database owner_id is assigned by auth.uid().
3. Test reminder permission denied, granted, tab hidden, two open tabs and duplicate claim cases.
4. Confirm no notification is delivered while the page is closed; implement a secured scheduled/push worker before claiming background reminders.
5. Test the WorkPulse path and PWA route on a physical phone.

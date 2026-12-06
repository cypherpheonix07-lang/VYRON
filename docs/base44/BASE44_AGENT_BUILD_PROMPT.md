# Base44 Build Brief — VYRON Cognitive Assistant and Platform Migration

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

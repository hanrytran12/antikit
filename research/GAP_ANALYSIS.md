# Phase 1 (Gate A Reconciled): Gap Analysis and Skill Overlap Report

> Status: `VERIFIED` (`GATE_A_APPROVED`) | Source Dataset: [`research/skill-inventory.json`](skill-inventory.json)

## 1. Ecosystem Capability Gaps (`VERIFIED` across 17 Inspected Repositories)
Direct inspection of all 7 primary repos and 10 additional open-source skill repositories revealed clear gaps where high-quality, license-clear, vendor-neutral skills do **not** exist and must be independently authored (`AUTHOR`, **69** of 120 proposed capabilities; every `AUTHOR` skill must remain research-driven from verified official docs, never generic model prose):
1. **Manifest V3 Browser Extensions (Bundle 09 — Total Gap)**: Zero permissive open-source MV3 skills cover `browser-extension-development`, content scripts, `MutationObserver`, MV3 service workers, messaging, or `browser-extension-security`.
2. **Modern FastAPI & Language-Neutral Backend Foundations (Bundle 03)**: Zero standalone permissive FastAPI (Pydantic v2 + async/Depends), NestJS, GraphQL, vendor-neutral authn/authz, background jobs, or realtime communication skills exist.
3. **Model-Agnostic AI Engineering (Bundle 04)**: Inspected AI skills are predominantly SDK/vendor-locked (`anthropics/claude-api`, `basedkit/google-adk-python`, `awesome-copilot/pinecone-rag`, `awesome-copilot/eval-driven-dev` locked to `pixie-qa`, `awesome-copilot/prompt-optimizer` chat-UI only). AntiKit authors model-agnostic `llm-integration`, `structured-output`, `prompt-engineering`, `llm-evaluation`, `ai-system-design`, `rag-engineering`, and `agent-development`.
4. **Framework-Neutral TypeScript & Testing Craft (Bundles 02 & 11)**: No clean standalone strict-TypeScript skill or framework-neutral `testing-strategy`, `unit-testing`, `integration-testing`, or `api-testing` skill exists.
5. **Pragmatic Software Architecture (Bundle 12)**: No permissive standalone skills cover `modular-monolith`, `clean-architecture`, `domain-driven-design`, `microservices`, `cqrs`, or `scalability-engineering`.
6. **License-Induced Gaps**: `trailofbits/skills` (CC-BY-SA-4.0), BasedKit's unattributed ClaudeKit skills, `anthropics/skills/doc-coauthoring`, and `vercel-labs/agent-skills` (conservative hold under Gate A Decision A2) are not copied; AntiKit uses research-driven `AUTHOR` or independently verified MIT/Apache-2.0 sources (`addyosmani/agent-skills`, `github/awesome-copilot`, `openai/skills`).

## 2. Gate A Consolidation Decisions (Decisions A3 & A4)
Consolidation is evaluated on independent activation boundaries, independent engineering use cases, responsibility overlap, reference-loading efficiency, composability, maintenance cost, context consumption, and behavioral evidence — never solely to reduce skill count. Applying Gate A Decisions A3 & A4 yields **113 distinct skills** (`120` proposed capability entries minus `7` approved merges) and **27 distinct V1 skills + 3 consolidated V1 references** (`30` V1 capabilities).

### 2.1 Approved Consolidations (`7` `MERGE` Entries — 100% Capability Preserved via Dedicated References)
| # | Capability | Bundle | Target Skill | Dedicated Reference & Load Trigger | V1? |
|---|------------|--------|--------------|------------------------------------|-----|
| 1 | `content-script` | `browser-extension` | `browser-extension-development` | `references/content-scripts-and-dom.md` (load when injecting/debugging page scripts or Shadow DOM) | Yes |
| 2 | `dom-observation` | `browser-extension` | `browser-extension-development` | `references/content-scripts-and-dom.md` (load when observing dynamic DOM mutations / SPA routes) | Yes |
| 3 | `browser-messaging` | `browser-extension` | `browser-extension-development` | `references/messaging-and-storage.md` (load when designing cross-context messages, Ports, or storage) | Yes |
| 4 | `browser-service-worker` | `browser-extension` | `browser-extension-development` | `references/service-worker-lifecycle.md` (load when implementing MV3 background workers/alarms/offscreen) | No |
| 5 | `visual-design` | `ui-ux` | `ui-design` | `references/visual-hierarchy-and-typography.md` (load for typography/color/elevation craft) | No |
| 6 | `owasp-security` | `security` | `secure-coding` | `references/owasp-top-10-2025.md` (load for OWASP 2025 vulnerability mapping) | No |
| 7 | `regression-testing` | `testing` | `testing-strategy` | `references/regression-gating.md` (load for CI regression suite gating) | No |

### 2.2 Rejected Consolidations (`6` Entries Restored as Independent Distinct Skills)
| # | Skill ID | Bundle | Revised Strategy | Priority | Gate A Rationale |
|---|----------|--------|------------------|----------|------------------|
| 1 | `architecture-decision` | `core` | `ADAPT` (`addyosmani`, MIT) | `V1_P1` | Architecture trade-off analysis and ADR lifecycle are distinct from technical documentation |
| 2 | `structured-output` | `ai-engineering` | `AUTHOR` (Official Docs) | `V1_P0` | Independently reusable across LLM apps, RAG, agents, extraction, and tool calling (schema, constrained decoding, validation, repair, evolution) |
| 3 | `responsive-design` | `frontend` | `ADAPT` (`addyosmani`, MIT) | `V2_BACKLOG` | Distinct activation boundary & layout engineering use case independent of visual UI design |
| 4 | `dashboard-design` | `ui-ux` | `ADAPT` (`impeccable`, Apache-2.0) | `V3_BACKLOG` | Distinct operational analytics/data-density activation boundary |
| 5 | `embedding-retrieval` | `ai-engineering` | `ADAPT` (`huggingface`, Apache-2.0) | `V2_BACKLOG` | Semantic search, clustering, deduplication, and reranking extend beyond RAG pipelines |
| 6 | `deployment-strategy` | `devops` | `ADAPT` (`addyosmani`, MIT) | `V3_BACKLOG` | Production rollout/canary/rollback planning is distinct from CI pipeline authoring |

### 2.3 Canonical Cross-Bundle Ownership Resolution (Decision A4)
- **`security-review`**: Single canonical implementation at `skills/security/security-review/SKILL.md` (owned by `security`), referenced by both `security` and `core` bundles (`bundles: ["security", "core"]`). Zero duplicate skill directories or independently evolving copies.

## 3. Platform & Harness Conflict Findings (`VERIFIED`)
Every adapted upstream skill requires targeted cleanup to avoid breaking Antigravity or Harness V2:
- **Competing Orchestration (`obra/superpowers`, `awesome-copilot/threat-model-analyst`)**: Exclude `superpowers` orchestration skills; strip `threat-model-analyst`'s embedded 34-rule sub-agent orchestrator so Harness V2 Maker-Checker remains sole execution governor.
- **Root File Mutation & Remote Execution (`basedkit`, `expo/skills`)**: Exclude/strip `basedkit/installer/install.mjs` and `expo-overview`'s `agents:setup` (`AGENTS.md` mutation violates Harness `< 200`-line audit) and `basedkit`'s `curl | sh` / `Invoke-Expression`.
- **Claude/Codex/Copilot Coupling (`addyosmani`, `superpowers`, `anthropics`, `openai`, `awesome-copilot`)**: Strip `CLAUDE.md`, `AskUserQuestion`, `WebFetch`, `${selection}`, `tasks/plan.md`, `docs/superpowers/`, `reviewed by codex`, vendor promotions (`pip install agent-governance-toolkit`), and implicit `git commit` steps.
- **Hidden Binaries / Auto-Updaters (`impeccable`, `eval-driven-dev`, `accessibility-engineering`, `cloudflare/web-perf`, `expo/skills`)**: Strip compiled launcher binaries (`scripts/impeccable`), auto-updating `setup.sh` (`pixie-qa`), and silent `npx --yes`/`npx -y` package installs.
- **Telemetry & Feedback Prompts (`obra/superpowers/brainstorming`, `expo/skills`, `cloudflare/web-perf`)**: Strip remote logo telemetry and upstream feedback-submission prompts completely.

# Phase 1: Gap Analysis and Skill Overlap Report

> Status: `PROPOSED` (Pending Gate A Approval) | Source Dataset: [`research/skill-inventory.json`](skill-inventory.json)

## 1. Ecosystem Capability Gaps (`VERIFIED` across 17 Inspected Repositories)
Direct inspection of all 7 primary repos and 10 additional open-source skill repositories revealed clear gaps where high-quality, license-clear, vendor-neutral skills do **not** exist and must be independently authored (`AUTHOR`, 68 of 120 proposed skills):
1. **Manifest V3 Browser Extensions (Bundle 09 — Total Gap)**: Zero permissive open-source MV3 skills were found covering `browser-extension-development`, content scripts, `MutationObserver`, MV3 service workers, messaging, or `browser-extension-security`. All must be authored from official Chrome Extensions MV3 & MDN docs.
2. **Modern FastAPI & Language-Neutral Backend Foundations (Bundle 03)**: Zero standalone permissive FastAPI (Pydantic v2 + async/Depends), NestJS, GraphQL, vendor-neutral authn/authz, background jobs, or realtime communication skills exist.
3. **Model-Agnostic AI Engineering (Bundle 04)**: Inspected AI skills are predominantly SDK/vendor-locked (`anthropics/claude-api`, `basedkit/google-adk-python`, `awesome-copilot/pinecone-rag`, `awesome-copilot/eval-driven-dev` locked to `pixie-qa`, `awesome-copilot/prompt-optimizer` chat-UI only). AntiKit must author model-agnostic `llm-integration`, `prompt-engineering`, `llm-evaluation`, `ai-system-design`, `rag-engineering`, and `agent-development`.
4. **Framework-Neutral TypeScript & Testing Craft (Bundles 02 & 11)**: No clean standalone strict-TypeScript skill or framework-neutral `testing-strategy`, `unit-testing`, `integration-testing`, or `api-testing` skill exists (existing testing skills are either TDD-process-only or Jest/pytest-locked).
5. **Pragmatic Software Architecture (Bundle 12)**: No permissive standalone skills cover `modular-monolith`, `clean-architecture`, `domain-driven-design`, `microservices` (with anti-overengineering gates), `cqrs`, or `scalability-engineering`.
6. **License-Induced Gaps**: Security (`trailofbits/skills` CC-BY-SA-4.0), React/Next.js/React Native (`vercel-labs/agent-skills` missing root `LICENSE` file), and BasedKit's unattributed ClaudeKit skills cannot be copied without license risk; AntiKit resolves these via clean-room `AUTHOR` or independently verified MIT/Apache-2.0 sources (`addyosmani/agent-skills`, `github/awesome-copilot`, `openai/skills`).

## 2. Skill Overlap Analysis & Proposed Consolidations (13 `MERGE` Candidates)
Antigravity enforces a **20,000-token shared customization budget** across all active skills, subagents, workflows, and MCP tools (`antigravity.google/docs/skills.md`). Installing overly granular skills increases trigger collisions and risks budget eviction. The following 13 consolidations preserve **100%** of catalog capability coverage while reducing distinct skills from **120 -> 107** (and V1 from **30 -> 25**):

| # | Proposed Skill | Bundle | Recommended Merge Target | Delivery Path Inside Target | V1? | Rationale |
|---|----------------|--------|--------------------------|-----------------------------|-----|-----------|
| 1 | `architecture-decision` | `core` | `technical-documentation` | `references/adr-workflow.md` | Yes | Proven cohesive unit in `addyosmani/documentation-and-adrs`; avoids splitting docs & ADRs |
| 2 | `structured-output` | `ai-engineering` | `llm-integration` | `references/structured-outputs.md` | Yes | Always applied at the LLM API/schema validation boundary; reduces redundant trigger overlap |
| 3 | `content-script` | `browser-extension` | `browser-extension-development` | `references/content-scripts-and-dom.md` | Yes | Prevents loading 5 competing MV3 skills for one extension task |
| 4 | `dom-observation` | `browser-extension` | `browser-extension-development` | `references/content-scripts-and-dom.md` | Yes | Narrow content-script concern (`MutationObserver`/SPA cleanup) |
| 5 | `browser-messaging` | `browser-extension` | `browser-extension-development` | `references/messaging-and-storage.md` | Yes | Core MV3 inter-context contract inseparable from extension architecture |
| 6 | `browser-service-worker` | `browser-extension` | `browser-extension-development` | `references/service-worker-lifecycle.md` | No | Ephemeral MV3 background lifecycle belongs with extension architecture |
| 7 | `responsive-design` | `frontend` | `ui-design` | `references/responsive-layouts.md` | No | Prevents trigger collision with `ui-design` and `frontend-architecture` |
| 8 | `embedding-retrieval` | `ai-engineering` | `rag-engineering` | `references/embeddings-and-retrieval.md` | No | Retrieval & reranking are integral to RAG; optional HF training remains on-demand |
| 9 | `visual-design` | `ui-ux` | `ui-design` | `references/visual-hierarchy-and-typography.md` | No | High overlap with `ui-design`; eliminates dual UI triggers |
| 10 | `dashboard-design` | `ui-ux` | `ui-design` | `references/dashboard-and-data-views.md` | No | Operate-mode subset of `ui-design` |
| 11 | `deployment-strategy` | `devops` | `ci-cd` | `references/deployment-and-rollback.md` | No | Directly paired with CI/CD pipelines and rollback gates |
| 12 | `owasp-security` | `security` | `secure-coding` | `references/owasp-top-10-2025.md` | No | Avoids splitting OWASP checklist from secure-by-default coding |
| 13 | `regression-testing` | `testing` | `testing-strategy` | `references/regression-gating.md` | No | Bug-repro tests live in `systematic-debugging`; suite gating lives in `testing-strategy` |

## 3. Platform & Harness Conflict Findings (`VERIFIED`)
Every adapted upstream skill requires targeted cleanup to avoid breaking Antigravity or Harness V2:
- **Competing Orchestration (`obra/superpowers`, `awesome-copilot/threat-model-analyst`)**: `superpowers` orchestration skills (`using-superpowers`, `executing-plans`, `subagent-driven-development`, `finishing-a-development-branch`, `using-git-worktrees`) -> **EXCLUDE**; strip `threat-model-analyst`'s embedded 34-rule sub-agent orchestrator so Harness V2 Maker-Checker remains sole execution governor.
- **Root File Mutation & Remote Execution (`basedkit`, `expo/skills`)**: `basedkit/installer/install.mjs` and `expo-overview`'s `agents:setup` mutate root `AGENTS.md` (violating Harness `< 200`-line audit), and `basedkit` runs `curl | sh` / `Invoke-Expression` -> **EXCLUDE / STRIP**.
- **Claude/Codex/Copilot Coupling (`addyosmani`, `superpowers`, `anthropics`, `openai`, `awesome-copilot`)**: Strip `CLAUDE.md`, `AskUserQuestion`, `WebFetch`, `${selection}`, `tasks/plan.md`, `docs/superpowers/`, `reviewed by codex`, vendor package promotions (`pip install agent-governance-toolkit`), and implicit `git commit` steps; align planning with `plans/<feature-id>.md` when Harness is active.
- **Hidden Binaries / Auto-Updaters (`impeccable`, `eval-driven-dev`, `accessibility-engineering`, `cloudflare/web-perf`, `expo/skills`)**: Strip compiled launcher binaries (`scripts/impeccable`), auto-updating `setup.sh` (`pixie-qa`), and silent `npx --yes` / `npx -y` package installs (`@axe-core/cli`, `chrome-devtools-mcp`, `@expo/agent-cli`, `eas-cli`); require explicit user approval for external CLI execution.
- **Telemetry & Feedback Prompts (`obra/superpowers/brainstorming`, `expo/skills`, `cloudflare/web-perf`)**: Strip remote logo telemetry and upstream feedback-submission prompts completely.

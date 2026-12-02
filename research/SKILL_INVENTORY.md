# Phase 1 (Gate A Approved): Complete 120-Capability Skill Inventory

> Canonical machine-readable dataset: [`research/skill-inventory.json`](skill-inventory.json) | Status: `VERIFIED` (`GATE_A_APPROVED`, original repo license `Apache-2.0`).

## Summary Counts (Derived Directly from `skill-inventory.json` After Gate A Decisions A1-A4)
- **Approved Catalog**: 12 bundles, 120 capability entries -> **113 distinct skills** + 7 approved `MERGE` consolidations (exact count from inventory; no count manipulation).
- **Strategies**: `AUTHOR`: 69 | `ADAPT`: 44 | `MERGE`: 7 | `REUSE`: 0 *(permitted whenever an upstream skill meets all standards without forced edits)* | `EXCLUDE`/`LICENSE_BLOCKED` assigned: 0.
- **Primary Types**: `PROCESS`: 22 | `KNOWLEDGE`: 86 | `EVALUATION`: 12.
- **V1 Scope (30 Capabilities)**: `V1_P0`: 24 | `V1_P1`: 3 (**27 distinct V1 skills**) + `V1_CONSOLIDATED`: 3 (3 MV3 references) | `V2_BACKLOG`: 49 | `V3_BACKLOG`: 41.
- **Canonical Multi-Bundle Ownership**: `security-review` has one canonical implementation (`skills/security/security-review/SKILL.md`, owned by `security`) referenced by both `security` and `core` bundles (zero duplicate directories).

## Complete Catalog Inventory (All 12 Bundles, 120 Capability Entries -> 113 Distinct Skills)
| # | Skill ID | Owner / Bundles | Type | Strategy | Priority | License / Source Basis | Target / Notes |
|---|----------|-----------------|------|----------|----------|------------------------|----------------|
| 1 | `project-ideation` | `core` | PROCESS | **ADAPT** | V1_P0 | MIT (addyosmani/agent-skills) | Adapt `skills/idea-refine/SKILL.md` |
| 2 | `requirement-analysis` | `core` | PROCESS | **ADAPT** | V1_P0 | MIT (addyosmani/agent-skills) | Adapt `skills/spec-driven-development/SKILL.md` |
| 3 | `system-design` | `core` | PROCESS | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L1_ENGINEERING) |
| 4 | `implementation-planning` | `core` | PROCESS | **ADAPT** | V1_P0 | MIT (addyosmani/agent-skills) | Adapt `skills/planning-and-task-breakdown/SKILL.md` |
| 5 | `technical-research` | `core` | PROCESS | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L1_ENGINEERING) |
| 6 | `code-review` | `core` | EVALUATION | **ADAPT** | V1_P0 | MIT (addyosmani/agent-skills) | Adapt `skills/code-review-and-quality/SKILL.md` |
| 7 | `systematic-debugging` | `core` | PROCESS | **ADAPT** | V1_P0 | MIT (obra/superpowers) | Adapt `skills/systematic-debugging/SKILL.md` |
| 8 | `refactoring` | `core` | PROCESS | **ADAPT** | V1_P1 | MIT (addyosmani/agent-skills) | Adapt `skills/code-simplification/SKILL.md` |
| 9 | `testing-strategy` | `core` | PROCESS | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L1_ENGINEERING) |
| 10 | `verification` | `core` | EVALUATION | **ADAPT** | V1_P0 | MIT (obra/superpowers) | Adapt `skills/verification-before-completion/SKILL.md` |
| 11 | `technical-documentation` | `core` | PROCESS | **ADAPT** | V1_P1 | MIT (addyosmani/agent-skills) | Adapt `skills/documentation-and-adrs/SKILL.md` |
| 12 | `architecture-decision` | `core` | PROCESS | **ADAPT** | V1_P1 | MIT (addyosmani/agent-skills) | Adapt `skills/documentation-and-adrs/SKILL.md` |
| 13 | `frontend-architecture` | `frontend` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/frontend-ui-engineering/SKILL.md` |
| 14 | `react` | `frontend` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 15 | `nextjs` | `frontend` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 16 | `vue` | `frontend` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (vuejs-ai/skills) | Adapt `skills/vue-best-practices/SKILL.md` |
| 17 | `typescript` | `frontend` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 18 | `state-management` | `frontend` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 19 | `frontend-performance` | `frontend` | EVALUATION | **ADAPT** | V2_BACKLOG | MIT / Apache-2.0 (addyosmani/agent-skills) | Adapt `skills/performance-optimization/SKILL.md` |
| 20 | `responsive-design` | `frontend` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/frontend-ui-engineering/SKILL.md` |
| 21 | `web-accessibility` | `frontend` | EVALUATION | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/accessibility-engineering/SKILL.md` |
| 22 | `frontend-testing` | `frontend` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 23 | `backend-architecture` | `backend` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 24 | `aspnet-core` | `backend` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | Apache-2.0 (openai/skills) | Adapt `skills/.curated/aspnet-core/SKILL.md` |
| 25 | `fastapi` | `backend` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 26 | `nestjs` | `backend` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 27 | `spring-boot` | `backend` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (github/awesome-copilot) | Adapt `skills/java-springboot/SKILL.md` |
| 28 | `rest-api-design` | `backend` | KNOWLEDGE | **ADAPT** | V1_P0 | MIT (addyosmani/agent-skills) | Adapt `skills/api-and-interface-design/SKILL.md` |
| 29 | `graphql` | `backend` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 30 | `grpc` | `backend` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (github/awesome-copilot) | Adapt `skills/protobuf-grpc-api-review/SKILL.md` |
| 31 | `authentication-authorization` | `backend` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 32 | `realtime-communication` | `backend` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 33 | `background-jobs` | `backend` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 34 | `message-queue` | `backend` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 35 | `backend-performance` | `backend` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/performance-optimization/SKILL.md` |
| 36 | `ai-system-design` | `ai-engineering` | PROCESS | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 37 | `llm-integration` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 38 | `prompt-engineering` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 39 | `context-engineering` | `ai-engineering` | KNOWLEDGE | **ADAPT** | V1_P0 | MIT (addyosmani/agent-skills) | Adapt `skills/context-engineering/SKILL.md` |
| 40 | `structured-output` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 41 | `rag-engineering` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 42 | `embedding-retrieval` | `ai-engineering` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | Apache-2.0 (huggingface/skills) | Adapt `skills/train-sentence-transformers/SKILL.md` |
| 43 | `agent-development` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 44 | `multi-agent-systems` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 45 | `agent-harness-engineering` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 46 | `mcp-development` | `ai-engineering` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | Apache-2.0 (anthropics/skills) | Adapt `skills/mcp-builder/SKILL.md` |
| 47 | `llm-evaluation` | `ai-engineering` | EVALUATION | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 48 | `ai-guardrails` | `ai-engineering` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/security-and-hardening/SKILL.md` |
| 49 | `local-llm` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 50 | `multimodal-ai` | `ai-engineering` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 51 | `database-design` | `database` | PROCESS | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 52 | `postgresql` | `database` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (supabase/agent-skills) | Adapt `skills/supabase-postgres-best-practices/SKILL.md` |
| 53 | `sql-server` | `database` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 54 | `mysql` | `database` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 55 | `mongodb` | `database` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 56 | `redis` | `database` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 57 | `query-optimization` | `database` | EVALUATION | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 58 | `database-migration` | `database` | PROCESS | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 59 | `transaction-management` | `database` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 60 | `vector-database` | `database` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 61 | `ui-design` | `ui-ux` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT / Apache-2.0 (addyosmani/agent-skills) | Adapt `skills/frontend-ui-engineering/SKILL.md` |
| 62 | `ux-research` | `ui-ux` | PROCESS | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 63 | `user-flow-design` | `ui-ux` | PROCESS | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 64 | `design-system` | `ui-ux` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 65 | `visual-design` | `ui-ux` | KNOWLEDGE | **MERGE** | V3_BACKLOG | Apache-2.0 / MIT (pbakaus/impeccable) | Merge -> `ui-design` |
| 66 | `wireframing` | `ui-ux` | PROCESS | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 67 | `dashboard-design` | `ui-ux` | KNOWLEDGE | **ADAPT** | V3_BACKLOG | Apache-2.0 (pbakaus/impeccable (Operate mode)) | Adapt `plugin/skills/impeccable/SKILL.md` |
| 68 | `ux-audit` | `ui-ux` | EVALUATION | **ADAPT** | V2_BACKLOG | MIT (microsoft/skills (frontend-design-review)) | Adapt `.github/skills/frontend-design-review/SKILL.md` |
| 69 | `docker` | `devops` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (github/awesome-copilot) | Adapt `skills/multi-stage-dockerfile/SKILL.md` |
| 70 | `kubernetes` | `devops` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 71 | `ci-cd` | `devops` | PROCESS | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/ci-cd-and-automation/SKILL.md` |
| 72 | `github-actions` | `devops` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (github/awesome-copilot) | Adapt `skills/github-actions-hardening/SKILL.md` |
| 73 | `cloud-architecture` | `devops` | KNOWLEDGE | **ADAPT** | V3_BACKLOG | MIT (microsoft/skills) | Adapt `.github/skills/cloud-solution-architect/SKILL.md` |
| 74 | `infrastructure-as-code` | `devops` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 75 | `linux-administration` | `devops` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 76 | `reverse-proxy` | `devops` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 77 | `observability` | `devops` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/observability-and-instrumentation/SKILL.md` |
| 78 | `deployment-strategy` | `devops` | PROCESS | **ADAPT** | V3_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/ci-cd-and-automation/SKILL.md` |
| 79 | `security-review` | `security` (+core) | EVALUATION | **ADAPT** | V1_P0 | MIT / Apache-2.0 (github/awesome-copilot) | Adapt `skills/security-review/SKILL.md` |
| 80 | `threat-modeling` | `security` | PROCESS | **ADAPT** | V2_BACKLOG | MIT (github/awesome-copilot) | Adapt `skills/threat-model-analyst/SKILL.md` |
| 81 | `owasp-security` | `security` | KNOWLEDGE | **MERGE** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Merge -> `secure-coding` |
| 82 | `api-security` | `security` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 83 | `secrets-management` | `security` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/security-and-hardening/SKILL.md` |
| 84 | `dependency-security` | `security` | EVALUATION | **ADAPT** | V2_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/security-and-hardening/SKILL.md` |
| 85 | `privacy-engineering` | `security` | KNOWLEDGE | **ADAPT** | V3_BACKLOG | MIT (addyosmani/agent-skills) | Adapt `skills/security-and-hardening/SKILL.md` |
| 86 | `secure-coding` | `security` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | MIT / Apache-2.0 (addyosmani/agent-skills) | Adapt `skills/security-and-hardening/SKILL.md` |
| 87 | `browser-extension-development` | `browser-extension` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 88 | `content-script` | `browser-extension` | KNOWLEDGE | **MERGE** | V1_CONSOLIDATED | Apache-2.0 (Original / Official Docs) | Merge -> `browser-extension-development` |
| 89 | `dom-observation` | `browser-extension` | KNOWLEDGE | **MERGE** | V1_CONSOLIDATED | Apache-2.0 (Original / Official Docs) | Merge -> `browser-extension-development` |
| 90 | `browser-service-worker` | `browser-extension` | KNOWLEDGE | **MERGE** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Merge -> `browser-extension-development` |
| 91 | `browser-messaging` | `browser-extension` | KNOWLEDGE | **MERGE** | V1_CONSOLIDATED | Apache-2.0 (Original / Official Docs) | Merge -> `browser-extension-development` |
| 92 | `browser-automation` | `browser-extension` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 93 | `playwright` | `browser-extension` | KNOWLEDGE | **ADAPT** | V2_BACKLOG | Apache-2.0 (microsoft/playwright-cli) | Adapt `skills/playwright-cli/SKILL.md` |
| 94 | `browser-extension-security` | `browser-extension` | EVALUATION | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 95 | `mobile-architecture` | `mobile-desktop` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 96 | `react-native` | `mobile-desktop` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 97 | `expo` | `mobile-desktop` | KNOWLEDGE | **ADAPT** | V3_BACKLOG | MIT (expo/skills) | Adapt `plugins/expo/skills/expo-overview/SKILL.md` |
| 98 | `flutter` | `mobile-desktop` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 99 | `mobile-performance` | `mobile-desktop` | EVALUATION | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 100 | `mobile-distribution` | `mobile-desktop` | PROCESS | **ADAPT** | V3_BACKLOG | MIT (expo/skills) | Adapt `plugins/expo/skills/eas-app-stores/SKILL.md` |
| 101 | `desktop-development` | `mobile-desktop` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 102 | `electron` | `mobile-desktop` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L3_TECHNOLOGY) |
| 103 | `test-driven-development` | `testing` | PROCESS | **ADAPT** | V2_BACKLOG | MIT (obra/superpowers) | Adapt `skills/test-driven-development/SKILL.md` |
| 104 | `unit-testing` | `testing` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 105 | `integration-testing` | `testing` | KNOWLEDGE | **AUTHOR** | V1_P0 | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 106 | `end-to-end-testing` | `testing` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 107 | `api-testing` | `testing` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 108 | `contract-testing` | `testing` | KNOWLEDGE | **ADAPT** | V3_BACKLOG | MIT (github/awesome-copilot) | Adapt `skills/api-breaking-change-detector/SKILL.md` |
| 109 | `performance-testing` | `testing` | EVALUATION | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 110 | `test-data-management` | `testing` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 111 | `regression-testing` | `testing` | PROCESS | **MERGE** | V3_BACKLOG | MIT (obra/superpowers (systematic-debugging & verification)) | Merge -> `testing-strategy` |
| 112 | `clean-architecture` | `architecture` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 113 | `domain-driven-design` | `architecture` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 114 | `modular-monolith` | `architecture` | KNOWLEDGE | **AUTHOR** | V2_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 115 | `microservices` | `architecture` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 116 | `event-driven-architecture` | `architecture` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 117 | `cqrs` | `architecture` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 118 | `distributed-systems` | `architecture` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 119 | `design-patterns` | `architecture` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |
| 120 | `scalability-engineering` | `architecture` | KNOWLEDGE | **AUTHOR** | V3_BACKLOG | Apache-2.0 (Original / Official Docs) | Author (L2_DOMAIN) |

## Notes on Gate A Reconciliation & Provenance
- Gate A Decision A1: Original AntiKit skills use `Apache-2.0`; adapted upstream components strictly preserve their original permissive licenses (`MIT` / `Apache-2.0`) and attribution without relicensing.
- Gate A Decisions A3 & A4: Approved 7 consolidations (4 MV3 references, `visual-design`, `owasp-security`, `regression-testing`); rejected 6 consolidations (`architecture-decision`, `structured-output`, `responsive-design`, `dashboard-design`, `embedding-retrieval`, `deployment-strategy`), restored as independent skills.
- Full 21-field records (canonical path, multi-bundle membership, origin type, commit SHAs, platform/Harness assessments, modifications, overlaps, evidence, uncertainties) live in [`research/skill-inventory.json`](skill-inventory.json).

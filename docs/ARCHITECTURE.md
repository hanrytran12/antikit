# Architecture — AntiKit

> Status: `VERIFIED` (Phase 2 Approved Baseline; Phase 3 Foundation active toward consolidated **Gate B — Foundation Approval**).

## 1. Strict Separation of Responsibilities (`VERIFIED`)
| Layer | Owner | Authoritative Scope |
|-------|-------|---------------------|
| Execution Platform | Google Antigravity | Model execution, native tools, skill/rule/plugin discovery, sandboxing, App/CLI/IDE surfaces |
| Governance Runtime | Antigravity Harness V2 (`node_modules/antigravity-harness`) | Single-feature state machine, Maker-Checker orchestration, snapshot-bound `harness gate`, scope guard, crash recovery, audit logs |
| Engineering Toolkit | AntiKit (`this repository`) | Modular skills, references, templates, canonical metadata registry, logical bundles, profiles, static validation, evaluation assets, safe installer |

AntiKit **never** introduces a separate Agent Runtime, **never** implements multi-provider adapters (Claude Code, Codex, Cursor, Windsurf), **never** hardcodes LLM providers or model IDs, and **never** modifies Harness Core, `.harness/runtime-state.json`, `AGENTS.md`, or `feature_list.json` pass authorization.

## 2. Three-Layer Composable Skill Architecture & Canonical Ownership
- **Conceptual Layers**: `L1_ENGINEERING` (stack-independent engineering craft), `L2_DOMAIN` (cross-stack disciplines), `L3_TECHNOLOGY` (framework/database/tool expertise).
- **Primary Types**: `PROCESS` (task methodology), `KNOWLEDGE` (technical guidance & patterns), `EVALUATION` (assessment rubrics & checklists).
- **Canonical Skill Ownership (`VERIFIED` Gate A Policy)**:
  - Every distinct skill has **exactly one** canonical implementation at `skills/<owner-bundle>/<skill-id>/SKILL.md`.
  - Multiple logical bundles may reference the same canonical skill ID in `bundles/<bundle-id>.json` (e.g., `security-review` is owned by `security` and referenced by both `security` and `core`).
  - Duplicate skill directories and independently evolving copies of the same skill are strictly forbidden.
  - `SKILL.md` frontmatter owns activation metadata (`name`, `description`); `registry/skills.json` owns lifecycle, canonical path, bundle membership, provenance, and licensing; `bundles/*.json` owns bundle grouping; `profiles/*.json` owns installation target & protection rules.

## 3. Skill Granularity Policy
Consolidation is **never** performed merely to reduce total skill count. Every proposed merge or split is evaluated across 8 explicit criteria: (1) independent activation boundaries, (2) independent engineering use cases, (3) responsibility overlap, (4) reference-loading efficiency, (5) composability, (6) maintenance cost, (7) effective context consumption, and (8) behavioral evaluation evidence. A skill remains independent whenever it provides a meaningful capability activatable without a proposed parent skill. Applying Gate A Decisions A3–A4 yields **113 distinct catalog skills** (`120` capability entries, `7` approved consolidations) and **27 distinct V1 skills + 3 consolidated V1 references**.

## 4. Measurable Context Efficiency & Line-Limit Reconciliation
- **Verified Platform Constraints (`VERIFIED` Antigravity Docs)**: 800-line / 46,080-byte per-read ceiling, 24,000-byte preloaded body limit, and 20,000-token shared customization budget across active skills, subagents, workflows, and MCP tools (overflow evicts largest descriptions to name-only).
- **Six Distinct Context Metrics**: AntiKit tracks (1) installed skill count, (2) discovery metadata size, (3) active skill description size, (4) loaded `SKILL.md` body size, (5) on-demand loaded reference size, and (6) total effective context consumption. Lowering skill count alone does not reduce effective context if descriptions or loaded bodies bloat.
- **Line-Limit Policy Reconciliation (Zero Harness Core Changes)**:
  - Harness V2 `tools/audit-harness.sh` enforces `< 200` lines only on 15 core Harness files (`AGENTS.md`, `ANTIGRAVITY.md`, `docs/{ARCHITECTURE,PRODUCT,RELIABILITY}.md`, etc.).
  - AntiKit's `scripts/verify-repo.mjs` enforces `< 200` lines and pure LF on repository source (`src/`, `scripts/`), tests (`tests/`), plans (`plans/`), research (`research/`), and documentation (`docs/`).
  - AntiKit skill content under `skills/<owner-bundle>/<skill-id>/SKILL.md` follows the dedicated Skill Content Policy (`docs/SKILL_STANDARD.md`): target `<= 250` lines (prefer `< 200` when lossless), hard cap `< 500` lines and `<= 20,000` bytes (safely under Antigravity's 24 KB preload truncation). Verbatim OSI license files (`LICENSE`, `LICENSE.txt`) and machine-readable JSON schemas/inventories are exempt from line caps.

## 5. Repository Layout & Snapshot-Bound Evaluation Isolation
- **Active (Phase 0–3A)**: Harness governance root files, `LICENSE`, `NOTICE`, `THIRD_PARTY_LICENSES.md`, `docs/`, `research/`, `schemas/`, `evals/scenarios/`, `src/validator/`, `registry/skills.json`, `bundles/{core,backend}.json`, `profiles/{standalone,harness}.json`, `plans/`, `evaluations/` (Harness immutable verdicts only), `scripts/`, `tests/`.
- **Planned (Phase 3B+ / Gate C)**: `skills/<owner-bundle>/<skill-id>/` (3 representative skills in Phase 3B; remaining V1 in Phases 4–5), `evals/reports/`, `src/{manifest,installer}/`, `bin/` (Phase 8 under Gate C milestone).
- **Why `evals/` Is Separate from `evaluations/` (`VERIFIED`)**: `node_modules/antigravity-harness/dist/src/shared/snapshot-hash.js` excludes root `evaluations/**` from `snapshotHash` because Harness reserves `evaluations/` for immutable Evaluator reports/records. Storing AntiKit skill behavioral scenarios/rubrics/pilot reports under `evals/` keeps them 100% snapshot-bound and collision-free with zero Harness Core modifications.

## 6. Security Boundaries & Conflict Resolution Hierarchy
- **Five-Layer Security Model** (detailed in `docs/HARNESS_INTEGRATION.md`): (1) Advisory skill instructions (behavioral guidance only — NOT a trusted security control), (2) Static validation, (3) Harness V2 runtime enforcement, (4) Human authorization, (5) OS-level isolation.
- **Conflict Resolution Order**: (1) Platform & safety constraints > (2) Human-approved project requirements & authorization > (3) Harness V2 governance & approved feature scope > (4) Project engineering conventions > (5) Task-specific AntiKit skill instructions > (6) General recommendations. Unreconcilable conflicts must stop the affected action and report explicitly.

# Phase 1: Proposed AntiKit Architecture

> Status: `PROPOSED` (Preview for Gate A; detailed schemas finalized in Phase 2 for Gate B Approval).

## 1. Three-Layer Composable Skill Architecture
AntiKit organizes skills into three conceptual layers and three primary types (`PROCESS`, `KNOWLEDGE`, `EVALUATION`), composed natively by Antigravity without introducing a separate runtime:
- **Layer 1 — Engineering Skills (`core`, `testing/tdd`)**: Technology-independent workflows and evaluation rubrics (`project-ideation`, `requirement-analysis`, `system-design`, `implementation-planning`, `code-review`, `systematic-debugging`, `verification`).
- **Layer 2 — Domain Skills**: Cross-stack technical disciplines (`rest-api-design`, `authentication-authorization`, `context-engineering`, `llm-evaluation`, `security-review`, `browser-extension-development`, `unit-testing`, `integration-testing`).
- **Layer 3 — Technology Skills**: Concrete stack guidance (`fastapi`, `react`, `typescript`, `postgresql`, `playwright`, `docker`, `github-actions`).

Example composition: `system-design` + `rest-api-design` + `fastapi` + `authentication-authorization` + `integration-testing` (zero AI/RAG/microservices introduced unless the task requires them).

## 2. AntiKit Skill Standard (`PROPOSED`, Aligned to Antigravity + Agent Skills Spec)
- **Frontmatter**: Strictly supported fields (`name`: 1-64 chars lowercase `a-z0-9-` matching folder name; `description`: concise `<= 350` chars recommended, hard cap `1,024` chars, third-person trigger + explicit `"Don't use for..."` negative trigger per `antigravity.google/docs/skills.md`). Optional spec fields (`license`, `compatibility`, `metadata`) kept minimal; never rely on experimental `allowed-tools` for security.
- **Size & Progressive Disclosure**:
  - `SKILL.md` body: target `<= 250` lines (hard static cap `< 500` lines and `<= 20,000` bytes — safely below Antigravity's 24 KB preload truncation and 800-line / 45 KiB read ceiling).
  - Supporting `references/`, `templates/`, `examples/`, `assets/`, `scripts/` created **only** when justified, kept **one level deep** from `SKILL.md`, with explicit load-trigger conditions ("Read `references/X.md` only when...").
  - Pure LF (`\n`), zero hidden network calls, zero auto-commits, zero Harness bypasses.

## 3. Canonical Metadata Ownership (No Unnecessary Duplication)
| Metadata Field | Canonical Source | Rationale |
|----------------|------------------|-----------|
| `name`, `description` (activation triggers) | `SKILL.md` frontmatter | Directly consumed by Antigravity discovery engine |
| `id`, `version`, `type`, `layer`, `category`, `path`, `bundles`, `relatedSkills`, `requiredSkills`, `origin` (repo/path/SHA), `license`, `compatibility`, `evaluation`, `status` | `registry/skills.json` | Keeps `SKILL.md` lean for context efficiency while enabling deterministic validation & installation |
| Bundle grouping (`id`, `name`, `description`, `skills[]`, `requiredBundles[]`) | `bundles/<bundle-id>.json` | Logical collections referencing skill IDs (zero duplicated skill folders) |
| Profile rules (`standalone` vs `harness`) | `profiles/{standalone,harness}.json` | Defines target discovery root, protected Harness files, and conflict policies |

Registry lifecycle statuses: `PLANNED` -> `RESEARCHED` -> `IMPLEMENTED` -> `STATIC_VALIDATED` -> `EVALUATION_PENDING` -> `EVALUATED` -> `RELEASE_READY` (plus `DEPRECATED` / `BLOCKED`). Static validation alone can never advance a skill past `STATIC_VALIDATED`.

## 4. Decoupled Source vs Target Installation Layout (`PROPOSED`)
- **AntiKit Source Repository**: Organized by conceptual bundle (`skills/<bundle>/<skill-id>/SKILL.md`) for clean maintainability — **never** scanned directly as nested Antigravity skills because Antigravity scans `.agents/skills/` one level deep.
- **Installed Consumer Target**: Minimal installer flattens selected bundle/skills into `<target>/.agents/skills/<skill-id>/` (or `~/.gemini/config/skills/<skill-id>/` if global is explicitly chosen), recording versions and SHA-256 hashes in `.agents/.antikit-manifest.json`.
- **Harness Profile Safety**: Installer verifies Harness files (`AGENTS.md`, `feature_list.json`, `.harness/`, `init.sh`, `tools/audit-harness.sh`, `evaluations/`) are **never modified**, preserves user-edited files on conflict, supports `--dry-run` and idempotent re-runs, and warns if an active Harness run is in `awaiting_review` (to avoid invalidating `snapshotHash`).

## 5. Conflict Resolution Hierarchy (`PROPOSED`)
When guidance from multiple sources or composed skills conflicts, agents resolve strictly in descending priority:
1. Platform and safety constraints
2. Human-approved project requirements and explicit authorization
3. Antigravity Harness V2 governance and approved feature scope
4. Project-specific engineering conventions
5. Task-specific AntiKit skill instructions
6. General recommendations and optional best practices
If a conflict between skills cannot be reconciled within this hierarchy, stop the affected action and report the conflict explicitly (Validation Scenario I).

## 6. Two-Tier Evaluation Architecture (`PROPOSED`)
- **Static Validation (`src/validator/`)**: Automated deterministic checks on frontmatter, byte/line caps, description length, unique IDs, valid paths, 1-level relative references, bundle integrity, DAG acyclicity on `requiredSkills`, license/provenance completeness, unsafe script patterns (`curl | sh`, `Invoke-Expression`, unapproved network calls), and known Harness governance conflicts.
- **Behavioral Evaluation (`evaluations/scenarios/`, separate from Harness `evaluations/evaluation-*`)**: Scenario suites (positive/negative triggers, ambiguous/conflicting constraints, greenfield vs existing repo, Scenarios A-J) supporting controlled baseline vs with-skill runs (including DeepSeek as primary evaluation target when configured). Unexecuted behavioral evals stay explicitly `NOT_RUN` or `BLOCKED`.

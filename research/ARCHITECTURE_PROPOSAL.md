# Phase 1 (Gate A Reconciled): AntiKit Architecture Proposal

> Status: `VERIFIED` (Gate A Approved Decisions Integrated; Full Specifications Delivered in Phase 2B/2C for Gate B Approval).

## 1. Three-Layer Composable Skill Architecture & Canonical Ownership
AntiKit organizes skills into three conceptual layers (`L1_ENGINEERING`, `L2_DOMAIN`, `L3_TECHNOLOGY`) and three primary types (`PROCESS`, `KNOWLEDGE`, `EVALUATION`), composed natively by Antigravity without introducing a separate runtime:
- **Canonical Skill Ownership (Section 3.1)**: Every distinct skill has **exactly one** canonical implementation under `skills/<canonical-bundle>/<skill-id>/SKILL.md`. Multiple bundles may reference the same canonical skill ID (for example, `security-review` is owned by `security` and referenced by both `security` and `core`). Duplicate skill directories and independently evolving copies are strictly prohibited.
- **Skill Granularity Policy (Section 3.2)**: Skills are **never** consolidated merely to reduce total count. Consolidation requires evidence across independent activation boundaries, independent engineering use cases, responsibility overlap, reference-loading efficiency, composability, maintenance cost, context consumption, and behavioral evaluation evidence.

## 2. AntiKit Skill Standard & Line-Limit Resolution
- **Frontmatter**: Strictly supported fields (`name`: 1-64 chars lowercase `a-z0-9-` matching folder name; `description`: concise `<= 350` chars recommended, `1,024` hard cap, third-person triggers + `"Don't use for..."` negative triggers). Optional spec fields (`license`, `compatibility`, `metadata`) kept minimal; never rely on `allowed-tools` for security.
- **Context Efficiency & Progressive Disclosure (Section 3.3)**: Distinguish installed skill count, discovery metadata size, active skill descriptions, loaded `SKILL.md` content, loaded references, and total effective context consumption. Reducing skill count alone does not reduce effective context if descriptions or loaded bodies bloat.
- **Line-Limit Policy Reconciliation (Zero Harness Core Changes)**:
  - Harness V2 `tools/audit-harness.sh` enforces `< 200` lines only on 15 core Harness files; AntiKit repo code, tests, scripts, plans, research docs, and `docs/*.md` also stay strictly `< 200` lines.
  - Skill packages under `skills/<bundle>/<skill-id>/SKILL.md` use the AntiKit Skill Content Policy: target `<= 250` lines (prefer `< 200` when lossless), hard boundary `< 500` lines and `<= 20,000` bytes (safely under Antigravity's 24 KB preload truncation and 800-line / 46,080-byte read ceiling). Supporting `references/` stay one level deep with explicit load triggers. Verbatim OSI license files (`LICENSE`, `LICENSE.txt`) are exempt from line caps.
- **Research-Driven `AUTHOR` & Permissive `REUSE` (Section 3.5)**: Every `AUTHOR` skill requires verified official documentation URLs/revisions, explicit engineering decisions, practical implementation guidance, failure modes, verification steps, and stated assumptions. `REUSE` remains explicitly permitted whenever an upstream skill satisfies AntiKit standards, licensing, and compatibility without forcing artificial edits.

## 3. Canonical Metadata Ownership & Decoupled Installation Layout
| Artifact | Canonical Owner | Rationale |
|----------|-----------------|-----------|
| Activation `name`, `description` | `SKILL.md` frontmatter | Directly consumed by Antigravity discovery engine |
| Skill `id`, `canonicalPath`, `ownerBundle`, `bundles[]`, `version`, `type`, `layer`, `origin`, `license`, `compatibility`, `evaluation`, `status` | `registry/skills.json` (`schemas/skill-registry.schema.json`) | Keeps `SKILL.md` lean while enabling deterministic validation & attribution |
| Logical bundle membership (`skills[]`, `requiredBundles[]`) | `bundles/<bundle-id>.json` (`schemas/bundle.schema.json`) | Multi-bundle references to canonical IDs without copying folders |
| Profile rules (`standalone` vs `harness`) | `profiles/{standalone,harness}.json` (`schemas/profile.schema.json`) | Target root, protected Harness files, and conflict policies |

- **Source vs Target Layout**: Source repo uses `skills/<canonical-bundle>/<skill-id>/`; future installer flattens selected skills into `<target>/.agents/skills/<skill-id>/` with SHA-256 manifest `.agents/.antikit-manifest.json`, preserving user-modified files and never touching Harness governance files.

## 4. Security Boundaries & Conflict Hierarchy (Section 3.4)
- **Advisory vs Enforced Controls**: Skill Markdown, negative triggers, and frontmatter are **advisory behavioral guidance**, NOT trusted security enforcement. AntiKit explicitly separates advisory instructions, static validation, runtime enforcement (Harness V2), human authorization, and OS-level isolation.
- **Future Executable Security Requirements**: Path traversal defense, symlink/junction handling, destination containment, manifest integrity, user-modified file preservation, untrusted upstream isolation, and zero unauthorized script execution.
- **Conflict Resolution Hierarchy**: (1) Platform & safety constraints > (2) Human-approved requirements & authorization > (3) Harness V2 governance & approved scope > (4) Project engineering conventions > (5) Task-specific AntiKit skill instructions > (6) General recommendations.

## 5. Evaluation Architecture & Harness `evaluations/` Isolation (Sections 4 & 5)
- **Directory Separation (`VERIFIED` via `snapshot-hash.js`)**: Harness V2 reserves root `evaluations/` for immutable Evaluator verdicts and **excludes `evaluations/**` from `snapshotHash`**. AntiKit stores its skill behavioral evaluation assets under **`evals/`** (`evals/scenarios/`, `evals/rubrics/`, `evals/reports/`) so scenario specifications are snapshot-bound and never collide with Harness verdicts.
- **Early Phase 3 Pilot**: Behavioral evaluation begins in Phase 3 (not deferred to Phase 7) with a lightweight reproducible pilot on the 3 representative skills (`project-ideation`, `fastapi`, `code-review`), targeting DeepSeek A/B comparison where available and honest `NOT_RUN`/`BLOCKED` reporting otherwise, alongside live Antigravity runtime validation.

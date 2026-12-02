# Architecture — AntiKit

> Responsibility separation, verified platform boundaries, and proposed toolkit layout for `antikit`.
> Items marked `PROPOSED` await Gate A / Gate B human approval before implementation.

## Strict Separation of Responsibilities
| Layer | Owner | Authoritative Scope |
|-------|-------|---------------------|
| Execution Platform | Google Antigravity | Model execution, native tools, skill/rule/plugin discovery, sandboxing, UI/CLI surfaces |
| Governance Runtime | Antigravity Harness V2 (`node_modules/antigravity-harness`) | Single-feature state machine, Maker-Checker orchestration, snapshot-bound `harness gate`, scope guard, crash recovery, JSONL audit logs |
| Engineering Toolkit | AntiKit (`this repository`) | Modular skills, references, templates, skill registry, logical bundles, static validation, evaluation assets, safe installer |

AntiKit **never** modifies Harness Core internals, mutates `.harness/runtime-state.json`, sets `feature_list.json` `status = "pass"`, weakens tests, or overrides root `AGENTS.md`.

## Verified Antigravity Discovery vs Harness Layout
- **VERIFIED (Antigravity live docs)**: Antigravity discovers workspace skills one level deep under `.agents/skills/<name>/SKILL.md` (legacy `.agent/skills/`) or via `.agents/skills.json`, and global skills under `~/.gemini/config/skills/<name>/SKILL.md`.
- **VERIFIED (Antigravity limits)**: 800-line / 46,080-byte per-read ceiling, 24,000-byte preloaded body limit, and 20,000-token shared customization budget (evicts largest descriptions to name-only on overflow).
- **VERIFIED (Harness V2 layout)**: Harness scripts (`init.sh`, `tools/audit-harness.sh`) check root `skills/*/SKILL.md` (currently `skills/harness-creator/SKILL.md`). AntiKit source layout is decoupled from installed target layout so the installer maps skills cleanly into `.agents/skills/` without colliding with Harness root files.

## Repository Layout
- **Active (Phase 0-1)**: Harness root governance files, `docs/`, `plans/`, `evaluations/`, `scripts/` (repo verification), `tests/` (baseline & research validation), and `research/` (Phase 0-1 research artifacts).
- **PROPOSED (Phase 2+, pending Gate A/B)**: `skills/<layer-or-bundle>/<skill-id>/`, `bundles/*.json`, `registry/skills.json`, `profiles/{standalone,harness}.json`, `evaluations/{scenarios,rubrics,reports}/` (separate from Harness `evaluations/evaluation-*` artifacts), `src/{validator,manifest,installer}/`, `bin/`.

## Conflict Resolution Hierarchy (PROPOSED)
1. Platform and safety constraints
2. Human-approved project requirements and authorization
3. Harness governance and approved execution scope
4. Project-specific engineering conventions
5. Task-specific AntiKit skill instructions
6. General recommendations and optional practices

## Repository Hygiene Constraints
- Zero unnecessary runtime dependencies; Node.js >= 22 ESM modules with named exports.
- Source, test, script, plan, and human-facing docs stay strictly `< 200` lines with pure LF (`\n`).
- Machine-readable JSON inventories/state (`feature_list.json`, `research/skill-inventory.json`, `.harness/*.json`) and immutable Harness evaluation artifacts are exempt from the 200-line cap.

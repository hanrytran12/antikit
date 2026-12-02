# Phase 0 (Gate A Reconciled): Repository and Environment Assessment

> Status tags: `VERIFIED` | `ASSUMPTION` | `PROPOSED` | `UNKNOWN` | `BLOCKED` | `NOT_RUN`
> Inspection Date: 2026-12-02 | Reconciled with Gate A Decision A6: 2026-12-03 | Workspace: `<workspace-root>` (AntiKit repository)

## 1. Current Repository & Environment State (`VERIFIED`)
- **OS & Toolchain**: Windows host; Node.js `v22.16.0`, npm `10.9.2`, Git `2.47.1.windows.1`, Git Bash, `curl 8.23.0`, GitHub CLI (`gh`, authenticated read-only access).
- **VCS State (Updated per Gate A Decision A6)**: Initialized local Git repository on `main` (`git config core.autocrlf false`, zero remotes configured, `100755` executable mode bits set on `init.sh`, `tools/audit-harness.sh`, `tools/ci-verify.sh`, hardened `.gitignore` and `.gitattributes`, secret & machine-path scan clean). Phase 0-1 baseline committed locally as `a9c06b5` (`chore: establish Phase 0-1 research and Harness V2 baseline`). Remote operations remain strictly prohibited without separate human authorization.
- **Harness Baseline**: Scaffolded via `npx harness scaffold` using `antigravity-harness` v2.0.0 (`github:hanrytran12/antigravity-harness#feat/cli-scaffold-packaging`). Features `initial-setup` (Iter 1, avg `4.89/5.00`) and `phase-0-1-research` (Iter 2, avg `4.89/5.00`) both passed independent Maker-Checker review.
- **Pre-existing Skills**: Only `skills/harness-creator/SKILL.md` (scaffolded by Harness V2). Zero AntiKit skills, registry, bundles, or installer exist yet.

## 2. Antigravity Harness V2 Internals Audit (`VERIFIED`)
Inspected compiled runtime modules under `node_modules/antigravity-harness/dist/src/`:
- **State Machine (`runtime/state-machine.js`)**: Enforces single active run (`ERR_CONCURRENT_FEATURE`), dependency satisfaction, plan presence before `implementing`, and phase transitions (`idle -> bootstrap -> planning -> implementing -> self_verifying -> checkpointed -> awaiting_review -> under_review -> quality_gate -> final_verifying -> completed | retrying | escalated`).
- **Quality Gate (`runtime/quality-gate.js`, `runtime/gate-applier.js`)**: Enforces `evaluatedBy === "evaluator"`, live SHA-256 `snapshotHash` match (`ERR_SNAPSHOT_STALE`), `evidenceQuality === "SPECIFIC"`, `rubricAverage >= 4.0`, `minScore >= 3`, `evidenceScore >= 4`, `0` blocking issues, `0` automatic fail reasons, and `>= 1` passing mandatory command. Writes immutable reports via `O_EXCL` (`wx`).
- **Scope Guard (`runtime/scope-guard.js`, `runtime/scope-helpers.js`)**: Extracts `## Planned Files` from `plans/<feature-id>.md`. With local Git initialized, `npx harness scope-check --json` automatically detects changed files via Git diff/status (and still accepts `--files`).
- **Snapshot Hash (`shared/snapshot-hash.js`)**: Excludes `.git`, `node_modules`, `dist`, `build`, `coverage`, `evaluations`, `.harness`, and root bookkeeping markdown/JSON (`feature_list.json`, `loop-state.md`, `progress.md`, `session-handoff.md`, `quality-document.md`, `clean-state-checklist.md`, `evaluation-request.md`). **Includes** `.agents/`, `skills/`, `research/`, `schemas/`, and `evals/` in snapshot hashes.
- **Context Planner (`runtime/context-planner.js`)**: Emits `.harness/context-manifest.json` pointing to essential files and `docs/{ARCHITECTURE,PRODUCT,RELIABILITY}.md`; does **not** manage skill discovery.
- **Platform Capabilities (`npx harness capabilities --json`)**: Reports `mode: "manual_fresh_session"` in shell subshells while Antigravity agent sessions natively invoke `define_subagent` / `invoke_subagent`.
- **Verification Scripts (`init.sh`, `tools/audit-harness.sh`, `tools/ci-verify.sh`)**: Require `skills/*/SKILL.md` (`>= 1` skill at repo root), `< 200` lines on 15 core Harness files, pure LF (`0` CR), executable `.sh` mode, and zero `continue-on-error` bypasses in `.github/workflows/harness-ci.yml`.

## 3. Existing `project-ideation` Skill Audit (Section 18) (`VERIFIED`)
Inspected `hanrytran12/antigravity-harness` across **all** branches (`main` @ `e6a67fcab1081c02655950be943711d0b602f382`, `feat/cli-scaffold-packaging` @ `77224287513d`), PR #1, and GitHub code search (`repo:hanrytran12/antigravity-harness ideation`):
- **Finding**: **No `project-ideation` skill exists** anywhere in `hanrytran12/antigravity-harness` or in the AntiKit workspace. Both branches contain only `skills/harness-creator/SKILL.md`.
- **Implication**: No duplicate canonical implementation exists and no migration/deprecation shim is required in Harness. AntiKit establishes the canonical generic `project-ideation` skill in Phase 3 (approved in Gate A Decision A5).

## 4. BasedKit Architecture & Installer Audit (`VERIFIED`)
Inspected `dat-hoangnguyentuandat/basedkit` (`a58373b6b5c41f39e3a1772813ddacbfe31fe8d1`): `README.md`, `LICENSE`, `NOTICE`, `bin/basedkit.mjs`, `bin/bundle-catalog.mjs`, `installer/install.mjs`, `engineer/skills/THIRD_PARTY_NOTICES.md`, and all 45 `SKILL.md` frontmatters plus 10+ full skill bodies.
- **Reusable Architectural Concept**: `ManagedInstaller` in `installer/install.mjs` (lines 118-208) demonstrates a clean zero-dependency SHA-256 managed manifest pattern preserving user-modified files and isolating conflicts.
- **Excluded / Unsafe Patterns**: (1) `.claude/`/`.codex/` multi-provider conversion; (2) mutating root `AGENTS.md` (conflicts with Harness `< 200`-line check); (3) remote `curl | sh` / `Invoke-Expression` self-updater; (4) monolithic kitchen-sink skills with unsupported stats and Claude hooks; (5) mixed/unverified upstream licensing (`NOTICE` disclaims ClaudeKit; 17+ skills omit license; `pdf-translate` AGPL-3.0; `seo/SKILL.md` 5,350 lines).

## 5. Constraints & Remaining Unknowns
- **Constraint (`VERIFIED`)**: Never modify Harness Core (`node_modules/antigravity-harness`); external skill installation must work without Harness Core changes.
- **Unknown (`UNKNOWN` / `NOT_RUN`)**: Live Antigravity App/CLI/IDE runtime discovery of `.agents/skills/` and `.agents/skills.json` on Windows paths is `NOT_RUN` (explicit 10-point live validation procedure prepared in Phase 2C and scheduled for early Phase 3 execution).
- **Unknown (`NOT_RUN`)**: DeepSeek model behavioral evaluation pilot is `NOT_RUN` (methodology and scenarios prepared in Phase 2C for early Phase 3 pilot when model access is available).

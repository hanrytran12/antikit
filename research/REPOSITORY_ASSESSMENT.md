# Phase 0: Repository and Environment Assessment

> Status tags: `VERIFIED` | `ASSUMPTION` | `PROPOSED` | `UNKNOWN` | `BLOCKED` | `NOT_RUN`
> Inspection Date: 2026-12-02 | Workspace: `d:\antikit`

## 1. Current Repository & Environment State (`VERIFIED`)
- **OS & Toolchain**: Windows host; Node.js `v22.16.0`, npm `10.9.2`, Git `2.47.1.windows.1`, Git Bash (`C:\Program Files\Git\bin\bash.exe`), `curl 8.23.0`, GitHub CLI (`gh`, authenticated read-only access).
- **VCS State**: **No `.git` repository initialized** (`git rev-parse HEAD` fails; `npx harness snapshot` reports `gitHead: null`). Per Rule 30, Git initialization/commits await explicit human authorization.
- **Harness Baseline**: Scaffolded via `npx harness scaffold` using `antigravity-harness` v2.0.0 (`github:hanrytran12/antigravity-harness#feat/cli-scaffold-packaging`). Feature `initial-setup` passed independent Maker-Checker review (`initial-setup-iter-1`, avg `4.89/5.00`, `evaluations/evaluation-report-initial-setup-iter-1.md`).
- **Pre-existing Skills**: Only `skills/harness-creator/SKILL.md` (scaffolded by Harness V2). Zero AntiKit skills, registry, bundles, or installer exist yet.

## 2. Antigravity Harness V2 Internals Audit (`VERIFIED`)
Inspected compiled runtime modules under `node_modules/antigravity-harness/dist/src/`:
- **State Machine (`runtime/state-machine.js`)**: Enforces single active run (`ERR_CONCURRENT_FEATURE`), dependency satisfaction, plan presence before `implementing`, and phase transitions (`idle -> bootstrap -> planning -> implementing -> self_verifying -> checkpointed -> awaiting_review -> under_review -> quality_gate -> final_verifying -> completed | retrying | escalated`).
- **Quality Gate (`runtime/quality-gate.js`, `runtime/gate-applier.js`)**: Enforces `evaluatedBy === "evaluator"`, live SHA-256 `snapshotHash` match (`ERR_SNAPSHOT_STALE`), `evidenceQuality === "SPECIFIC"`, `rubricAverage >= 4.0`, `minScore >= 3`, `evidenceScore >= 4`, `0` blocking issues, `0` automatic fail reasons, and `>= 1` passing mandatory command. Writes immutable reports via `O_EXCL` (`wx`).
- **Scope Guard (`runtime/scope-guard.js`, `runtime/scope-helpers.js`)**: Extracts `## Planned Files` from `plans/<feature-id>.md`. Without `.git`, `detectChangedFiles()` throws `ERR_SCOPE_VIOLATION` unless `--files` is explicitly provided.
- **Snapshot Hash (`shared/snapshot-hash.js`)**: Excludes `.git`, `node_modules`, `dist`, `build`, `coverage`, `evaluations`, `.harness`, and root bookkeeping markdown/JSON (`feature_list.json`, `loop-state.md`, `progress.md`, `session-handoff.md`, `quality-document.md`, `clean-state-checklist.md`, `evaluation-request.md`). **Includes** `.agents/` and `skills/` and `research/` in snapshot hashes.
- **Context Planner (`runtime/context-planner.js`)**: Emits `.harness/context-manifest.json` pointing to essential files and `docs/{ARCHITECTURE,PRODUCT,RELIABILITY}.md`; does **not** manage skill discovery.
- **Platform Capabilities (`npx harness capabilities --json`)**: Reports `mode: "manual_fresh_session"` in shell subshells (Node cannot detect agent-layer `invoke_subagent`), while Antigravity agent sessions natively invoke `define_subagent` / `invoke_subagent`.
- **Verification Scripts (`init.sh`, `tools/audit-harness.sh`, `tools/ci-verify.sh`)**: Require `skills/*/SKILL.md` (`>= 1` skill at repo root), `< 200` lines on 15 core Harness files, pure LF (`0` CR), executable `.sh` mode, and zero `continue-on-error` bypasses in `.github/workflows/harness-ci.yml`.

## 3. Existing `project-ideation` Skill Audit (Section 18) (`VERIFIED`)
Inspected `hanrytran12/antigravity-harness` across **all** branches (`main` @ `e6a67fcab1081c02655950be943711d0b602f382`, `feat/cli-scaffold-packaging` @ `77224287513d`), PR #1, and GitHub code search (`repo:hanrytran12/antigravity-harness ideation`):
- **Finding**: **No `project-ideation` skill exists** anywhere in `hanrytran12/antigravity-harness` or in local `d:\antikit`. Both branches contain only `skills/harness-creator/SKILL.md`.
- **Implication**: No duplicate canonical implementation exists and no migration/deprecation shim is required in Harness. AntiKit can establish the canonical generic `project-ideation` skill directly in Phase 3 (adapting verified MIT frameworks from `addyosmani/agent-skills/skills/idea-refine` and `obra/superpowers/skills/brainstorming`, stripped of telemetry and Superpowers/Claude-specific coupling, and expanded to cover feasibility, POC planning, risk analysis, decision tracking, human approval, and development handoff without auto-implementing).

## 4. BasedKit Architecture & Installer Audit (`VERIFIED`)
Inspected `dat-hoangnguyentuandat/basedkit` (`a58373b6b5c41f39e3a1772813ddacbfe31fe8d1`): `README.md`, `LICENSE`, `NOTICE`, `bin/basedkit.mjs`, `bin/bundle-catalog.mjs`, `installer/install.mjs`, `engineer/skills/THIRD_PARTY_NOTICES.md`, and all 45 `SKILL.md` frontmatters plus 10+ full skill bodies.
- **Reusable Concept**: `ManagedInstaller` in `installer/install.mjs` (lines 118-208) demonstrates a clean zero-dependency SHA-256 managed manifest pattern that preserves user-modified files and isolates conflicts under a `conflicts/` folder.
- **Excluded / Unsafe Patterns**:
  1. Multi-provider conversion targeting `.claude/` and `.codex/` only (`transformCodexText`).
  2. Mutating target repo's root `AGENTS.md` (`mergeTextFile` lines 440-447) — **directly conflicts** with Harness V2 `AGENTS.md` `< 200`-line check and governance rules.
  3. Remote script self-update (`curl -fsSL ... | sh`, `Invoke-RestMethod | Invoke-Expression` in `bin/basedkit.mjs` lines 200-206) — violates AntiKit security rules.
  4. Coarse kitchen-sink skills (`backend-development`, `databases`, `devops`) with unsupported stats and Claude Code hook dependencies (`CLAUDE_CODE_TASK_LIST_ID`, `.claude/.basedkit.json`, `set-active-plan.cjs`).
  5. Mixed/unverified upstream licensing (`NOTICE` disclaims ClaudeKit ownership; 17+ skills omit any license; `pdf-translate` is AGPL-3.0; `seo/SKILL.md` is 5,350 lines).

## 5. Initial Constraints, Blockers & Unknowns
- **Constraint (`VERIFIED`)**: Do not modify Harness Core (`node_modules/antigravity-harness`); external skill installation must work without Harness Core changes.
- **Blocker / Limitation (`VERIFIED`)**: No `.git` directory exists in `d:\antikit`. `harness scope-check` requires explicit `--files`, `git rev-parse HEAD` is unavailable (`gitHead: null`), and Linux CI executable bits (`100755`) cannot be staged until a Git repo is authorized.
- **Unknown (`UNKNOWN`)**: Live runtime discovery validation of `.agents/skills/` and `.agents/skills.json` inside an active Antigravity App/CLI/IDE session on a target consumer repo is `NOT_RUN` in Phase 0-1 (proposed validation procedure recorded in `research/COMPATIBILITY_REPORT.md`).
- **Unknown (`UNKNOWN`)**: DeepSeek model behavioral evaluation execution is `NOT_RUN` (no DeepSeek API runtime configured in this workspace; deferred to Phase 7 behavioral evals).

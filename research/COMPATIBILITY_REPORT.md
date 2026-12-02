# Phase 0: Antigravity and Harness Compatibility Report

> Status tags: `VERIFIED` (docs/code) | `RUNTIME_VERIFIED` | `ASSUMPTION` | `PROPOSED` | `UNKNOWN` | `NOT_RUN`
> Sources: Live `https://antigravity.google/docs/{skills,customization-discovery,plugins,rules}.md`, built-in `agy-customizations` & `antigravity-guide` skills, `https://agentskills.io/specification.md`, and `node_modules/antigravity-harness` v2.0.0.

## 1. Antigravity Skill Discovery Specification (`VERIFIED` via Official Docs)
| Capability | Official Verified Behavior | Evidence Source |
|------------|----------------------------|-----------------|
| Workspace skill root | `<workspace-root>/.agents/skills/<skill-name>/SKILL.md` (backward-compatible legacy `.agent/skills/`, `_agents/skills/`, `_agent/skills/`) | `antigravity.google/docs/skills.md`, `customization-discovery.md` |
| Personal / Global root | `~/.gemini/config/skills/<skill-name>/SKILL.md` (shared by App, CLI, IDE; legacy `~/.gemini/antigravity/skills/` on IDE; CLI also reads `~/.gemini/antigravity-cli/skills/` and `~/.gemini/skills/`) | `antigravity.google/docs/skills.md`, `customization-discovery.md` |
| Plugin skill root | `.agents/plugins/<plugin>/skills/<skill-name>/SKILL.md` or `~/.gemini/config/plugins/<plugin>/skills/` (namespaced `<plugin>:<skill>`) | `antigravity.google/docs/plugins.md`, `customization-discovery.md` |
| Discovery manifest | `.agents/skills.json` (`entries[]`, `inherits[]`, `include_only[]`, `exclude[]`); scans directories **one level deep**; wildcards **not** supported; `~` not expanded | `antigravity.google/docs/customization-discovery.md` |
| Scan depth | Strictly **one level deep** inside `skills/`. Nested category paths like `.agents/skills/backend/fastapi/SKILL.md` are **skipped** unless flattened or listed in `.agents/skills.json` `include_only` | `antigravity.google/docs/customization-discovery.md` |
| Precedence order | 1. Repo personal dir (`.gemini/config.json`) > 2. Workspace `.agents/` & manifests > 3. Global `~/.gemini/config/` > 4. Built-in skills (CLI `~/.gemini/skills/` overrides all) | `antigravity.google/docs/customization-discovery.md` |
| Required frontmatter | `description` required by Antigravity (`name` optional, defaults to dir name); Agent Skills Spec requires both `name` (1-64 chars, `a-z0-9-`, matches dir name) and `description` (1-1024 chars) | `antigravity.google/docs/skills.md`, `agentskills.io/specification.md` |
| Supported subdirs | `references/`, `scripts/`, `examples/`, `resources/` (Antigravity docs) and `assets/` (Agent Skills Spec). Keep references one level deep from `SKILL.md` | `antigravity.google/docs/skills.md`, `agentskills.io/specification.md` |
| Activation modes | Autonomous model decision from `name` + `description`, or manual `/<skill-name>` slash command (App & CLI; CLI supports `/skills reload`) | `antigravity.google/docs/skills.md`, `customization-discovery.md` |

## 2. Antigravity Runtime Size Limits & Token Budgets (`VERIFIED` via Official Docs)
| Limit | Enforced Threshold | Impact on AntiKit Design |
|-------|--------------------|--------------------------|
| Per-read file ceiling | **800 lines** or **46,080 bytes** (45 KiB) | Keep every `SKILL.md` and `references/*.md` well under 500 lines / 24 KB for guaranteed single-read ingestion |
| Preloaded body limit | **24,000 bytes** (truncated from bottom; `agy plugin validate` warns) | Enforce hard static check `<= 20,000 bytes` (and `< 500` lines) on AntiKit `SKILL.md` bodies |
| Aggregate customization budget | **20,000 tokens** shared by all active skills (`name` + path + `description`), subagents, workflows, and MCP tools (separate from 20,000-token rules budget). Overflow evicts largest descriptions to name-only | **Critical**: Installing 120 verbose skills at once would exhaust the budget and trigger eviction! Supports AntiKit's selective bundle installation, skill consolidation, and concise `<= 350`-char descriptions with brief negative triggers |

## 3. Harness V2 Integration & Directory Mismatch Analysis (`VERIFIED`)
1. **Directory Mismatch Discovered**:
   - Antigravity Harness V2 (`init.sh`, `tools/audit-harness.sh`, `ANTIGRAVITY.md`) places `skills/harness-creator/SKILL.md` at repo root `skills/*/SKILL.md`.
   - Official Antigravity discovery scans `<workspace-root>/.agents/skills/*/SKILL.md` (NOT root `skills/` unless registered in `.agents/skills.json`).
   - **Impact**: AntiKit can distribute cleanly into `<target>/.agents/skills/<skill-id>/` with **zero collision** against Harness root `skills/harness-creator/`, `AGENTS.md`, `init.sh`, or `tools/audit-harness.sh`, AND **requires zero changes to Harness Core**.
2. **Harness Snapshot & Scope Interaction**:
   - `snapshot-hash.js` hashes `.agents/**` along with all non-excluded workspace files. Therefore, installing AntiKit skills into a Harness-governed repo MUST happen **between** feature runs (never mid-review after `harness submit`, which would invalidate `snapshotHash`), or be declared in a feature plan if installed during a tracked feature.
3. **Standalone vs Harness Profile Boundaries (`PROPOSED`)**:
   - **Standalone Profile**: Installs selected skills to `.agents/skills/<skill-id>/` (or `~/.gemini/config/skills/<skill-id>/` when global is explicitly requested) plus `.agents/.antikit-manifest.json` (managed file hashes/versions). Never modifies `AGENTS.md`, `GEMINI.md`, or `.agents/rules/`.
   - **Harness Profile**: Installs the exact same skill payload to `.agents/skills/<skill-id>/` while verifying Harness files (`AGENTS.md`, `feature_list.json`, `.harness/`, `init.sh`, `tools/audit-harness.sh`, `evaluations/`) are **untouched**, and excluding any skill/instruction that introduces competing lifecycle state machines, auto-commits, or self-approval.
4. **Governance Conflict Guards (`VERIFIED` from upstream audit)**:
   - Upstream skills from `obra/superpowers` (`using-superpowers`, `subagent-driven-development`, `executing-plans`, `finishing-a-development-branch`, `using-git-worktrees`) and `basedkit` (`planning`, `research`, `installCodex` `AGENTS.md` injection) conflict with Harness V2 and MUST be excluded or stripped of orchestration/commit directives.

## 4. Compatibility Evidence Classification & Validation Procedure
| Area | Current Status | Verification Evidence / Proposed Procedure |
|------|----------------|--------------------------------------------|
| Antigravity skill paths, frontmatter, budgets | `VERIFIED` (docs) | Fetched live `antigravity.google/docs/{skills,customization-discovery,plugins,rules}.md` on 2026-12-02 |
| Agent Skills Open Standard compliance | `VERIFIED` (docs) | Fetched live `agentskills.io/{specification,best-practices,evaluating-skills}.md` on 2026-12-02 |
| Harness V2 runtime invariants & isolation | `VERIFIED` (code) | Inspected `node_modules/antigravity-harness/dist/src/**` and executed `init.sh`, `audit-harness.sh`, `ci-verify.sh`, `harness gate` |
| Runtime activation of `.agents/skills/` in Antigravity App/CLI/IDE | `UNKNOWN` / `NOT_RUN` | **Proposed Validation (Phase 3/6)**: Install 3 representative skills into a scratch workspace under `.agents/skills/`, launch `agy` (`agy --help` / `/skills`) and Antigravity App **Customizations > Installed**, verify discovery, token count, positive trigger, negative trigger, and on-demand `references/` read |
| Optional `.agents/skills.json` manifest loading on Windows paths | `UNKNOWN` / `NOT_RUN` | **Proposed Validation (Phase 6)**: Test relative forward-slash `entries[].path` in `.agents/skills.json` on Windows Antigravity App & CLI and record observed behavior before supporting manifest-mode install |
| `allowed-tools` experimental frontmatter enforcement in Antigravity | `UNKNOWN` | Not listed in Antigravity's supported frontmatter table (`name`, `description` only); do **not** depend on `allowed-tools` for security |
| DeepSeek / multi-model behavioral effectiveness | `NOT_RUN` | Deferred to Phase 7 comparative baseline vs with-skill evaluation once Phase 3 representative skills are approved |

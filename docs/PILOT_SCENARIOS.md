# AntiKit V1 Pilot Scenarios & Skill Composition Guide

Verified skill-composition blueprints across all **5 required project categories** plus an optional end-to-end planning/composition pilot (**Zalo Smart Scheduler**). All skill counts, deduplication sets, and context footprints below are verified programmatically by `tests/pilot-scenarios.test.mjs` using real `planInstall`, `installSkills`, and `validateTarget` runs in isolated temporary workspaces.

## 1. Five Core Project Category Pilots (`VERIFIED` via Automated Installer Runs)

| Pilot | Project Category | Profile | Command Bundles | Resolved Skills | Deduped | Desc Chars (~Tokens) | `SKILL.md` Bytes |
|-------|------------------|---------|-----------------|-----------------|---------|----------------------|------------------|
| **P1** | Traditional CRUD / Business App | `standalone` & `harness` | `core,backend,frontend,testing` | `20` | none | `6,145` (`~1,537` tok) | `123,273`B |
| **P2** | Backend API Service | `harness` | `core,backend,testing,security` | `18` | `security-review` | `5,461` (`~1,366` tok) | `111,259`B |
| **P3** | AI-Enabled Application | `standalone` | `core,ai-engineering,backend,testing` | `23` | none | `7,056` (`~1,764` tok) | `144,243`B |
| **P4** | Browser Extension (Manifest V3) | `standalone` | `core,browser-extension,frontend,testing` | `19` | none | `5,812` (`~1,453` tok) | `116,613`B |
| **P5** | Existing Codebase Maintenance / Refactoring | `harness` | `core,testing,security` | `15` | `security-review` | `4,521` (`~1,131` tok) | `90,329`B |

- **P1 (Traditional CRUD / Business App)**: Combines `requirement-analysis` + `implementation-planning` + `rest-api-design` + `authentication-authorization` + `fastapi` + `typescript` + `react` + `unit-testing`/`integration-testing` + `code-review`/`security-review`.
- **P2 (Backend API Service)**: Installs under `--profile harness` preserving all `12` Harness governance paths while deduplicating canonical `security-review` across `core` and `security` (`~6.8%` of Antigravity's `20,000`-token ceiling).
- **P3 (AI-Enabled Application)**: Composes all `5` model-agnostic AI Engineering skills (`llm-integration`, `prompt-engineering`, `context-engineering`, standalone `structured-output`, `llm-evaluation`) alongside backend contracts and automated testing without vendor lock-in.
- **P4 (Manifest V3 Browser Extension)**: Composes `browser-extension-development` (on-demand references for content scripts, `MutationObserver`/DOM lifecycle, messaging/storage, and ephemeral service workers) + `browser-extension-security` + `typescript`/`react` + testing.
- **P5 (Existing Codebase Maintenance)**: Minimal `15`-skill footprint (`~5.7%` of 20k budget) prioritizing `systematic-debugging`, `refactoring`, `testing-strategy`, `unit-testing`, `integration-testing`, `code-review`, and `security-review`.

## 2. Optional End-to-End Composition Pilot: Zalo Smart Scheduler (Planning Only)
> **Strict Scope Boundary**: AntiKit does **not** implement Zalo Smart Scheduler product code and contains **zero** Zalo DOM selectors, URLs, or product assumptions in any reusable skill under `skills/` (enforced automatically by `tests/pilot-scenarios.test.mjs` and `tests/domain-skills.test.mjs`).

This pilot demonstrates how an engineer planning a realistic multi-domain product (Manifest V3 browser extension + scheduling backend + AI message drafting + React popup/options UI + security/testing) composes AntiKit's reusable V1 skills:

### Option A — Full Cross-Cutting Architecture Install (All `7` V1 Bundles)
```bash
node bin/antikit.mjs install --target /path/to/zalo-scheduler-workspace \
  --profile harness --bundles core,browser-extension,ai-engineering,backend,frontend,testing,security
```
- **Measured Footprint**: `27` distinct V1 skills (`security-review` deduplicated cleanly), `8,347` desc chars (`~2,087` est. desc tokens = `~10.4%` of `20,000`-token budget), `170,527` total `SKILL.md` bytes, `12` `LICENSE.txt` + `12` `NOTICE.txt` preserved.

### Option B — Recommended Focused Per-Sprint Slices (Lowest Context Noise)
1. **Sprint 1 — Discovery, Architecture & MV3 Extension Shell** (`core,browser-extension,testing` -> `17` skills, `5,128` desc chars / `~1,282` tokens, `104,599`B): Uses `project-ideation`, `requirement-analysis`, `system-design`, `architecture-decision`, `browser-extension-development`, and `browser-extension-security` while keeping Zalo-specific DOM selectors strictly inside project-owned docs/code.
2. **Sprint 2 — AI Drafting, Structured Extraction & Scheduling API** (`core,ai-engineering,backend,testing` -> `23` skills, `7,056` desc chars / `~1,764` tokens, `144,243`B): Uses `structured-output` (validated schedule payloads), `llm-integration`, `llm-evaluation`, `rest-api-design`, `authentication-authorization`, `fastapi`, and `integration-testing`.

## 3. Gate C Readiness Classification (`CONDITIONAL_READY`)
| Criterion | Status | Evidence |
|-----------|--------|----------|
| `27` distinct V1 skills (`30` caps, `7` bundles, `0` V2/V3 skills) | `VERIFIED` | `npm run validate`, `registry/skills.json`, `tests/domain-skills.test.mjs` |
| Zero-dep installer, security controls, rollback, distribution audit | `VERIFIED` | `tests/installer*.test.mjs`, `docs/DISTRIBUTION.md`, `npm pack --dry-run` |
| All 5 category pilots + Zalo composition pilot (zero skill coupling) | `VERIFIED` | `tests/pilot-scenarios.test.mjs` (`planInstall` + `installSkills` + `validateTarget`) |
| Harness V2 non-interference & zero Harness Core edits | `VERIFIED` | `bash init.sh`, `bash tools/audit-harness.sh .`, `tests/phase-6-integration.test.mjs` |
| Interactive Antigravity Desktop App native discovery | `NOT_RUN` | Turnkey guide at `docs/MANUAL_NATIVE_VALIDATION.md`; `compatibility.antigravity: "DOCS_VERIFIED"` |
| Live DeepSeek behavioral evaluation (Decision B8) | `BLOCKED` / `NOT_RUN` | No local DeepSeek key/weights; preliminary A/B ran on `pro`-tier model (`9` skills); `behavioralStatus: "NOT_RUN"` |

Because interactive Antigravity Desktop App discovery and live DeepSeek evaluation remain transparently unexecuted human-actionable verification debt, AntiKit V1 classifies itself honestly as **`CONDITIONAL_READY`** (not `RELEASE_READY`) pending Gate C human decisions.

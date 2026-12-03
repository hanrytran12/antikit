# AntiKit

Curated, modular, research-driven, and evaluated **Agent Skill Toolkit** designed exclusively for **Google Antigravity** (Standalone workspaces and **Antigravity Harness V2** repositories).

> **V1 Status**: `CONDITIONAL_READY` (pending Gate C Human Release Approval — `27` distinct V1 skills covering `30` V1 capabilities across `7` logical bundles; statically validated, installer-verified, and preliminarily A/B evaluated; interactive Antigravity Desktop App native discovery and live DeepSeek evaluation remain explicit `NOT_RUN` / `BLOCKED` verification debt).

## What AntiKit Is (and Is Not)
- **Is**: Reusable, model-agnostic engineering skills (`SKILL.md` + conditional `references/*.md`), strict JSON Schemas, a zero-dependency static validator, a safe zero-dependency workspace installer (`antikit`), and verifiable evaluation scenarios built around Antigravity's native `.agents/skills/` 1-level discovery and `20,000`-token customization budget.
- **Is Not**: A generic multi-provider toolkit, a BasedKit copy, an unverified Markdown dump, a replacement for Antigravity Harness, a separate Agent Runtime, a single-project toolkit, or locked to one LLM vendor.

## Quick Start (Zero Runtime Dependencies, Node.js >= 22)
AntiKit ships zero runtime npm dependencies and runs locally without publishing or installing Antigravity Harness:

```bash
# 1. Inspect available V1 bundles, profiles, and all 27 skills
node bin/antikit.mjs list

# 2. Preview a standalone workspace install (zero filesystem writes)
node bin/antikit.mjs plan --target /path/to/workspace --profile standalone --bundles core,backend

# 3. Install selected bundles into <target>/.agents/skills/<skill-id>/
node bin/antikit.mjs install --target /path/to/workspace --profile standalone --bundles core,backend

# 4. Validate installed layout, SHA-256 manifest, and standalone LICENSE.txt/NOTICE.txt
node bin/antikit.mjs validate --target /path/to/workspace --strict-hashes
```

## Standalone vs. Antigravity Harness V2 Usage
| Mode | Flag | Conflict Default | Protection Boundary |
|------|------|------------------|---------------------|
| **Standalone Antigravity** | `--profile standalone` | `preserve-user-sidecar` (`.agents/.antikit-conflicts/`) | Protects `AGENTS.md`, `GEMINI.md`, `.agents/rules/**`; requires zero Harness files |
| **Antigravity Harness V2** | `--profile harness` | `preserve-user-skip` | Protects all `12` Harness paths (`AGENTS.md`, `ANTIGRAVITY.md`, `feature_list.json`, `init.sh`, `tools/**`, `.harness/**`, `evaluations/**`, `skills/harness-creator/**`) + enforces `activeReviewGuard` (blocks writes during `awaiting_review`/`under_review`/`quality_gate`/`checkpointed` or `pending-review`) |

AntiKit owns **engineering knowledge**; Antigravity Harness V2 owns **execution governance** (`docs/HARNESS_INTEGRATION.md`). AntiKit never modifies Harness Core or sets `feature_list.json` `status = "pass"`.

## V1 Catalog Overview (`27` Distinct Skills / `30` V1 Capabilities / `7` Bundles)
Full V1 footprint if all `7` bundles are installed simultaneously: `8,347` description chars (`~2,087` est. description tokens = `~10.4%` of Antigravity's `20,000`-token ceiling), `1,508` `SKILL.md` lines (`170,527` bytes; max single skill `8,565`B `<= 20,000`B), and `31` on-demand `references/*.md` files (`89,951` bytes).

| Bundle (`bundles/*.json`) | Requires | Distinct V1 Skills (Canonical Location) |
|---------------------------|----------|-----------------------------------------|
| `core` (`13` refs = `12` owned + `1` shared) | none | `architecture-decision`, `code-review`, `implementation-planning`, `project-ideation`, `refactoring`, `requirement-analysis`, `security-review` *(shared from `security`)*, `system-design`, `systematic-debugging`, `technical-documentation`, `technical-research`, `testing-strategy` *(absorbs `regression-testing` ref)*, `verification` |
| `ai-engineering` (`5`) | `core` | `context-engineering`, `llm-evaluation`, `llm-integration`, `prompt-engineering`, `structured-output` |
| `backend` (`3`) | `core` | `authentication-authorization`, `fastapi`, `rest-api-design` |
| `frontend` (`2`) | `core` | `react` *(authored from `react.dev`; Vercel hold upheld)*, `typescript` |
| `testing` (`2`) | `core` | `integration-testing`, `unit-testing` |
| `security` (`1`, canonical owner) | `core` | `security-review` *(single canonical implementation in `skills/security/security-review/`, deduplicated cleanly when installing `core,security`)* |
| `browser-extension` (`2` covering `5` caps) | `core` | `browser-extension-development` *(dedicated refs for absorbed `content-script`, `dom-observation`, `browser-messaging`, `browser-service-worker`)*, `browser-extension-security` |

Install only the bundles relevant to your project (`docs/PILOT_SCENARIOS.md` provides exact footprints for 5 project categories plus a multi-domain composition pilot).

## Verification & Evaluation Status (Honest Reporting)
- **Static & Structural Validation (`VERIFIED`)**: `npm run validate` (`27` skills, `7` bundles, `2` profiles, `28` Draft 2020-12 scenarios, `0` issues), `npm run check` (pure LF, `< 200`L hygiene), and `npm test` (validator, fixtures, integration, eval gates, installer security/rollback, pilot compositions).
- **Controlled Fresh-Context Behavioral A/B Evals (`PRELIMINARY — pro-tier model`)**: `9` distinct V1 skills evaluated across `19` fresh-context A/B runs (`6` in `evals/reports/phase-3-behavioral-pilot-2026-12-03.md` + `13` in `evals/reports/phase-7-behavioral-evaluation-2026-12-03.md`), including an authentic evaluation-driven improvement cycle on `security-review` (`v1 -> v2`); `18` remaining V1 skills have authored Draft 2020-12 scenarios in `evals/scenarios/` ready to run (`9 + 18 = 27`).
- **Remaining Verification Debt (Why Readiness Is `CONDITIONAL_READY`, Not `RELEASE_READY`)**:
  1. **Interactive Native Antigravity Desktop App Discovery (`NOT_RUN`)**: `compatibility.antigravity` remains `"DOCS_VERIFIED"` across all `27` skills until a human runs the isolated scratch check in `docs/MANUAL_NATIVE_VALIDATION.md`.
  2. **Live DeepSeek Behavioral Evaluation (`BLOCKED` / `NOT_RUN`)**: Local host had no `DEEPSEEK_API_KEY` and no DeepSeek weights; `evaluation.behavioralStatus` remains `"NOT_RUN"` across all `27` skills (never misrepresented from `pro`-tier preliminary runs).

## Documentation Map
- [Skill Authoring Guide](docs/AUTHORING_GUIDE.md) & [Skill Standard](docs/SKILL_STANDARD.md) — authoring workflow, budgets, provenance, and validation.
- [Pilot Scenarios](docs/PILOT_SCENARIOS.md) — realistic bundle compositions for 5 project categories + Zalo Smart Scheduler planning/composition pilot.
- [Troubleshooting Guide](docs/TROUBLESHOOTING.md) — resolving guard blocks, conflicts, manifest checks, and Windows LF/junction issues.
- [Manual Native Antigravity Validation](docs/MANUAL_NATIVE_VALIDATION.md) — turnkey isolated scratch verification for Antigravity Desktop App.
- [Distribution & Packaging Audit](docs/DISTRIBUTION.md) — zero runtime dependencies, `npm pack --dry-run` allowlist, and lockfile contributor notes.
- [Architecture](docs/ARCHITECTURE.md), [Bundles & Profiles](docs/BUNDLES_AND_PROFILES.md), [Harness Integration](docs/HARNESS_INTEGRATION.md), [Evaluation Methodology](docs/EVALUATION.md), and [Licensing Policy](docs/LICENSING.md).

## Licensing & Provenance
- Original AntiKit code, docs, schemas, and `15` `AUTHOR` skills are licensed under **Apache-2.0** ([LICENSE](LICENSE)).
- Upstream-adapted components (`12` `ADAPT` skills: `11` MIT + `1` dual MIT/Apache-2.0 `security-review`) retain their original licenses and copyright notices without relicensing. Every adapted skill ships standalone `LICENSE.txt` and `NOTICE.txt` inside its skill directory alongside root [NOTICE](NOTICE) and [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
- Unverified upstream repositories (including `vercel-labs/agent-skills` under Gate A Decision A2) remain `LICENSE_BLOCKED` for redistribution; `react` was authored cleanly from official `react.dev` documentation.

## Known Limitations & Roadmap
- V1 covers `27` distinct priority skills (`30` V1 capabilities); the remaining `86` catalog skills (`113` total across `12` logical bundles) are deferred to V2/V3 (`docs/IMPLEMENTATION_BACKLOG.md`).
- `package.json` keeps `"private": true` until explicit Gate C release approval (Decision B9).
- Skill Markdown instructions are **advisory behavioral guidance**, not a security boundary; hard guarantees are enforced by static validation, Harness V2 runtime gates, OS path/junction containment, and human authorization (`docs/HARNESS_INTEGRATION.md`).

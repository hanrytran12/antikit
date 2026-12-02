# Plan — phase-2b-standards-and-licensing

## Goal
Deliver AntiKit's approved Phase 2 architecture updates, foundational engineering standards, Antigravity and Harness compatibility specifications, security boundary definitions, context-efficiency framework, and Apache-2.0 legal and attribution artifacts (`LICENSE`, `NOTICE`, `THIRD_PARTY_LICENSES.md`) without implementing Phase 3 skills, installer code, or modifying Harness Core.

## Acceptance Criteria
1. Root `LICENSE` (verbatim official Apache-2.0 text, pure LF), `NOTICE` (< 200 lines, pure LF), `THIRD_PARTY_LICENSES.md` (< 200 lines, pure LF), and `package.json` (`"license": "Apache-2.0"`) establish original Apache-2.0 licensing while strictly preserving upstream component licenses, copyright notices, modification obligations, and the nuanced Gate A Decision A2 conservative hold on `vercel-labs/agent-skills`.
2. `docs/ARCHITECTURE.md`, `docs/SKILL_STANDARD.md`, `docs/REGISTRY_SPEC.md`, `docs/BUNDLES_AND_PROFILES.md`, `docs/LICENSING.md`, `docs/ANTIGRAVITY_COMPATIBILITY.md`, and `docs/HARNESS_INTEGRATION.md` exist (< 200 lines each, pure LF) and specify canonical skill ownership (incl. single canonical `security-review` referenced by `security` and `core`), 8-factor skill granularity criteria, 6-metric context efficiency, line-limit reconciliation without Harness Core modifications, 5-layer security boundaries plus future executable hardening requirements, and research-driven `AUTHOR` & permissive `REUSE` rules.
3. Zero Phase 3 representative skills, production installer code, or Harness Core modifications are introduced, and all mandatory Harness gates (`npm run check`, `npm test`, `bash init.sh`, `bash tools/audit-harness.sh .`, `bash tools/ci-verify.sh --static .`, `bash tools/ci-verify.sh --state .`, `npx harness scope-check --json`, `npx harness verify --json`) exit 0.

## Planned Files
- `plans/phase-2b-standards-and-licensing.md`
- `LICENSE*` (root LICENSE; wildcard needed for extensionless root filename parsing)
- `NOTICE*` (root NOTICE; wildcard needed for extensionless root filename parsing)
- `THIRD_PARTY_LICENSES.md`
- `package.json`
- `docs/ARCHITECTURE.md`
- `docs/SKILL_STANDARD.md`
- `docs/REGISTRY_SPEC.md`
- `docs/BUNDLES_AND_PROFILES.md`
- `docs/LICENSING.md`
- `docs/ANTIGRAVITY_COMPATIBILITY.md`
- `docs/HARNESS_INTEGRATION.md`
- `feature_list.json`

## Verification Plan
- `npm run check`
- `npm test`
- `bash init.sh`
- `bash tools/audit-harness.sh .`
- `bash tools/ci-verify.sh --static .`
- `bash tools/ci-verify.sh --state .`
- `npx harness scope-check --json`
- `npx harness verify --json`

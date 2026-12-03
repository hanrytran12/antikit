# Plan — phase-5b-backend-frontend-testing-security

## Goal
Implement 7 domain and technology V1 skills (`rest-api-design`, `authentication-authorization`, `typescript`, `react`, `unit-testing`, `integration-testing`, canonical `security-review`), add `bundles/{frontend,testing,security}.json`, complete `bundles/{backend,core}.json` (linking canonical `security-review` into `core` with zero duplicated directories), update `registry/skills.json` (`25` sorted skills), `NOTICE`, `THIRD_PARTY_LICENSES.md`, and expand `tests/domain-skills.test.mjs`.

## Acceptance Criteria
1. `skills/backend/{rest-api-design,authentication-authorization}/`, `skills/frontend/{typescript,react}/`, `skills/testing/{unit-testing,integration-testing}/`, and canonical `skills/security/security-review/` exist, satisfy `docs/SKILL_STANDARD.md` (`<=350` desc chars, `<=250`L target, `<500`L/`<=20,000`B cap, explicit negative triggers & conditional references, pure LF, zero banned patterns), and maintain crisp activation boundaries (`rest-api-design` vs `fastapi`/GraphQL/gRPC; `react` authored strictly from official `react.dev` upholding Decision A2 Vercel conservative hold; `unit-testing`/`integration-testing` vs `testing-strategy`; `security-review` vs `code-review`, single canonical directory shared by `security` and `core`).
2. `ADAPT` skills (`rest-api-design` MIT `addyosmani/agent-skills`; `security-review` `MIT / Apache-2.0` `github/awesome-copilot` + `openai/skills`) include verbatim `LICENSE.txt` and `NOTICE.txt` (including Apache-2.0 Sec 4(b) modification notice) per Decision B3; the 5 `AUTHOR` skills cite verified official docs under `Apache-2.0`; root `NOTICE` and `THIRD_PARTY_LICENSES.md` remain synchronized and `<200` lines.
3. `bundles/{backend,frontend,testing,security,core}.json` (`core` containing all 12 owned skills + shared `security-review`, `plannedSkills: []`) and `registry/skills.json` (`25` sorted skills, exact measured `contextBudget`, `STATIC_VALIDATED`/`DOCS_VERIFIED`/`NOT_RUN`) pass `npm run validate`.
4. `tests/domain-skills.test.mjs`, `npm run validate`, `npm run check`, `npm test`, and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-5b-backend-frontend-testing-security.md`
- `skills/backend/rest-api-design/SKILL.md`
- `skills/backend/rest-api-design/references/idempotency-pagination-and-errors.md`
- `skills/backend/rest-api-design/LICENSE.txt`
- `skills/backend/rest-api-design/NOTICE.txt`
- `skills/backend/authentication-authorization/SKILL.md`
- `skills/backend/authentication-authorization/references/oauth21-sessions-and-bola.md`
- `skills/frontend/typescript/SKILL.md`
- `skills/frontend/typescript/references/tsconfig-narrowing-and-esm.md`
- `skills/frontend/react/SKILL.md`
- `skills/frontend/react/references/composition.md`
- `skills/frontend/react/references/hooks-and-rendering.md`
- `skills/testing/unit-testing/SKILL.md`
- `skills/testing/unit-testing/references/fakes-boundaries-and-idioms.md`
- `skills/testing/integration-testing/SKILL.md`
- `skills/testing/integration-testing/references/isolation-and-failure-injection.md`
- `skills/security/security-review/SKILL.md`
- `skills/security/security-review/references/dataflow-and-vuln-checklist.md`
- `skills/security/security-review/LICENSE.txt`
- `skills/security/security-review/NOTICE.txt`
- `bundles/backend.json`
- `bundles/frontend.json`
- `bundles/testing.json`
- `bundles/security.json`
- `bundles/core.json`
- `registry/skills.json`
- `NOTICE*`
- `THIRD_PARTY_LICENSES.md`
- `tests/domain-skills.test.mjs`
- `feature_list.json`

## Verification Plan
- `npm run validate`
- `npm run check`
- `npm test`
- `bash init.sh`
- `bash tools/audit-harness.sh .`
- `bash tools/ci-verify.sh --static .`
- `bash tools/ci-verify.sh --state .`
- `npx harness scope-check --json`
- `npx harness verify --json`

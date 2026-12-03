# Independent Evaluation Report — phase-5b-backend-frontend-testing-security (Iteration 1)

## Verdict: FAIL

- **Feature ID**: `phase-5b-backend-frontend-testing-security`
- **Feature Name**: Phase 5B: Backend, Frontend, Testing & Security V1 Skills (7 Skills)
- **Run ID**: `run-20261203053453-ac11194d`
- **Iteration**: `1` (`phase-5b-backend-frontend-testing-security-iter-1`)
- **Evaluated At**: `2026-12-03T05:49:00.000Z`
- **Evaluated By**: Independent fresh-context Evaluator (`evaluator`)
- **Bound Snapshot Hash**: `sha256:52b0a7d1b719bb8ec1ac2c666bb71733ab092c1184a436f559c6ed861c28bd3b` (`fileCount: 161`)
- **Git Head**: `fd33b19149bddad8b4bdd7be50147feb2529d613`
- **Record Path**: `evaluations/evaluation-record-phase-5b-backend-frontend-testing-security-iter-1.json`
- **Rubric Average**: `4.44 / 5.00` (min score `3`, Evidence Quality `4` / `SPECIFIC`, `1` blocking issue, `0` automatic FAIL conditions; blocked per Pass Gate: `0` unresolved blocking issues required)

## 1. Binding, Scope & Integrity Verification

- `npx harness snapshot --json` matched the handoff binding and `.harness/runtime-state.json` / `feature_list.json` verbatim (`sha256:52b0a7d1b719bb8ec1ac2c666bb71733ab092c1184a436f559c6ed861c28bd3b`, `fileCount: 161`, `gitHead: fd33b19149bddad8b4bdd7be50147feb2529d613`).
- `git rev-parse HEAD` returned `fd33b19149bddad8b4bdd7be50147feb2529d613` (matching `Base Commit: fd33b19` in `evaluation-request.md`).
- `npx harness verify --json` returned `valid: true`, `issues: []`, `activeFeatureId: "phase-5b-backend-frontend-testing-security"`, `activePhase: "awaiting_review"`.
- `npx harness scope-check --json` returned `inScope: true`, `violations: []` across all `34` checked files.
- Historical `evaluations/*` files are untouched (`git status --short evaluations/` empty); zero edits to Harness Core, `src/`, `scripts/`, `tools/`, `init.sh`, `docs/`, `schemas/`, `research/`, or `package.json`; zero V2/V3 backlog skills registered (`25` implemented out of `27` distinct V1 skills, leaving only Phase 5C `browser-extension-development` and `browser-extension-security`).

## 2. Independent Verification Commands

| Command | Exit | Result Summary |
|---------|------|----------------|
| `npx harness snapshot --json` | `0` | Exact match: `sha256:52b0a7d1b719bb8ec1ac2c666bb71733ab092c1184a436f559c6ed861c28bd3b`, `fileCount: 161`, `gitHead: fd33b19149bddad8b4bdd7be50147feb2529d613` |
| `npx harness verify --json` | `0` | `valid: true`, `issues: []`, `activeFeatureId: phase-5b-backend-frontend-testing-security`, `activePhase: awaiting_review` |
| `npx harness scope-check --json` | `0` | `inScope: true`, `violations: []` across `34` checked files |
| `npm run validate` | `0` | `[OK] AntiKit validation passed (25 skills, 6 bundles, 2 profiles, 3 scenarios, 0 issues).` |
| `npm run check` | `0` | `[OK] Repository static check passed (193 files inspected, 0 issues).` (+1 vs Maker pre-submit `192` due to `evaluation-request.md`) |
| `npm test` | `0` | `28/28 pass`, `0 fail`, `0 skipped` (`1730.58ms` across all 8 test files including `tests/domain-skills.test.mjs`) |
| `bash init.sh` | `0` | `Passed: 27 \| Failed: 0 \| Skipped: 1 \| N/A: 0` (optional `lint` script skipped) |
| `bash tools/audit-harness.sh .` | `0` | `Passed: 35 \| Failed: 0` (`Audit Result: PASSED`, all 6 subsystems verified) |
| `bash tools/ci-verify.sh --static .` | `0` | `Passed: 12 \| Failed: 0` |
| `bash tools/ci-verify.sh --state .` | `0` | `Passed: 2 \| Failed: 0` |

## 3. Acceptance Criteria & Code Inspection

1. **Seven Phase 5B V1 Skills (`docs/SKILL_STANDARD.md`, Decision A2, Canonical `security-review`)** — **FAILED ON ONE BLOCKING URL DEFECT (6/7 skills fully verified; `unit-testing` cites a 404 URL)**:
   - `skills/backend/rest-api-design/` (`KNOWLEDGE`, `L2_DOMAIN`, `ADAPT`, `MIT`): `44`L / `6,141`B, desc `348` chars, `references/idempotency-pagination-and-errors.md` (`39`L / `2,698`B). Clean HTTP/REST & OpenAPI 3.1 boundaries, Hyrum's Law, One-Version Rule, RFC 9457, atomic `Idempotency-Key` protocol; all 3 cited standard URLs (`rfc9110.html`, `rfc9457.html`, `spec.openapis.org/oas/latest.html`) verified HTTP `200`.
   - `skills/backend/authentication-authorization/` (`KNOWLEDGE`, `L2_DOMAIN`, `AUTHOR`, `Apache-2.0`): `45`L / `6,224`B, desc `309` chars, `references/oauth21-sessions-and-bola.md` (`28`L / `2,719`B). Covers OAuth 2.1 + PKCE (`S256`), `HttpOnly` sessions vs. JWTs, Argon2id, BOLA/BFLA, 5-actor test matrix; all 3 cited official URLs (`cheatsheetseries.owasp.org`, `owasp.org/API-Security/`, `rfc9700.html`) verified HTTP `200`.
   - `skills/frontend/typescript/` (`KNOWLEDGE`, `L3_TECHNOLOGY`, `AUTHOR`, `Apache-2.0`): `43`L / `5,747`B, desc `349` chars, `references/tsconfig-narrowing-and-esm.md` (`41`L / `2,084`B). Covers `strict` + `noUncheckedIndexedAccess` + `verbatimModuleSyntax`, `unknown` boundary narrowing, discriminated unions + `assertNever`, branded IDs, `NodeNext` vs. `Bundler`; all 4 official `typescriptlang.org` URLs verified HTTP `200`.
   - `skills/frontend/react/` (`KNOWLEDGE`, `L3_TECHNOLOGY`, `AUTHOR`, `Apache-2.0`): `49`L / `6,267`B, desc `335` chars, `references/composition.md` (`22`L) + `references/hooks-and-rendering.md` (`38`L), `4,743`B total refs. Cleanly authored from official `react.dev` docs (`react.dev/`, `/learn`, `/learn/you-might-not-need-an-effect`, `/reference/rules`, `/blog/2024/12/05/react-19` — all HTTP `200`), upholding Decision A2 Vercel conservative hold with `0` `vercel` tokens or copied structure.
   - `skills/testing/unit-testing/` (`KNOWLEDGE`, `L2_DOMAIN`, `AUTHOR`, `Apache-2.0`): `46`L / `5,221`B, desc `340` chars, `references/fakes-boundaries-and-idioms.md` (`25`L / `2,523`B). Strong behavior-over-internals guidance, AAA, boundary matrices, fakes-vs-mocks; **HOWEVER**, `SKILL.md` line 9 (`Grounded Standards (2026-12-03)`) and `registry/skills.json` line 1416 (`origin.repositories`) cite `https://testing.googleblog.com/2013/08/testing-on-toilet-testing-behavior-vs.html`, which returned **HTTP 404** when probed live. The actual Google Testing Blog post *"Testing on the Toilet: Test Behavior, Not Implementation"* lives at `https://testing.googleblog.com/2013/08/testing-on-toilet-test-behavior-not.html` (verified HTTP `200`). This violates `docs/SKILL_STANDARD.md` §5.1 (*"Verified official technical documentation URLs"*) and Acceptance Criterion 1 (*"verified official doc grounding"*).
   - `skills/testing/integration-testing/` (`KNOWLEDGE`, `L2_DOMAIN`, `AUTHOR`, `Apache-2.0`): `48`L / `5,701`B, desc `343` chars, `references/isolation-and-failure-injection.md` (`23`L / `2,538`B). Real-boundary isolation (`mkdtempSync`, `ASGITransport`, `127.0.0.1:0` loopback stubs, rollback injection, Windows junctions/file-lock cleanup); all cited URLs + exact `#fsmkdtempsyncprefix-options` anchor verified HTTP `200`.
   - Canonical `skills/security/security-review/` (`EVALUATION`, `L2_DOMAIN`, `ADAPT`, `MIT / Apache-2.0`): `56`L / `6,315`B, desc `331` chars, `references/dataflow-and-vuln-checklist.md` (`33`L / `2,862`B). Exists **only** at `skills/security/security-review/` (`skills/core/security-review/` absent) while shared in both `bundles/security.json` (`skills: ["security-review"]`) and `bundles/core.json` (`13` skills, `plannedSkills: []`). Covers 6-step data-flow audit, false-positive verification (including local-TLS/Secure-cookie context), severity rubric, read-only patch proposals, and Harness non-bypass rules.
   - All `15` skill/reference files and supporting manifests/docs/tests use pure LF (`0` CR) with trailing LF, `<= 350` desc chars, `<= 250`L, `<= 20KB`, 1-level conditional references, zero banned patterns, and zero hardcoded vendor model tokens (`0` unexpected matches across all `15` files).
2. **Decision B3 Legal & Attribution Verification** — **PASS**:
   - `skills/backend/rest-api-design/LICENSE.txt` (`21`L, LF) matches upstream `addyosmani/agent-skills@e997ac5b9a74eab332d5e9793bb38a38c8cfdd74/LICENSE` byte-for-byte (`HTTP 200`); `NOTICE.txt` (`23`L, LF) documents copyright, pinned SHA, non-relicensing, and modifications.
   - `skills/security/security-review/LICENSE.txt` (`231`L, LF) preserves both verbatim `github/awesome-copilot@248b8a4c2574212218cf6b219c9d8c6eca1eefca/LICENSE` (MIT, `Copyright GitHub, Inc.`, `HTTP 200`) and verbatim Apache-2.0 (`openai/skills@49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-best-practices/LICENSE.txt`, `HTTP 200`); `NOTICE.txt` (`33`L, LF) cites both pinned 40-char SHAs, both attributions, and an explicit Apache-2.0 Section 4(b) prominent modification notice.
   - Root `NOTICE` (`93`L, LF) and `THIRD_PARTY_LICENSES.md` (`50`L, LF) stay `< 200` lines and synchronize all `12` `ADAPT` and `13` `AUTHOR` skills.
3. **Bundles, Registry & Tests** — **PASS (except `registry/skills.json` L1416 URL above)**:
   - `bundles/{backend,frontend,testing,security,core}.json` pass strict Draft 2020-12 `schemas/bundle.schema.json` checks, match Gate A ownership, and leave `plannedSkills: []`.
   - `registry/skills.json` contains `25` deterministically sorted skills conforming to Draft 2020-12 `schemas/skill-registry.schema.json`, matches `research/skill-inventory.json` `7/7` on Phase 5B attributes, records exact measured `contextBudget`, and keeps all `25` skills honestly at `STATIC_VALIDATED` / `DOCS_VERIFIED` / `NOT_RUN`.
   - `tests/domain-skills.test.mjs` (`132`L, LF) adds `assertStandardSkill` and verifies all `7` Phase 5B skills, bundle memberships, canonical `security-review` deduplication, Decision A2, and Decision B3 notices.

## 4. Independent Adversarial Probes (Isolated `os.tmpdir()`)

1. **All-25 Flattened `.agents/skills/` Probe (PASS)**: Installed `core + backend + frontend + testing + ai-engineering + security` into `<tmp>/standalone/.agents/skills/<id>/` — confirmed `25` unique skill folders, automatic deduplication of shared `security-review` (`core` + `security`), `7,740` total description chars (`~1,935` tokens vs `20,000`-token customization cap), `8,565`B max `SKILL.md` (`<= 20,000`B `< 24,000`B preload cap), and preserved `LICENSE.txt`/`NOTICE.txt` across all `12` `ADAPT` skills.
2. **Fail-Closed Mutation Probes (`7/7` rejected)**: On isolated temp copies of the live repo, `validateToolkit` rejected: (1) duplicate `skills/core/security-review/SKILL.md`, (2) deleting `security-review/NOTICE.txt`, (3) dropping `security-review` from `bundles/core.json`, (4) `+1` drift on `react.contextBudget.descriptionChars`, (5) CRLF in `rest-api-design/NOTICE.txt`, (6) `WebFetch` in `authentication-authorization/references/oauth21-sessions-and-bola.md`, and (7) premature `EVALUATED` status on `typescript`.
3. **Live URL & Upstream License Probes**: Probed all `22` unique cited official/upstream URLs across all `7` skills (`21` HTTP `200`, **`1` HTTP `404`**: `unit-testing` Google Testing Blog URL `.../testing-behavior-vs.html`).

## 5. Rubric Scores

| Criterion | Score | Notes |
|-----------|-------|-------|
| 1. Build & Compile | 5 | `validate`, `check`, `test` (`28/28`) exit `0`; pure ESM/LF, `< 200`L hygiene |
| 2. Harness Completeness | 5 | All 6 subsystems intact (`27/0` init, `35/0` audit, `12/0` & `2/0` CI, `harness verify` valid); zero Core edits |
| 3. Documentation Quality | 3 | Crisp `43–56`L skills, strong `react` & `security-review`, `< 200`L legal docs, **but** `unit-testing/SKILL.md` L9 cites an unverified 404 URL |
| 4. State Management | 4 | Valid Harness state, Draft 2020-12 clean, `25` sorted skills, exact budgets; `registry/skills.json` L1416 carries the 404 URL |
| 5. Verification Mechanisms | 4 | All mandatory commands + `7/7` isolated probes pass; minor test coverage notes below |
| 6. Scope Control | 5 | `scope-check` `inScope: true` (`34` files, `0` violations), `0` V2/V3 skills, `0` Core edits |
| 7. Session Lifecycle | 5 | Clean transitions, invariant bound `snapshotHash`, zero temp artifacts |
| 8. Maker-Checker Loop | 5 | Fresh-context isolation, unbiased handoff packet, strict `harness gate` enforcement |
| 9. Evidence Quality | 4 | Specific paths, metrics, hashes (`feature_list.json`), reproducible outputs (`SPECIFIC`); minor omissions in `evaluation-request.md` |
| **Average** | **4.44** | **FAIL** — blocked by `1` unresolved blocking issue (`0` unresolved blocking issues required) |

## 6. Issues

### Blocking Issues
1. `skills/testing/unit-testing/SKILL.md` (line 9) and `registry/skills.json` (line 1416): Both cite `https://testing.googleblog.com/2013/08/testing-on-toilet-testing-behavior-vs.html` under `Grounded Standards (2026-12-03)` / `origin.repositories[]`, which returns **HTTP 404**. This violates `docs/SKILL_STANDARD.md` Section 5.1 (*"Verified official technical documentation URLs"*) and Acceptance Criterion 1 (*"verified official doc grounding"*). Replace both occurrences with the verified live Google Testing Blog URL `https://testing.googleblog.com/2013/08/testing-on-toilet-test-behavior-not.html` (verified HTTP `200`).

### Non-Blocking Notes
1. `tests/domain-skills.test.mjs`: Expand vendor/model-lock-in regex checking to `references/*.md` (carryover from Phase 5A), add explicit `LICENSE.txt`/`NOTICE.txt` assertions for `rest-api-design`, and assert deferred V2/V3 skills remain absent from `backend`, `frontend`, `testing`, `security`, and `registry/skills.json`.
2. `src/validator/`: Carryover Phase 4B/5A reminder — validate `absorbedCapabilities[]` `referencePath` existence on disk before Phase 5C implements `browser-extension-development`.
3. `evaluation-request.md`: Include bound `snapshotHash`, `fileCount`, full 40-char `gitHead`, and verbatim passing test names inline in submission headers.

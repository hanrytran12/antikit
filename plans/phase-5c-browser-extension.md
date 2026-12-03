# Plan — phase-5c-browser-extension

## Goal
Implement the 2 Browser Extension MV3 V1 skills (`browser-extension-development` with explicit-trigger references covering consolidated `content-script`, `dom-observation`, `browser-messaging`, and `browser-service-worker`; and `browser-extension-security`) plus `bundles/browser-extension.json`, add `absorbedCapabilities[]` validation to `src/validator/`, update `registry/skills.json` (completing all `27` distinct V1 skills covering `30` V1 capabilities across `7` V1 bundles) and `THIRD_PARTY_LICENSES.md`, and expand validator/domain skill tests.

## Acceptance Criteria
1. `skills/browser-extension/{browser-extension-development,browser-extension-security}/` exist, satisfy `docs/SKILL_STANDARD.md` (`<=350` desc chars, `<=250`L target, `<500`L/`<=20,000`B cap, explicit negative triggers & conditional references, verified live HTTP 200 official Chrome MV3/MDN URLs, pure LF, zero banned patterns), and cover MV3 architecture, content scripts, MutationObserver/DOM lifecycle, message passing, service workers, permissions, storage, privacy, CSP, untrusted page content, error handling, and testing with **zero Zalo-specific assumptions**.
2. `browser-extension-development` records `absorbedCapabilities[]` in `registry/skills.json` with dedicated on-demand references (`references/content-scripts-and-dom.md`, `references/messaging-and-storage.md`, `references/service-worker-lifecycle.md`), and `src/validator/{schema-rules,frontmatter}.mjs` validate `absorbedCapabilities[]` structure and on-disk `referencePath` existence.
3. `bundles/browser-extension.json` and `registry/skills.json` contain **exactly `27` distinct V1 skills covering `30` V1 capabilities across `7` V1 bundles** with zero V2/V3 skills, zero placeholders, exact measured `contextBudget`, and honest `STATIC_VALIDATED`/`DOCS_VERIFIED`/`NOT_RUN`.
4. `tests/validator.test.mjs`, `tests/domain-skills.test.mjs`, `npm run validate`, `npm run check`, `npm test`, and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-5c-browser-extension.md`
- `src/validator/schema-rules.mjs`
- `src/validator/frontmatter.mjs`
- `skills/browser-extension/browser-extension-development/SKILL.md`
- `skills/browser-extension/browser-extension-development/references/content-scripts-and-dom.md`
- `skills/browser-extension/browser-extension-development/references/messaging-and-storage.md`
- `skills/browser-extension/browser-extension-development/references/service-worker-lifecycle.md`
- `skills/browser-extension/browser-extension-security/SKILL.md`
- `skills/browser-extension/browser-extension-security/references/mv3-security-audit-checklist.md`
- `bundles/browser-extension.json`
- `registry/skills.json`
- `THIRD_PARTY_LICENSES.md`
- `tests/validator.test.mjs`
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

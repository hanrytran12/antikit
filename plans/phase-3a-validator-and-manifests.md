# Plan — phase-3a-validator-and-manifests

## Goal
Implement AntiKit's minimal production static validator (`src/validator/`) and foundational production manifests (`registry/skills.json`, `bundles/core.json`, `bundles/backend.json`, `profiles/standalone.json`, `profiles/harness.json`) without creating unimplemented skill placeholders or installer code, while applying Decision B3 (separate `LICENSE.txt` / `NOTICE.txt`), the revised 3-gate approval structure (Gate A/B/C), and all Phase 2 non-blocking validator findings.

## Acceptance Criteria
1. `schemas/skill-registry.schema.json`, `schemas/bundle.schema.json`, and `docs/{PRODUCT,ARCHITECTURE,SKILL_STANDARD,REGISTRY_SPEC,BUNDLES_AND_PROFILES,LICENSING,RUNTIME_VALIDATION_PLAN,IMPLEMENTATION_BACKLOG}.md` reflect Decision B3 (`licenseFilePath` + `noticeFilePath` separated), the revised 3-gate structure (Gate A/B/C), and Phase 2C non-blocking polish (`<workspace-root>`, explicit doc section references, `plannedSkills` separation).
2. `src/validator/` (`path-safety.mjs`, `frontmatter.mjs`, `schema-rules.mjs`, `manifest-rules.mjs`, `index.mjs`; each < 200 lines, pure ESM, named exports, pure LF, zero dependencies) validates required metadata, canonical IDs & ownership, bundles, profiles, frontmatter, registry consistency, separate `LICENSE.txt`/`NOTICE.txt` files, DAG acyclicity on `requiredSkills`/`requiredBundles`, broken 1-level relative refs, context limits, lifecycle statuses, cross-field `originType`/`strategy`/`priority`/integer/`conflictPolicy` checks, path containment, and symlink/junction safety — explicitly scoped to the AntiKit schema subset.
3. Minimal `registry/skills.json` (`skills: []`), `bundles/core.json` and `bundles/backend.json` (`skills: []`, `plannedSkills` explicitly separated), `profiles/standalone.json`, `profiles/harness.json`, and `package.json` (`"validate": "node src/validator/index.mjs"`) pass `npm run validate` with zero unimplemented placeholders and zero installer code.
4. `tests/validator.test.mjs` and updated `tests/phase-2-schemas.test.mjs` pass comprehensive positive, negative, and adversarial tests (path traversal, symlink escape, dependency cycles, non-allowlisted SPDX, missing `LICENSE.txt`/`NOTICE.txt`, broken refs, context overflow, lifecycle bypass, `PLANNED` skill in `bundles[].skills`), and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-3a-validator-and-manifests.md`
- `package.json`
- `schemas/skill-registry.schema.json`
- `schemas/bundle.schema.json`
- `docs/PRODUCT.md`
- `docs/ARCHITECTURE.md`
- `docs/SKILL_STANDARD.md`
- `docs/REGISTRY_SPEC.md`
- `docs/BUNDLES_AND_PROFILES.md`
- `docs/LICENSING.md`
- `docs/HARNESS_INTEGRATION.md`
- `docs/RUNTIME_VALIDATION_PLAN.md`
- `docs/IMPLEMENTATION_BACKLOG.md`
- `src/validator/path-safety.mjs`
- `src/validator/frontmatter.mjs`
- `src/validator/schema-rules.mjs`
- `src/validator/manifest-rules.mjs`
- `src/validator/index.mjs`
- `registry/skills.json`
- `bundles/core.json`
- `bundles/backend.json`
- `profiles/standalone.json`
- `profiles/harness.json`
- `tests/phase-2-schemas.test.mjs`
- `tests/validator.test.mjs`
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

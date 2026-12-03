# AntiKit Distribution Independence and Packaging Audit

> Status: `VERIFIED` locally (Phase 8); public publishing and remote Git operations remain blocked pending Gate C approval (Decision B9).

## 1. Runtime vs. Development Dependency Separation (`VERIFIED`)
- **Zero Runtime Dependencies**: `package.json` declares no `dependencies` block; `bin/antikit.mjs`, `src/installer/*.mjs`, and `src/validator/*.mjs` import only Node.js `>= 22.0.0` built-in modules (`node:crypto`, `node:fs`, `node:path`, `node:url`).
- **Consumer Independence**: Installing or invoking AntiKit in a consumer Antigravity workspace requires neither `antigravity-harness` nor any Harness files (`AGENTS.md`, `.harness/`, `feature_list.json`).
- **Development-Only Governance Dependency**: `devDependencies["antigravity-harness"]` (`github:hanrytran12/antigravity-harness#feat/cli-scaffold-packaging`) governs AntiKit's own repository workflow and is never imported by `src/` or `bin/`, never bundled, and never redistributed.

## 2. Package Allowlist and Tarball Audit (`VERIFIED`)
`package.json` configures `"bin": { "antikit": "./bin/antikit.mjs" }`, `"private": true` (publishing guardrail per Decision B9), and an explicit `"files"` allowlist excluding Harness scaffolding (`!skills/harness-creator/**`):

- **Verified via `npm pack --dry-run --json`** (zero network, zero publishing):
  - Includes `bin/antikit.mjs`, `src/{installer,validator}/*.mjs`, `registry/skills.json`, all `7` `bundles/*.json`, both `profiles/*.json`, all `4` `schemas/*.json`, all `27` V1 `skills/<bundle>/<skill>/` directories (including all `12` `LICENSE.txt` and `12` `NOTICE.txt` files), `LICENSE`, `NOTICE`, `THIRD_PARTY_LICENSES.md`, and `package.json` (`113` total entries before Phase 9 root `README.md`, which npm includes automatically once present).
  - Excludes `skills/harness-creator/**`, `.harness/**`, `evaluations/**`, `tests/**`, `research/**`, `plans/**`, and `node_modules/**`.
  - Contains `0` bundled dependencies (`bundled: []`).

## 3. Lockfile and Fresh-Checkout Risk Audit (`VERIFIED`)
Inspecting `package-lock.json` reveals two contributor-only risks (zero impact on standalone consumer installs):

1. **Git SSH Lockfile Resolution**: `package-lock.json` L13 resolves `node_modules/antigravity-harness` via `git+ssh://git@github.com/hanrytran12/antigravity-harness.git#77224287513dc7fc668460f0ef2810a2e34c1f9d` (`dev: true`). Contributors cloning on machines without GitHub SSH keys may see `npm ci` fail unless Git rewrites `ssh://` to `https://` or they run `npm ci --omit=dev` (which skips `antigravity-harness` entirely while keeping `npm run check`, `npm run validate`, `npm test`, and `node bin/antikit.mjs` fully operational).
2. **Mutable Upstream Branch Specifier & Missing Upstream License**: `package.json` L17 tracks `#feat/cli-scaffold-packaging`, and upstream `hanrytran12/antigravity-harness` currently lacks an explicit root `LICENSE` file (recorded in `research/LICENSE_AUDIT.md`). AntiKit therefore never vendors, patches, or redistributes `antigravity-harness`.

## 4. Recommended Local Consumer Invocation (Pre-Gate C)
Consumers evaluate or install skills locally without publishing or external network execution:
```bash
node bin/antikit.mjs list
node bin/antikit.mjs plan --target /path/to/workspace --profile standalone --bundles core,backend
node bin/antikit.mjs install --target /path/to/workspace --profile standalone --bundles core,backend
node bin/antikit.mjs validate --target /path/to/workspace
```
For Antigravity Harness V2 repositories, pass `--profile harness` to enforce all `12` protected Harness paths and `activeReviewGuard` snapshot protection.

## 5. Pre-Release Checklist (Blocked Until Gate C Approval)
- Keep `"private": true` and perform zero `git push`, Git tag releases, or `npm publish` operations until explicit human Gate C release approval.
- Before any future public npm release, confirm whether `devDependencies["antigravity-harness"]` should pin an immutable commit SHA over HTTPS or a published npm version, and confirm final `npm pack --dry-run` contents include Phase 9 `README.md`.

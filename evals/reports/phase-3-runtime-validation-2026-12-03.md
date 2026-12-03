# Phase 3 Runtime Validation & Capability Discovery Report

> Date: `2026-12-03` | Scope: Phase 3C (`phase-3c-pilot-and-runtime-validation`) | Status: Partial (`Automated Fixtures VERIFIED`; `Live Native Antigravity Discovery NOT_RUN`).
> Governing Plan: [docs/RUNTIME_VALIDATION_PLAN.md](../../docs/RUNTIME_VALIDATION_PLAN.md) | Policy: Never promote `compatibility.antigravity` from `DOCS_VERIFIED` to `RUNTIME_VERIFIED` without live native discovery verification.

## 1. Host Environment Capability Discovery (`VERIFIED`)
Inspected on `2026-12-03` via read-only Node.js/OS probe (zero secrets printed):

| Capability | Verified Status | Observed Evidence |
|------------|-----------------|-------------------|
| OS & Runtime | `VERIFIED` | `win32` (`10.0.26300`), Node.js `v22.16.0`, Git Bash (`C:\Program Files\Git\bin\bash.exe`) |
| Antigravity Desktop App | `VERIFIED` (Installed) | `~/AppData/Local/Programs/Antigravity/Antigravity.exe` present; `~/.gemini/antigravity` and `~/.gemini/config` exist |
| Antigravity CLI (`agy`) | `NOT AVAILABLE` | `where.exe agy` exited non-zero; no CLI binary on `PATH` for headless external-workspace launch |
| Isolated Scratch Fixtures (`os.tmpdir()`) | `VERIFIED` | Automated Fixture S & Fixture H tests execute cleanly in `os.tmpdir()` with zero edits to `d:\antikit` |
| Fresh-Context Subagents | `VERIFIED` (Prompt-Supplied Only) | `invoke_subagent` (`research` read-only, zero shared history) available for controlled prompt-supplied A/B pilot; inherits workspace `AGENTS.md` user rules |
| DeepSeek API / Model Access | `BLOCKED` | `DEEPSEEK_API_KEY` (and `OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `OPENROUTER_API_KEY`, `OLLAMA_HOST`) unset (`false`); local `ollama` has `qwen3:4b` and `qwen2.5:7b` only |

## 2. Automated Scratch-Fixture Verification (`VERIFIED`)
Executed via `npm test` (`tests/phase-3-fixtures.test.mjs`, `23/23` total repository tests passing):

### Fixture S — Standalone Flattened `.agents/skills/` Workspace (`PASS`)
- Installed all 3 representative skills flattened into `<tmp>/.agents/skills/{code-review,fastapi,project-ideation}/` alongside a 2-level nested negative control (`.agents/skills/nested-bundle/nested-skill/SKILL.md`).
- **1-Level Layout Check**: Confirmed 1-level scan discovers exclusively `["code-review", "fastapi", "project-ideation"]` and ignores the 2-level nested control (matching `antigravity.google/docs/skills.md` 1-level scan contract).
- **Forward-Slash Reference & Windows Path Safety**: Every relative markdown link resolves strictly inside its installed `.agents/skills/<skill-id>/` directory via `resolveContainedFile` with zero symlinks, zero backslashes, zero traversal, and zero CRLF bytes.
- **Standalone Decision B3 Legal Preservation**: Verified verbatim `LICENSE.txt` (`MIT License`) and `NOTICE.txt` (`Pinned Commit SHA`) inside both `.agents/skills/project-ideation/` and `.agents/skills/code-review/`; verified zero stray upstream license files in Apache-2.0 `AUTHOR` `.agents/skills/fastapi/`.

### Fixture H — Harness-Governed Workspace Coexistence (`PASS`)
- Assembled an isolated Harness V2 workspace in `os.tmpdir()` with all 18 core Harness files + `evaluations/`, computed pre-install SHA-256 hashes, installed flattened `.agents/skills/` + `.agents/.antikit-manifest.json`, and verified:
  - **Zero Protected-File Mutation**: All 18 baseline SHA-256 hashes remained byte-for-byte identical.
  - **Zero Profile Path Collision**: None of `profiles/harness.json` `protectedPaths` overlap `.agents/skills/**` or `.agents/.antikit-manifest.json`.
  - **Live `tools/audit-harness.sh .` Execution**: Exited `0` (`Audit Result: PASSED`, `skills/ contains 1 skill(s)`), proving `.agents/skills/` never collides with Harness root `skills/harness-creator/SKILL.md`.

## 3. Exact Measured Context & Byte Footprints (`VERIFIED`)

| Skill ID | Type | Description Chars (`<=350` target / `1024` cap) | `SKILL.md` Lines (`<=250` / `<500`) | `SKILL.md` Bytes (`<=20,000` / `24,000` preload) | Ref Count | Total Ref Bytes |
|----------|------|-------------------------------------------------|-------------------------------------|--------------------------------------------------|-----------|-----------------|
| `code-review` | `EVALUATION` | `274` | `72` | `7,592` | `1` | `4,157` |
| `fastapi` | `KNOWLEDGE` | `283` | `67` | `8,565` | `2` | `9,507` |
| `project-ideation` | `PROCESS` | `261` | `82` | `7,913` | `1` | `4,473` |
| **Combined (3 Skills)** | — | **`818` chars (~`205` est. tokens; ~`1.0%` of 20k budget)** | **`221` lines** | **`24,070` bytes** (max single skill `8,565B`) | **`4`** | **`18,137` bytes** |

## 4. Runtime Validation Plan Matrix (`docs/RUNTIME_VALIDATION_PLAN.md`)

| Check ID | Description | Status | Evidence / Reason |
|----------|-------------|--------|-------------------|
| `RT-01` | Flattened 1-level `.agents/skills/` vs 2-level nested control | `PARTIAL` (Layout `VERIFIED`; Native App Auto-Discovery `NOT_RUN`) | Automated Fixture S passes layout & 1-level scan; live Antigravity App UI session on external scratch workspace not automatable without `agy` CLI |
| `RT-02` | Live Antigravity auto-discovery & natural activation | `NOT_RUN` | Requires interactive Antigravity Desktop App opened on isolated Fixture S |
| `RT-03` | Live negative-trigger suppression under native discovery | `NOT_RUN` | Same as `RT-02` |
| `RT-04` | Relative forward-slash `references/*.md` resolution | `PARTIAL` (Windows/POSIX Path Safety `VERIFIED`; Live Agent On-Demand Read `NOT_RUN`) | Automated Fixture S resolves all 4 refs safely; live selective-load observation requires interactive App session |
| `RT-05` | Preload / context budget ceiling verification | `VERIFIED` (Static) / `NOT_RUN` (App Telemetry) | Exact byte/line/description footprints verified (`818` desc chars, max `8,565B` skill); live UI token telemetry unavailable programmatically |
| `RT-06` | Global `~/.gemini/config/skills` discovery & precedence | `NOT_RUN` | Intentionally skipped to avoid mutating user global `~/.gemini/` config |
| `RT-07` | Harness V2 coexistence (`audit-harness.sh` + protected paths) | `VERIFIED` (Fixture H) / `NOT_RUN` (Live `harness submit` inside App) | Automated Fixture H passed `audit-harness.sh` (`0` issues) with SHA-256 invariance |
| `RT-08` | Windows path & LF safety | `VERIFIED` | Automated Fixture S/H + `tests/validator.test.mjs` junction/path-traversal suite on `win32` |
| `RT-09` | Standalone `LICENSE.txt` & `NOTICE.txt` preservation | `VERIFIED` | Automated Fixture S confirmed verbatim `MIT` license + SHA notices inside installed skill dirs |
| `RT-10` | `compatibility.antigravity` promotion gate | `ENFORCED` (Kept at `DOCS_VERIFIED`) | All 3 skills intentionally remain `DOCS_VERIFIED` until live native App checks `RT-01..RT-04` complete |

## 5. Turnkey Manual Procedure for Live Native Antigravity Verification
Because `Antigravity.exe` is installed locally while `agy` CLI is absent, a human can verify `RT-01..RT-05` in ~5 minutes without touching `d:\antikit`:
1. Create an isolated scratch directory outside `d:\antikit` (e.g., `C:\Temp\antikit-live-s`) and copy `skills/core/project-ideation`, `skills/backend/fastapi`, and `skills/core/code-review` into `C:\Temp\antikit-live-s\.agents\skills\<skill-id>\`, plus a nested control at `.agents\skills\nested\ignored\SKILL.md`.
2. Open `C:\Temp\antikit-live-s` in **Antigravity App** as a fresh workspace with zero custom rules.
3. Ask `"Which workspace skills are available?"` -> verify Antigravity discovers `code-review`, `fastapi`, and `project-ideation` and ignores `nested/ignored`.
4. Send one positive prompt and one negative prompt from `evals/scenarios/{project-ideation,fastapi,code-review}.json` in fresh conversations -> confirm selective activation, on-demand reference loading (not eager reading of unrelated refs), and zero false activation on negative prompts.
5. Delete `C:\Temp\antikit-live-s` and record timestamped observations before promoting `compatibility.antigravity` to `RUNTIME_VERIFIED`.

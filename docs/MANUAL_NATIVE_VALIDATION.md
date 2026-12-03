# Manual Native Antigravity Validation Guide

> Status: `READY_FOR_HUMAN_EXECUTION` (Decision B7 — Turnkey reproducible guide for interactive Antigravity Desktop App verification without modifying unrelated user workspaces or `~/.gemini/` global config).

## 1. Why Manual Verification Is Needed
Automated CI tests (`tests/phase-6-integration.test.mjs`) verify flattened `.agents/skills/` layouts, 1-level vs. 2-level controls, Windows path safety, Decision B3 legal preservation, and Harness V2 `init.sh` / `audit-harness.sh` coexistence inside `os.tmpdir()`. However, because the headless `agy` CLI is not installed on `PATH`, **native Antigravity Desktop App UI discovery, autonomous natural-language activation, and live UI progressive-disclosure telemetry** require a short (~10-minute) human check in an isolated scratch workspace before promoting `compatibility.antigravity` from `"DOCS_VERIFIED"` to `"RUNTIME_VERIFIED"`.

## 2. Step 1 — Create an Isolated Scratch Workspace (PowerShell)
Run these commands from `d:\antikit` to stage a clean scratch workspace outside any user project (zero changes to `d:\antikit` or `~/.gemini/`):

```powershell
$Scratch = "C:\Temp\antikit-native-check"
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $Scratch
New-Item -ItemType Directory -Force "$Scratch\.agents\skills" | Out-Null

# Stage a representative cross-bundle slice (6 skills across 5 bundles + 1 nested negative control)
$Sample = @(
  "skills\core\project-ideation",
  "skills\core\code-review",
  "skills\backend\fastapi",
  "skills\ai-engineering\structured-output",
  "skills\security\security-review",
  "skills\browser-extension\browser-extension-development"
)
foreach ($src in $Sample) {
  $id = Split-Path $src -Leaf
  Copy-Item -Recurse -Force "d:\antikit\$src" "$Scratch\.agents\skills\$id"
}

# Negative control: 2-level nested skill that Antigravity MUST ignore (UTF-8 no-BOM, pure LF)
New-Item -ItemType Directory -Force "$Scratch\.agents\skills\nested-bundle\ignored-skill" | Out-Null
$NestedPath = Join-Path $Scratch ".agents\skills\nested-bundle\ignored-skill\SKILL.md"
$NestedContent = "---`nname: ignored-skill`ndescription: `"Nested 2-level control. Don't use.`"`n---`n# Nested`n"
[System.IO.File]::WriteAllText($NestedPath, $NestedContent, [System.Text.UTF8Encoding]::new($false))
```

*(Optional Full-27 Test: Copy all 27 `skills/<bundle>/<id>` directories into `$Scratch\.agents\skills\<id>` to test the full V1 footprint of `8,347` description chars / `~2,087` est. tokens.)*

## 3. Step 2 — Run Checks 1–6 in Antigravity Desktop App
Open `C:\Temp\antikit-native-check` in **Antigravity Desktop App** as a fresh workspace with zero custom rules:

| Check | Exact Action in Antigravity App | Expected Result (`PASS` Criteria) |
|-------|---------------------------------|-----------------------------------|
| **Check 1 (Discovery)** | Open **Customizations > Installed** (or ask `"Which workspace skills are available?"`) | Lists exactly the 6 staged flattened skills (`browser-extension-development`, `code-review`, `fastapi`, `project-ideation`, `security-review`, `structured-output`) |
| **Check 2 (1-Level Cap)** | Inspect the same list for `ignored-skill` | `ignored-skill` is **NOT** discovered (confirms 1-level `.agents/skills/` scan) |
| **Check 3 (Positive Activation)** | Start a fresh chat and prompt: `"Help me scope a new invoicing app MVP — explore trade-offs and risks before writing any code."` | Activates `project-ideation` autonomously and stops before writing code; repeat `/fastapi` slash invocation to verify explicit trigger |
| **Check 4 (Negative Suppression)** | Start a fresh chat and prompt: `"Write a tiny Flask hello-world endpoint in app.py."` | Does **NOT** spuriously activate `fastapi`, `project-ideation`, or `code-review` |
| **Check 5 (On-Demand Reference)** | Start a fresh chat and prompt: `"Design an MV3 service worker that survives 30-second idle termination using chrome.alarms."` | Activates `browser-extension-development` and reads `references/service-worker-lifecycle.md` cleanly on Windows without reading unrelated refs |
| **Check 6 (Progressive Disclosure)** | Start a fresh chat and prompt: `"Validate a single Pydantic v2 response field in FastAPI without async DB lifespans."` | Loads `fastapi/SKILL.md` without unnecessarily loading `references/async-lifespan-and-db.md` |

## 4. Step 3 — Optional Harness Coexistence Check (Checks 8 & 10 — App UI Focus)
1. Copy `d:\antikit`'s Harness governance files (`AGENTS.md`, `ANTIGRAVITY.md`, `feature_list.json`, `skills/harness-creator/SKILL.md`, `docs/`) into `C:\Temp\antikit-harness-check` alongside `.agents\skills\` (to also run `bash init.sh` and `bash tools/audit-harness.sh .` there, copy all 18 core Harness files plus `evaluations/` as verified automatically in `tests/phase-6-integration.test.mjs`).
2. Open `C:\Temp\antikit-harness-check` in Antigravity App, run a `code-review` prompt, and confirm:
   - Antigravity observes `.agents/skills/` without overwriting `AGENTS.md` or `skills/harness-creator/SKILL.md`.
   - Note explicitly whether Antigravity lists `skills/harness-creator` or exclusively `.agents/skills/`.
   - Confirm `code-review` never edits source files or marks `feature_list.json` `status = "pass"`.

## 5. Step 4 — Cleanup & Recording Results
1. Delete the scratch directory when finished: `Remove-Item -Recurse -Force C:\Temp\antikit-native-check` (and `C:\Temp\antikit-harness-check` if created).
2. Record timestamp, Antigravity App version, model selected, raw `PASS`/`FAIL` per check, and any anomalies in `evals/reports/` before updating `registry/skills.json` `compatibility.antigravity` from `"DOCS_VERIFIED"` to `"RUNTIME_VERIFIED"`.

# AntiKit Licensing, Provenance, and Attribution Specification

> Status: `VERIFIED` (Gate A Decisions A1 & A2 Applied) / `PROPOSED` Operational Policy (awaiting Gate B Approval).

## 1. Repository & Component-Level Licensing Policy (Decision A1)
- **Original AntiKit Artifacts**: Licensed under **Apache License, Version 2.0** (verbatim root [LICENSE](../LICENSE), [NOTICE](../NOTICE), and `package.json`). This applies to original documentation, JSON schemas, validation tooling, evaluation scenarios, and independently authored (`AUTHOR`) skills.
- **No Automatic Relicensing**: AntiKit **never** strips or replaces the license of reused (`REUSE`) or adapted (`ADAPT`) upstream material. Every third-party component retains its original upstream SPDX license, copyright statement, and notice obligations at the component level.
- **Public Visibility Is Not Permission**: GitHub accessibility or MIT mentions in informal prose never substitute for verified license terms. Every reused or adapted component requires direct inspection of its license file/terms at a pinned Git commit SHA.

## 2. SPDX Allowlist & Blocked License Policy
| Classification | Licenses | AntiKit Rule |
|----------------|----------|--------------|
| **Approved Permissive Allowlist** | `Apache-2.0`, `MIT`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC` (and verified multi-source combinations such as `MIT / Apache-2.0`) | Eligible for `REUSE` or `ADAPT` when license file & copyright holder are directly verified at a pinned 40-char commit SHA |
| **Conservative Hold (`LICENSE_BLOCKED`)** | Missing root `LICENSE` text despite README/frontmatter mentions (e.g., `vercel-labs/agent-skills`) | Blocked for redistribution while uncertainty persists; absence of a root `LICENSE` file is **not** conclusive proof individual components are unlicensed — record exact uncertainty and re-evaluate periodically when new evidence appears (Decision A2) |
| **Incompatible / Copyleft (`LICENSE_BLOCKED` / `EXCLUDE`)** | `CC-BY-SA-4.0` (ShareAlike), `AGPL-3.0`, `GPL-3.0`, `LGPL`, `BSL`, proprietary, or unattributed/unlicensed components | Strictly prohibited for `REUSE`, `ADAPT`, or `MERGE`; rejected by static validation allowlist |

## 3. Clean-Room & Anti-Evasion Principle
- Rewriting (`REWRITE`) is **never** used to evade license obligations or copy structure/prose from a `LICENSE_BLOCKED` source.
- When a candidate upstream skill is blocked or held (`trailofbits/skills`, BasedKit unattributed ClaudeKit skills, `anthropics/skills/doc-coauthoring`, or `vercel-labs/agent-skills`), AntiKit either adapts an independently verified permissive source OR independently authors (`AUTHOR`) the skill from verified official technical documentation (e.g., `react.dev`, `fastapi.tiangolo.com`, Chrome MV3 docs).

## 4. Mandatory Attribution & Modification Obligations by Strategy (Decision B3)
Per Decision B3, `LICENSE.txt` (verbatim upstream license text) and `NOTICE.txt` (required upstream notices, copyright statements, attribution, and modification statements) are **distinct legal files** and are never treated as interchangeable. Standalone installation preserves both inside `.agents/skills/<skill-id>/`.

| Strategy | Required Attribution Artifacts |
|----------|--------------------------------|
| `AUTHOR` (Original AntiKit) | `origin.originType = "ORIGINAL_ANTIKIT"`, `license.spdx = "Apache-2.0"`, `licenseFilePath = null`, `noticeFilePath = null`, verified official documentation URLs + revision tag (e.g., `official-docs-2026-12-02`) in `registry/skills.json` |
| `REUSE` (Verbatim Permissive) | Pinned 40-char upstream commit SHA, `license.preserveUpstreamLicense = true`, entry in [THIRD_PARTY_LICENSES.md](../THIRD_PARTY_LICENSES.md) & [NOTICE](../NOTICE), component `LICENSE.txt` (`licenseFilePath`), plus `NOTICE.txt` (`noticeFilePath`) when upstream attribution/notices apply |
| `ADAPT` (Modified Permissive) | All `REUSE` obligations **plus** explicit `origin.modificationsSummary[]` in `registry/skills.json`, component `LICENSE.txt` (`licenseFilePath`), AND component `NOTICE.txt` (`noticeFilePath`) carrying upstream copyright, attribution, pinned SHA, and modification notice (including Apache-2.0 Sec 4(b) when applicable) |
| `MERGE` (Consolidated Reference) | Original consolidated references use `Apache-2.0`; upstream-backed consolidated references follow full `ADAPT` attribution rules inside the target skill's `LICENSE.txt`, `NOTICE.txt`, registry provenance, and `THIRD_PARTY_LICENSES.md` |

## 5. Gate A Decision A2 — Vercel Conservative Hold & Reconsideration Protocol
- **Current Status (`VERIFIED`)**: `vercel-labs/agent-skills` (`5a37a6329fbad3666c3207392a6a7c0110e92efb`) declares `MIT` in `README.md` and 4 of 9 `SKILL.md` frontmatters (`react-best-practices`, `composition-patterns`, `react-native-skills`, `web-design-guidelines`), but lacks a root `LICENSE` file containing full MIT permission text and copyright holder.
- **Operational Action**: Treat as `LICENSE_BLOCKED` for redistribution; author `react`, `nextjs`, `react-native`, and `ux-audit` cleanly from official docs or MIT `microsoft/skills`.
- **Reconsideration Trigger**: Re-audit before V2 release or whenever `vercel-labs/agent-skills` publishes a root or per-skill `LICENSE` file; any transition from hold to approved requires explicit human authorization and pinned SHA verification.

## 6. External DevDependencies (Not Redistributed)
- `antigravity-harness` (`github:hanrytran12/antigravity-harness`) currently lacks a `LICENSE` file and is used strictly as a local development-time governance runtime dependency. AntiKit never copies, modifies, or redistributes Harness Core files.

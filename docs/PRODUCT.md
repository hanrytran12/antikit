# Product Specification — AntiKit

> Curated, modular, research-driven, and evaluated Agent Skill Toolkit for Google Antigravity.

## Mission
AntiKit equips AI coding agents running in Google Antigravity (standalone or under Antigravity Harness V2) with high-signal, verified engineering skills, domain guidance, references, templates, and evaluation suites across real-world software engineering domains.

## What AntiKit Is Not
- Not a multi-provider toolkit (no Claude Code, Codex, Cursor, or Windsurf adapters).
- Not a copy of BasedKit or an unverified collection of AI-generated Markdown essays.
- Not a replacement for Antigravity Harness V2 or a separate Agent Runtime.
- Not hardcoded to one project or one LLM provider (model-agnostic; DeepSeek may serve as an evaluation target).

## Core Design Principles
- **Antigravity-Specific**: Targets verified Antigravity skill discovery (`.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/`, and `.agents/skills.json`).
- **Harness-Compatible**: Respects Harness V2 lifecycle, scope guard, Maker-Checker boundaries, quality gates, and human approval.
- **Progressive Disclosure**: Concise discovery metadata (`name`, `description` with negative triggers) respecting Antigravity's 20,000-token customization budget and 24 KB / 800-line file limits.
- **Research- & Evidence-Driven**: Every skill has verified upstream provenance, license clearance, and explicit static + behavioral evaluation separation.
- **Composable**: Three conceptual layers (Layer 1 Engineering, Layer 2 Domain, Layer 3 Technology) and three primary types (`PROCESS`, `KNOWLEDGE`, `EVALUATION`).

## Phased Delivery & Three-Gate Human Approval Structure (`VERIFIED`)
- **Gate A — Research Approval (`APPROVED`)**: Phases 0–1 (environment inspection, Antigravity/Harness compatibility, 12-bundle / 120-capability / 113-distinct-skill inventory, licensing audit, gap/overlap reconciliation).
- **Gate B — Foundation Approval (`IN PROGRESS`)**: Phase 2 (architecture, standards, legal artifacts, schemas, evaluation specs — approved) + Phase 3 (minimal validator/manifests, 3 representative skills `project-ideation`/`fastapi`/`code-review`, isolated runtime fixtures, and early behavioral pilot). Stops at consolidated Gate B after Phase 3.
- **Gate C — Final Release Approval (`PROPOSED`)**: Phases 4–9 (remaining 24 distinct V1 skills, integration validation, expanded evaluation, safe minimal installer, and pilot readiness) executed autonomously under Harness V2 quality gates without intermediate mandatory human gates, stopping at Gate C before final release or remote publishing.

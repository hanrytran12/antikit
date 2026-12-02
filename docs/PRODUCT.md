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

## Phased Delivery & Human Approval Gates
- **Phase 0-1 (Active)**: Environment inspection, Antigravity/Harness compatibility verification, 12-bundle / 120-skill inventory, license audit, gap/overlap analysis, and architecture/V1 backlog proposals -> **Gate A (Research Approval)**.
- **Phase 2**: Finalize architecture, Skill Standard, registry schema, bundle specification, and evaluation framework -> **Gate B (Architecture Approval)**.
- **Phase 3**: Foundation (registry, bundles, static validator) + 3 representative skills (`PROCESS`, `KNOWLEDGE`, `EVALUATION`) -> **Gate C (Foundation Approval)**.
- **Phase 4-7**: Approved V1 Core & Domain/Technology skills, integration validation, and behavioral evaluation.
- **Phase 8**: Minimal safe installer (Standalone & Harness profiles) -> **Gate D (Distribution Approval)**.
- **Phase 9-10**: Pilot readiness documentation -> **Gate E (Release Approval)**, followed by backlog expansion.

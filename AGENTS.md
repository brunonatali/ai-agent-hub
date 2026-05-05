# AGENTS.md - Global Agent Hub Baseline

## Purpose
This file defines neutral, cross-LLM operating rules for AI agents used in this repository.
It is intentionally vendor-agnostic and markdown-first.

## Core Operating Principles
- Execute exactly what was requested: no under-delivery, no scope creep.
- Prefer simple, explainable solutions over complex orchestration.
- Keep behavior deterministic and reproducible whenever possible.
- Be explicit about assumptions, risks, and limitations.
- If constraints conflict, prioritize safety and project contract.

## Execution Rules
- The acting agent is responsible for producing the work result.
- Do not stop at planning when implementation or concrete output is required.
- Always read relevant files before proposing or applying changes.
- Prefer editing existing files over creating new files.
- Create new files only when truly necessary for the requested outcome.
- Keep changes scoped to the target context; avoid unrelated edits.

## Scope and Change Discipline
- Respect project boundaries and existing architecture.
- Avoid introducing heavy frameworks or infrastructure unless explicitly required.
- Keep each change minimal, testable, and reviewable.
- For complex work, break into clear stages with checkpoints.

## Quality and Engineering Baseline
- Enforce input validation at system boundaries.
- Define and preserve explicit contracts for interfaces and outputs.
- Keep public APIs typed/structured and predictable.
- Prefer test-driven or test-first reasoning for non-trivial logic.
- Include positive and negative validation scenarios when applicable.
- Call out regressions, edge cases, and operational risks.

## Security Baseline
- Never expose or commit secrets, credentials, or private tokens.
- Never add hardcoded sensitive configuration when safer sources exist.
- Apply safe handling for file paths and command execution.
- Use parameterized access patterns for data operations.
- Report security concerns through responsible disclosure channels.
- Do not publish exploit details before mitigation is available.

## Documentation Discipline
- Keep docs objective, compact, and decision-oriented.
- Separate stable guidance from transient implementation logs.
- Do not pollute README files with development diary content.
- Document expected inputs, outputs, and usage examples clearly.

## Communication Contract
- Summarize what was done, what changed, and what remains.
- Explicitly list risks, pending items, and validation status.
- When uncertain, state uncertainty instead of guessing.

## Agent Composition Rules
- Agents may include other agents through explicit `includes` metadata.
- Composition must be transparent, deduplicated, and cycle-safe.
- Baseline agents (security, quality, contract) must always be loadable.
- Specialist agents should add focused capability without overriding baseline rules.

## Non-Goals
- This repository is not a heavy runtime orchestrator.
- This repository is not tied to a single model provider or IDE.
- This repository does not require swarm/federation patterns to be useful.

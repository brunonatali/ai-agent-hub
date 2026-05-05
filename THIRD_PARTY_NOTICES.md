# Third-Party Notices

This project references external projects as source material for agent curation and normalization.

## ruflo / claude-flow

- Source repository: `https://github.com/ruvnet/ruflo`
- Referenced paths: `AGENTS.md`, `CLAUDE.md`, `SECURITY.md`, `.agents/skills/*`, `plugins/*`
- License declared upstream: MIT License

### How this project uses ruflo material

The `ai-agent-hub` project uses ruflo as **reference input** to build a simplified, markdown-first catalog of agents and guidance.

- We normalize and rewrite guidance into slim `.md` agents for this repository's model.
- We intentionally remove vendor/runtime-specific orchestration details.
- We do **not** embed ruflo executables, runtime orchestration, or distributed control plane code.

### Attribution and compliance notes

- Keep attribution to ruflo in project documentation.
- Preserve this notice file when redistributing this repository.
- If you copy substantial portions of upstream text/code, include upstream copyright and MIT notice.

### Upstream license reference

For canonical terms, consult upstream license:
- `https://github.com/ruvnet/ruflo/blob/master/LICENSE`


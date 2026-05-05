# Agent Hub

Hub global de agentes em Markdown para uso multi-projeto, com composição automática por `includes`.

Princípios:
- base em arquivos `.md` (simples e portátil);
- sem orquestrador pesado;
- foco em contexto reutilizável para IA (Codex/Claude/Gemini etc.).

## Objetivo
Permitir que você peça no chat algo como "use reviewer,tester" e tenha um contexto consolidado com:
1. constituição global (`AGENTS.md`);
2. agentes solicitados;
3. dependências (`includes`) resolvidas automaticamente;
4. deduplicação e validação de ciclo/dependência.

## Requisitos
- Node.js `>=20`
- Terminal com acesso ao diretório deste projeto

## Instalação

### Uso local (sem instalar global)
```bash
node src/agenthub.mjs --help
```

### Uso global (recomendado)
Na raiz do projeto:
```bash
npm link
```
Depois:
```bash
agenthub --help
```

## Estrutura do projeto

- `AGENTS.md`
: constituição global obrigatória (sempre prepend no `use`).

- `agents/base/`
: baselines sempre carregáveis (engenharia, segurança, contrato).

- `agents/specialists/`
: especialistas principais (ex.: `reviewer`, `tester`, `coder`) e agregadores semânticos.

- `agents/tasks/`
: playbooks por tipo de tarefa (`bugfix`, `feature`, `refactor`).

- `agents/library/`
: catálogo slim importado/normalizado do ruflo (sem complexidade de runtime).

- `src/agenthub.mjs`
: CLI principal (`use`, `list`, `inspect`, `tags`, `check`).

- `docs/AGENT_CATALOG.md`
: catálogo pesquisável de agentes e categorias.

- `docs/CHAT_MACROS.md`
: macros textuais para uso em chats sem slash command custom.

- `docs/phases/`
: checagens de conformidade por fase de implementação.

- `integrations/vscode/`
: integração mínima para VS Code (`AgentHub: Use Agents`).

- `PLANO_MESTRE_AGENT_HUB.md`
: documento mestre de escopo, decisões e evolução.

## Formato dos agentes
Cada agente usa frontmatter:

```md
---
id: reviewer
includes:
  - agents/base/engineering-baseline.md
  - agents/base/security-baseline.md
tags: [review, quality, risk]
---
```

Regras:
- `id` único;
- `includes` pode apontar por caminho `.md` ou por `id`;
- `tags` para pesquisa (`list --tag ...`).

## Comandos disponíveis

### 1) `use`
Resolve agentes, aplica constituição global e gera contexto consolidado.

```bash
agenthub use "reviewer,tester" --print --project <project-path>
```

```bash
agenthub use "reviewer tester" --out .ai-agent-context/resolved.md --project <project-path>
```

Observações:
- aceita separação por vírgula **ou** espaço;
- sempre inclui `AGENTS.md` no topo do resultado;
- valida dependências e ciclos.

Saída esperada com `--out`:
```json
{
  "ok": true,
  "action": "use",
  "out": "<abs-output-path>",
  "requested": ["reviewer", "tester"],
  "resolved": [
    "engineering-baseline",
    "security-baseline",
    "project-contract-baseline",
    "reviewer",
    "tester"
  ]
}
```

Saída esperada com `--print` (início):
```md
# Global Constitution
- source: .../AGENTS.md

# AGENTS.md - Global Agent Hub Baseline
...

---

# AgentHub Resolved Context
- requested: reviewer, tester
- project: ...
```

### 2) `list`
Lista agentes carregados no registry.

```bash
agenthub list
```

Filtrar por tag:
```bash
agenthub list --tag database
```

Saída esperada:
```json
{
  "count": 3,
  "items": [
    { "id": "agent-memory-coordinator", "path": "agents/library/agent-memory-coordinator.md", "tags": ["database", "..."] }
  ]
}
```

### 3) `inspect`
Mostra metadados de um agente.

```bash
agenthub inspect reviewer
```

Saída esperada:
```json
{
  "id": "reviewer",
  "path": "agents/specialists/reviewer.md",
  "includes": [
    "agents/base/engineering-baseline.md",
    "agents/base/security-baseline.md",
    "agents/base/project-contract-baseline.md"
  ],
  "tags": ["review", "quality", "risk", "coding"]
}
```

### 4) `check`
Valida o catálogo inteiro (dependência faltante/ciclo).

```bash
agenthub check
```

Saída esperada:
```json
{
  "ok": true,
  "agents": 146
}
```

### 5) `tags`
Lista todas as tags disponíveis no catálogo com contagem por ocorrência.

```bash
agenthub tags
```

Saída esperada:
```json
{
  "count": 31,
  "tags": [
    { "tag": "ai", "count": 8 },
    { "tag": "automation", "count": 16 },
    { "tag": "category:software-engineering", "count": 55 },
    { "tag": "coding", "count": 20 },
    { "tag": "database", "count": 12 },
    { "tag": "orchestration", "count": 29 },
    { "tag": "security", "count": 7 },
    { "tag": "testing", "count": 11 }
  ]
}
```

Observação:
- Os contadores podem variar conforme evolução do catálogo.
- Use esse comando para descobrir todas as tags reais antes de aplicar filtros.

### 6) Ajuda
```bash
agenthub --help
```

## Scripts npm
- `npm run agenthub`
: executa o CLI via Node.

- `npm run lint`
: valida catálogo (`check`).

- `npm run demo`
: exemplo rápido de `use reviewer,tester --print`.

## Exemplos de uso no dia a dia

### Exemplo A: revisão técnica com tester+reviewer
```bash
agenthub use "reviewer,tester" --out .ai-agent-context/resolved.md --project <project-path>
```
No chat da IA:
```text
Use obrigatoriamente o contexto de .ai-agent-context/resolved.md para esta tarefa.
```

### Exemplo B: foco em arquitetura
```bash
agenthub use "semantic-architecture-review" --print --project <project-path>
```

### Exemplo C: pacote completo de entrega
```bash
agenthub use "semantic-fullstack-delivery" --out .ai-agent-context/fullstack.md --project <project-path>
```

### Exemplo D: descoberta dinâmica de agentes de design
PowerShell:
```powershell
$agents = (agenthub list --tag coding | ConvertFrom-Json).items |
  Where-Object { $_.id -match 'architect|design|spec|reviewer|planner' } |
  Select-Object -ExpandProperty id
agenthub use ($agents -join ',') --out .ai-agent-context/design-base.md --project <project-path>
```

## Integração com chat (sem plugin específico)
Macro padrão (funciona em qualquer chat que aceite instrução textual):

```text
Execute: agenthub use reviewer,tester --out .ai-agent-context/resolved.md --project <cwd>
E use o conteúdo gerado como contexto obrigatório desta tarefa.
```

## Integração VS Code
Pasta: `integrations/vscode/`

Comando:
- `AgentHub: Use Agents`

Fluxo:
1. informar lista de agentes;
2. informar arquivo de saída;
3. extensão executa o CLI e gera contexto.

## Erros comuns e solução

- `Resolution failed. Missing=[id:...]`
: agente não existe no catálogo ou foi digitado errado.

- `Resolution failed. ... Cycles=[...]`
: ciclo de includes detectado; revisar dependências dos agentes citados.

- comando funciona no terminal, mas falha no chat
: o chat pode transformar argumentos; prefira lista entre aspas:
```bash
agenthub use "reviewer,tester" --print --project <path>
```

## Governança
- Constituição global: `AGENTS.md`
- Plano mestre e decisões: `PLANO_MESTRE_AGENT_HUB.md`
- Catálogo curado: `docs/AGENT_CATALOG.md`

## Licença e uso
- Licença do projeto: [LICENSE](./LICENSE) (MIT).
- Avisos de terceiros e atribuição: [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
- Base de referência curada: `ruflo` (ruvnet), com uso legal conforme termos MIT do upstream.



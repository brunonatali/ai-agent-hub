# Plano Mestre - Agent Hub Global (Markdown-first)

## 1) Objetivo real do projeto
Criar um **seletor/agregador global de agentes de IA** (multi-projeto), simples e portátil, que carregue agentes definidos em `.md` com composição automática por dependências (`includes`), sem reproduzir uma plataforma complexa de orquestração como o ruflo.

## 2) Escopo aprovado
- Base central única na máquina (sem copiar agentes para cada projeto).
- Fonte de verdade em arquivos Markdown.
- Resolução automática de agentes solicitados + agentes base incluídos.
- Uso humano e direto por comando global (CLI), com possibilidade de integração leve em VS Code/chat.
- Compatibilidade conceitual cross-LLM (Codex/Claude/Gemini), evitando formato proprietário.

## 3) Não pode ter (anti-escopo)
- Não virar orquestrador complexo de execução multiagente.
- Não executar patch/refactor automaticamente no código por padrão.
- Não criar runtime pesado de sessão/memória/gates com alto acoplamento.
- Não depender de fluxo específico de uma única máquina/IDE.
- Não duplicar o que o ruflo já faz muito bem.

## 4) Modelo operacional desejado
Exemplo de uso:
- Prompt no chat: "use agentes X, Y e Z para a tarefa".
- Resolução esperada:
1. carregar `X.md`;
2. ler `includes` de X e carregar A/B/C (agentes base);
3. carregar Y e Z + includes;
4. consolidar contexto final ordenado e deduplicado.

## 5) Estrutura mínima de arquivos
- `AGENTS.md` (entrypoint global e instrução padrão de uso)
- `agents/base/*.md` (baselines)
- `agents/specialists/*.md` (especialistas)
- `agents/tasks/*.md` (playbooks curtos por tipo de tarefa)
- `docs/` (documentação operacional por sessão)

## 6) Formato padrão para agentes `.md`
Todos os agentes devem usar frontmatter simples:

```md
---
id: agent-reviewer
includes:
  - agents/base/engineering-baseline.md
  - agents/base/security-baseline.md
tags: [review, quality, risk]
---

# Role
...

# Responsibilities
...

# Checklist
...

# Output Contract
...
```

Regras:
- `id` único.
- `includes` apenas caminhos relativos ao hub.
- conteúdo em inglês para instruções de IA.
- documentação para humanos em português.

## 7) Entradas, saídas e comandos

### Entradas
- lista de agentes solicitados (`X,Y,Z`)
- caminho do projeto alvo (opcional)
- tarefa textual do usuário

### Saídas
- contexto resolvido (Markdown único)
- lista de agentes carregados (ordem final)
- diagnóstico de dependências faltantes/duplicadas/cíclicas

### Comandos esperados (UX simples)
- `agenthub use reviewer,tester,security --print`
- `agenthub use reviewer,tester --out .ai-agent-context/resolved.md`
- `agenthub inspect reviewer`
- `agenthub list --tag security`

Observação:
- Slash command (`/use-agent ...`) pode existir via plugin/integração, mas o núcleo portátil deve ser o CLI global.

## 8) Acessibilidade global (multi-projeto)
Abordagem padrão:
1. Instalar este hub em diretório fixo da máquina.
2. Expor binário global (`agenthub`) no PATH.
3. Em qualquer projeto, chamar o mesmo comando para resolver agentes.

Isso evita copiar arquivos entre projetos e mantém comportamento reproduzível.

## 9) Aprendizados do ruflo (o que reaproveitar)
Do ruflo, devemos aproveitar principalmente:
- separação entre baseline comum e especialistas;
- diretrizes fortes de qualidade, segurança e revisão;
- organização por papéis/capacidades;
- documentação de governança e critérios objetivos de saída.

## 10) Aprendizados do ruflo (o que simplificar/remover)
Reduzir/remover no nosso hub:
- topologias complexas de swarm;
- coordenação distribuída multi-runtime;
- acoplamento com execução automatizada pesada;
- camadas de controle que não agregam para uso diário de prompt.

## 11) Estratégia de parser/importação dos agentes (ruflo -> hub)
Objetivo: extrair "essência útil" e converter em `.md` simples.

Pipeline de normalização:
1. Ler agente fonte.
2. Extrair blocos úteis:
- objetivo
- responsabilidades
- checklist
- critérios de qualidade
- formato de saída
3. Remover blocos de orquestração complexa e automações específicas.
4. Mapear dependências para `includes` explícitos.
5. Regravar no template padrão do hub.
6. Validar:
- `id` único
- includes resolvíveis
- sem ciclo de dependência
- texto objetivo

## 12) Plano de ação incremental

### Fase 1 - Fundação
- Criar `AGENTS.md` global.
- Criar 3 agentes base:
  - engineering-baseline
  - security-baseline
  - project-contract-baseline
- Criar 3 especialistas iniciais:
  - reviewer
  - tester
  - coder

### Fase 2 - Resolver leve
- Implementar resolução de includes recursiva + deduplicação.
- Gerar `resolved-context.md`.
- Adicionar validações de ciclo/dependência faltante.

### Fase 3 - UX global
- Publicar comando global `agenthub`.
- Integrar com VS Code via extensão mínima (comando único).
- Definir macro textual padrão para chats sem slash custom.

### Fase 4 - Curadoria contínua e conclusão do catálogo de agentes
- Importar/agrupar agentes do ruflo no formato slim.
- Concluir criação do restante dos agentes (além dos 3 base + 3 especialistas iniciais), com cobertura total do catálogo curado.
- Revisar qualidade dos agentes por uso real.

## 13) Regras de documentação (obrigatórias)
- Documentação para humanos sempre em português.
- Agentes e diretrizes para IA em inglês.
- Cada pasta/sessão deve ter README objetivo contendo:
1. resumo da sessão/pasta;
2. exemplos de uso;
3. resultado esperado (quando aplicável).
- **Não** poluir READMEs com log de desenvolvimento, diário de implementação ou decisões históricas extensas.
- Todo histórico de projeto, decisões e logs de evolução ficam concentrados neste documento mestre.

## 14) Critérios de sucesso
- Uso em qualquer projeto sem cópia de agentes.
- Carregamento automático por composição (`includes`).
- Operação previsível, simples e transparente.
- Baixo custo operacional e de manutenção.
- Independência de IDE/modelo específico.

## 15) Critérios de falha (sinais de desvio)
- Crescimento de complexidade semelhante ao ruflo.
- Execução automática opaca sem controle do usuário.
- Excesso de infraestrutura para resolver tarefa simples.
- Documentação dispersa e difícil de operar.

## 16) Introspection do ruflo: catálogo para importação slim

- Fonte analisada: ruflo/.agents/skills e ruflo/plugins/*.
- Total de skills/agentes encontrados em .agents/skills: 134.
- Total de plugins encontrados em plugins/: 32.
- Objetivo: reaproveitar diretrizes úteis sem herdar complexidade de orquestração pesada.

### 16.1 Ajuste de fases (com criação completa de agentes)
- Fase 1: criar baseline + 3 especialistas iniciais (MVP).
- Fase 2: resolver includes + validações de ciclo/dependência.
- Fase 3: UX global (agenthub CLI + integração leve).
- Fase 4: concluir importação e criação do restante dos agentes no formato slim .md, com curadoria de relevância e tags.

### 16.2 Catálogo de plugins encontrados (para reaproveitar diretrizes)
- ruflo-adr | categoria: engineering | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-agentdb | categoria: memory-data | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-aidefence | categoria: security | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-autopilot | categoria: orchestration | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-browser | categoria: domain | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-core | categoria: engineering | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-cost-tracker | categoria: general | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-daa | categoria: ai-research | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-ddd | categoria: engineering | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-docs | categoria: engineering | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-federation | categoria: orchestration | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-goals | categoria: ai-research | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-intelligence | categoria: ai-research | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-iot-cognitum | categoria: domain | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-jujutsu | categoria: general | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-knowledge-graph | categoria: memory-data | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-loop-workers | categoria: orchestration | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-market-data | categoria: ai-research | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-migrations | categoria: engineering | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-neural-trader | categoria: ai-research | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-observability | categoria: general | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-plugin-creator | categoria: engineering | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-rag-memory | categoria: memory-data | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-ruvector | categoria: memory-data | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-ruvllm | categoria: general | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-rvf | categoria: memory-data | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-security-audit | categoria: security | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-sparc | categoria: general | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-swarm | categoria: orchestration | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-testgen | categoria: engineering | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-wasm | categoria: domain | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.
- ruflo-workflows | categoria: engineering | brief: plugin temático com comandos/skills/agentes reaproveitáveis via simplificação.

### 16.3 Catálogo de agentes/skills por categoria

#### Categoria: ai-research-finance
- agent-data-ml-model | Foca em modelos analíticos/IA e cenários quantitativos. | tags: ai.
- agent-neural-network | Foca em modelos analíticos/IA e cenários quantitativos. | tags: ai.
- agent-pagerank-analyzer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-safla-neural | Foca em modelos analíticos/IA e cenários quantitativos. | tags: ai.
- agent-sona-learning-optimizer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-trading-predictor | Foca em modelos analíticos/IA e cenários quantitativos. | tags: ai.
- flow-nexus-neural | Foca em modelos analíticos/IA e cenários quantitativos. | tags: ai.
- flow-nexus-platform | Agente utilitário para suporte de tarefas específicas. | tags: general.
- neural-training | Foca em modelos analíticos/IA e cenários quantitativos. | tags: ai.
- reasoningbank-intelligence | Foca em modelos analíticos/IA e cenários quantitativos. | tags: ai.

#### Categoria: coordination-orchestration
- agent-adaptive-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-byzantine-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-collective-intelligence-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration, ai.
- agent-consensus-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-coordinator-swarm-init | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-gossip-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-hierarchical-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-load-balancer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-mesh-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-orchestrator-task | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-queen-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-quorum-manager | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-raft-manager | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-release-swarm | Foca em fluxo operacional, automação e integração com entrega. | tags: automation, orchestration.
- agent-resource-allocator | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-sparc-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-swarm | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-swarm-issue | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-swarm-pr | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-sync-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-topology-optimizer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-v3-queen-coordinator | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- flow-nexus-swarm | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- hive-mind | Agente utilitário para suporte de tarefas específicas. | tags: general.
- hive-mind-advanced | Agente utilitário para suporte de tarefas específicas. | tags: general.
- swarm-advanced | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- swarm-orchestration | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- v3-swarm-coordination | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.

#### Categoria: devops-automation
- agent-automation-smart-agent | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- agent-github-modes | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- agent-github-pr-manager | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- agent-ops-cicd-github | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- agent-release-manager | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- github-automation | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- github-project-management | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- github-release-management | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- hooks-automation | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.

#### Categoria: general
- agent-agent | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-agentic-payments | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-app-store | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-base-template-generator | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-challenges | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-code-goal-planner | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-coordination | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-crdt-synchronizer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-goal-planner | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agentic-jujutsu | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-issue-tracker | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-matrix-optimizer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-payments | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-performance-analyzer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-performance-monitor | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-performance-optimizer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-planner | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-pr-manager | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-production-validator | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-researcher | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-sandbox | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-scout-explorer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-user-tools | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-v3-integration-architect | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-v3-performance-engineer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- claims | Agente utilitário para suporte de tarefas específicas. | tags: general.
- performance-analysis | Agente utilitário para suporte de tarefas específicas. | tags: general.
- skill-builder | Agente utilitário para suporte de tarefas específicas. | tags: general.
- sparc-methodology | Agente utilitário para suporte de tarefas específicas. | tags: general.
- stream-chain | Agente utilitário para suporte de tarefas específicas. | tags: general.
- v3-cli-modernization | Agente utilitário para suporte de tarefas específicas. | tags: general.
- v3-integration-deep | Agente utilitário para suporte de tarefas específicas. | tags: general.
- v3-mcp-optimization | Agente utilitário para suporte de tarefas específicas. | tags: general.
- v3-performance-optimization | Agente utilitário para suporte de tarefas específicas. | tags: general.
- worker-integration | Agente utilitário para suporte de tarefas específicas. | tags: general.

#### Categoria: knowledge-memory-data
- agentdb-advanced | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- agentdb-learning | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- agentdb-memory-patterns | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- agentdb-optimization | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- agentdb-vector-search | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- agent-memory-coordinator | Foca em memória, recuperação de contexto e dados semânticos. | tags: database, orchestration.
- agent-swarm-memory-manager | Foca em memória, recuperação de contexto e dados semânticos. | tags: database, orchestration.
- embeddings | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- memory-management | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- reasoningbank-agentdb | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- v3-memory-unification | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.

#### Categoria: quality-testing
- agent-analyze-code-quality | Foca em estratégia de testes, lacunas e validação de qualidade. | tags: testing.
- agent-benchmark-suite | Agente utilitário para suporte de tarefas específicas. | tags: testing.
- agent-performance-benchmarker | Agente utilitário para suporte de tarefas específicas. | tags: testing.
- agent-tdd-london-swarm | Foca em estratégia de testes, lacunas e validação de qualidade. | tags: testing, orchestration.
- agent-tester | Foca em estratégia de testes, lacunas e validação de qualidade. | tags: testing.
- agent-test-long-runner | Agente utilitário para suporte de tarefas específicas. | tags: testing.
- verification-quality | Foca em estratégia de testes, lacunas e validação de qualidade. | tags: testing.
- worker-benchmarks | Agente utilitário para suporte de tarefas específicas. | tags: testing.

#### Categoria: security-compliance
- agent-authentication | Foca em segurança, conformidade e mitigação de risco. | tags: security.
- agent-security-manager | Foca em segurança, conformidade e mitigação de risco. | tags: security.
- agent-v3-security-architect | Foca em segurança, conformidade e mitigação de risco. | tags: security.
- security-audit | Foca em segurança, conformidade e mitigação de risco. | tags: security.
- v3-security-overhaul | Foca em segurança, conformidade e mitigação de risco. | tags: security.

#### Categoria: software-engineering
- agent-architecture | Foca em desenho de solução, contratos e arquitetura. | tags: coding.
- agent-arch-system-design | Foca em desenho de solução, contratos e arquitetura. | tags: coding.
- agent-code-analyzer | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-coder | Foca em implementação prática de código. | tags: coding.
- agent-code-review-swarm | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: coding, orchestration.
- agent-dev-backend-api | Agente utilitário para suporte de tarefas específicas. | tags: coding.
- agent-docs-api-openapi | Foca em documentação técnica e contratos de API. | tags: coding.
- agent-implementer-sparc-coder | Foca em implementação prática de código. | tags: coding.
- agent-migration-plan | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-multi-repo-swarm | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-project-board-sync | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-pseudocode | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-refinement | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-repo-architect | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-reviewer | Foca em revisão técnica, riscos e consistência de mudanças. | tags: coding.
- agent-specification | Foca em desenho de solução, contratos e arquitetura. | tags: coding.
- agent-spec-mobile-react-native | Foca em desenho de solução, contratos e arquitetura. | tags: coding, specialized.
- agent-v3-memory-specialist | Foca em desenho de solução, contratos e arquitetura. | tags: database, coding.
- agent-worker-specialist | Foca em desenho de solução, contratos e arquitetura. | tags: coding.
- agent-workflow | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- agent-workflow-automation | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- github-code-review | Foca em fluxo operacional, automação e integração com entrega. | tags: coding, automation.
- github-multi-repo | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- github-workflow-automation | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- pair-programming | Agente utilitário para suporte de tarefas específicas. | tags: general.
- v3-core-implementation | Agente utilitário para suporte de tarefas específicas. | tags: coding.
- v3-ddd-architecture | Foca em desenho de solução, contratos e arquitetura. | tags: coding.
- workflow-automation | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.

### 16.4 Agentes semânticos/agregadores recomendados para o Hub
- agent-architecture | Foca em desenho de solução, contratos e arquitetura. | tags: coding.
- agent-arch-system-design | Foca em desenho de solução, contratos e arquitetura. | tags: coding.
- agent-planner | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-orchestrator-task | Foca em coordenação de múltiplos agentes e distribuição de tarefas. | tags: orchestration.
- agent-coordination | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-coder | Foca em implementação prática de código. | tags: coding.
- agent-reviewer | Foca em revisão técnica, riscos e consistência de mudanças. | tags: coding.
- agent-tester | Foca em estratégia de testes, lacunas e validação de qualidade. | tags: testing.
- agent-production-validator | Agente utilitário para suporte de tarefas específicas. | tags: general.
- verification-quality | Foca em estratégia de testes, lacunas e validação de qualidade. | tags: testing.
- security-audit | Foca em segurança, conformidade e mitigação de risco. | tags: security.
- agent-security-manager | Foca em segurança, conformidade e mitigação de risco. | tags: security.
- agent-memory-coordinator | Foca em memória, recuperação de contexto e dados semânticos. | tags: database, orchestration.
- agentdb-advanced | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- agentdb-memory-patterns | Foca em memória, recuperação de contexto e dados semânticos. | tags: database.
- workflow-automation | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- hooks-automation | Foca em fluxo operacional, automação e integração com entrega. | tags: automation.
- pair-programming | Agente utilitário para suporte de tarefas específicas. | tags: general.
- agent-researcher | Agente utilitário para suporte de tarefas específicas. | tags: general.

### 16.5 Catálogo de tags para pesquisa
- tag ai (8): agent-collective-intelligence-coordinator, agent-data-ml-model, agent-neural-network, agent-safla-neural, agent-trading-predictor, flow-nexus-neural, neural-training, reasoningbank-intelligence
- tag automation (16): agent-automation-smart-agent, agent-github-modes, agent-github-pr-manager, agent-ops-cicd-github, agent-release-manager, agent-release-swarm, agent-workflow, agent-workflow-automation, github-automation, github-code-review, github-multi-repo, github-project-management, github-release-management, github-workflow-automation, hooks-automation, workflow-automation
- tag coding (15): agent-architecture, agent-arch-system-design, agent-coder, agent-code-review-swarm, agent-dev-backend-api, agent-docs-api-openapi, agent-implementer-sparc-coder, agent-reviewer, agent-specification, agent-spec-mobile-react-native, agent-v3-memory-specialist, agent-worker-specialist, github-code-review, v3-core-implementation, v3-ddd-architecture
- tag database (12): agentdb-advanced, agentdb-learning, agentdb-memory-patterns, agentdb-optimization, agentdb-vector-search, agent-memory-coordinator, agent-swarm-memory-manager, agent-v3-memory-specialist, embeddings, memory-management, reasoningbank-agentdb, v3-memory-unification
- tag general (50): agent-agent, agent-agentic-payments, agent-app-store, agent-base-template-generator, agent-challenges, agent-code-analyzer, agent-code-goal-planner, agent-coordination, agent-crdt-synchronizer, agent-goal-planner, agentic-jujutsu, agent-issue-tracker, agent-load-balancer, agent-matrix-optimizer, agent-migration-plan, agent-pagerank-analyzer, agent-payments, agent-performance-analyzer, agent-performance-monitor, agent-performance-optimizer, agent-planner, agent-pr-manager, agent-production-validator, agent-project-board-sync, agent-pseudocode, agent-refinement, agent-repo-architect, agent-researcher, agent-resource-allocator, agent-sandbox, agent-scout-explorer, agent-sona-learning-optimizer, agent-topology-optimizer, agent-user-tools, agent-v3-integration-architect, agent-v3-performance-engineer, claims, flow-nexus-platform, hive-mind, hive-mind-advanced, pair-programming, performance-analysis, skill-builder, sparc-methodology, stream-chain, v3-cli-modernization, v3-integration-deep, v3-mcp-optimization, v3-performance-optimization, worker-integration
- tag orchestration (28): agent-adaptive-coordinator, agent-byzantine-coordinator, agent-code-review-swarm, agent-collective-intelligence-coordinator, agent-consensus-coordinator, agent-coordinator-swarm-init, agent-gossip-coordinator, agent-hierarchical-coordinator, agent-memory-coordinator, agent-mesh-coordinator, agent-multi-repo-swarm, agent-orchestrator-task, agent-queen-coordinator, agent-quorum-manager, agent-raft-manager, agent-release-swarm, agent-sparc-coordinator, agent-swarm, agent-swarm-issue, agent-swarm-memory-manager, agent-swarm-pr, agent-sync-coordinator, agent-tdd-london-swarm, agent-v3-queen-coordinator, flow-nexus-swarm, swarm-advanced, swarm-orchestration, v3-swarm-coordination
- tag security (5): agent-authentication, agent-security-manager, agent-v3-security-architect, security-audit, v3-security-overhaul
- tag specialized (1): agent-spec-mobile-react-native
- tag testing (8): agent-analyze-code-quality, agent-benchmark-suite, agent-performance-benchmarker, agent-tdd-london-swarm, agent-tester, agent-test-long-runner, verification-quality, worker-benchmarks

### 16.6 Política de importação slim (obrigatória)
- Importar apenas: objetivo, responsabilidades, checklist, critérios de qualidade e formato de saída.
- Remover: topologias de swarm, protocolos internos complexos, automações que criam acoplamento com runtime específico.
- Cada agente convertido deve declarar id, includes, tags e conter texto curto/objetivo.
- Plugins servem como fonte de diretriz, não como dependência de execução do hub.


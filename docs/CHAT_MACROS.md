# Macros de uso em chat

Quando a IA não suporta slash command custom, use macro textual padrão:

- `Execute: agenthub use reviewer,tester,security-baseline --out .ai-agent-context/resolved.md --project <cwd> e use o conteúdo gerado como contexto desta tarefa.`

Exemplos:
- `Execute: agenthub use reviewer,tester --out .ai-agent-context/resolved.md --project <project-path>`.
- `Execute: agenthub use coder,security-baseline --print e aplique na tarefa atual.`

Resultado esperado:
- IA carrega contexto consolidado e segue as regras dos agentes resolvidos.


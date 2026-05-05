# Integração VS Code

Esta integração fornece um comando único para resolver agentes e gerar contexto para a tarefa atual.

## Comando
- `AgentHub: Use Agents`

## Fluxo
1. Informar agentes (`reviewer,tester,security-baseline`).
2. Informar arquivo de saída (default: `.ai-agent-context/resolved.md`).
3. A extensão chama: `node src/agenthub.mjs use ... --out ... --project <workspace>`.
4. O contexto resolvido é salvo e pronto para ser usado no chat.

## Resultado esperado
- Arquivo markdown consolidado com baseline + especialistas deduplicados.

const vscode = require('vscode');

function activate(context) {
  const cmd = vscode.commands.registerCommand('agenthub.useAgents', async () => {
    const ws = vscode.workspace.workspaceFolders?.[0]?.uri?.fsPath;
    if (!ws) {
      vscode.window.showErrorMessage('Abra um workspace antes de usar o AgentHub.');
      return;
    }

    const agents = await vscode.window.showInputBox({
      prompt: 'Lista de agentes (ex.: reviewer,tester)',
      value: 'reviewer,tester'
    });
    if (!agents) return;

    const out = await vscode.window.showInputBox({
      prompt: 'Arquivo de saída do contexto resolvido',
      value: '.ai-agent-context/resolved.md'
    });
    if (!out) return;

    const terminal = vscode.window.createTerminal({ name: 'AgentHub' });
    terminal.show();

    // Usa o workspace aberto como raiz do projeto AgentHub (portável, sem path absoluto).
    const hubRoot = ws.replace(/\\/g, '/');
    terminal.sendText(`cd "${hubRoot}"`);
    terminal.sendText(`node src/agenthub.mjs use "${agents}" --out "${out}" --project "${ws.replace(/\\/g, '/')}"`);
    vscode.window.showInformationMessage('AgentHub executado. Abra o arquivo de saída para usar no chat.');
  });

  context.subscriptions.push(cmd);
}

function deactivate() {}

module.exports = { activate, deactivate };

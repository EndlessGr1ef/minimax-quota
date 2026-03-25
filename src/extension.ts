import * as vscode from 'vscode';
import { getApiKey, setApiKey, clearApiKey } from './config';
import { fetchAllUsage, ApiError } from './api';
import { 
  calculateStatus, 
  getErrorStatus, 
  getNoKeyStatus, 
  updateStatusBar 
} from './status';

const COMMAND_SET_API_KEY = 'minimaxTokenMonitor.setApiKey';
const COMMAND_CLEAR_API_KEY = 'minimaxTokenMonitor.clearApiKey';

let statusBarItem: vscode.StatusBarItem | undefined;
let refreshInterval: NodeJS.Timeout | undefined;
const REFRESH_INTERVAL_MS = 300000;

async function updateTokenStatus(context: vscode.ExtensionContext): Promise<void> {
  if (!statusBarItem) {
    return;
  }
  
  try {
    const apiKey = await getApiKey(context.secrets);
    
    if (!apiKey) {
      updateStatusBar(statusBarItem, getNoKeyStatus());
      return;
    }
    
    const usage = await fetchAllUsage(apiKey);
    const status = calculateStatus(usage);
    updateStatusBar(statusBarItem, status);
    
  } catch (error) {
    const errorMessage = error instanceof ApiError 
      ? error.message 
      : error instanceof Error 
        ? error.message 
        : 'Unknown error';
    
    updateStatusBar(statusBarItem, getErrorStatus(errorMessage));
  }
}

function startRefreshTimer(context: vscode.ExtensionContext): void {
  updateTokenStatus(context);
  
  refreshInterval = setInterval(() => {
    updateTokenStatus(context);
  }, REFRESH_INTERVAL_MS);
  
  context.subscriptions.push({
    dispose: () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = undefined;
      }
    }
  });
}

export function activate(context: vscode.ExtensionContext): void {
  statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  statusBarItem.text = '$(key)';
  statusBarItem.tooltip = 'Click to set MiniMax API Key';
  statusBarItem.command = COMMAND_SET_API_KEY;
  statusBarItem.show();
  
  context.subscriptions.push(statusBarItem);
  
  const disposable = vscode.commands.registerCommand(COMMAND_SET_API_KEY, async () => {
    const apiKey = await vscode.window.showInputBox({
      prompt: 'Enter your MiniMax API Key',
      password: true,
      ignoreFocusOut: true
    });
    
    if (apiKey && apiKey.trim()) {
      await setApiKey(context.secrets, apiKey.trim());
      updateTokenStatus(context);
    }
  });
  
  context.subscriptions.push(disposable);
  
  const clearDisposable = vscode.commands.registerCommand(COMMAND_CLEAR_API_KEY, async () => {
    await clearApiKey(context.secrets);
    updateTokenStatus(context);
  });
  
  context.subscriptions.push(clearDisposable);
  
  startRefreshTimer(context);
  
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('minimax')) {
        updateTokenStatus(context);
      }
    })
  );
}

export function deactivate(): void {
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = undefined;
  }
}

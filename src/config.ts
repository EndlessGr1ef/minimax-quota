import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const CONFIG_KEY = 'minimax';
const API_KEY_CONFIG = 'tokenPlanApiKey';

function getClaudeCodeSettings(): string | undefined {
  const settingsPath = path.join(os.homedir(), '.claude', 'settings.json');
  try {
    if (fs.existsSync(settingsPath)) {
      const content = fs.readFileSync(settingsPath, 'utf-8');
      const settings = JSON.parse(content);
      if (settings.env?.ANTHROPIC_AUTH_TOKEN) {
        return settings.env.ANTHROPIC_AUTH_TOKEN;
      }
    }
  } catch (error) {
    // Ignore errors, fallback to other methods
  }
  return undefined;
}

export async function getApiKey(secrets: vscode.SecretStorage): Promise<string | undefined> {
  const config = vscode.workspace.getConfiguration(CONFIG_KEY);
  const settingsKey = config.get<string>(API_KEY_CONFIG);
  
  if (settingsKey) {
    return settingsKey;
  }
  
  const secretKey = await secrets.get('minimax-token-plan-api-key');
  if (secretKey) {
    return secretKey;
  }
  
  return getClaudeCodeSettings();
}

export async function setApiKey(secrets: vscode.SecretStorage, apiKey: string): Promise<void> {
  const config = vscode.workspace.getConfiguration(CONFIG_KEY);
  await config.update(API_KEY_CONFIG, apiKey, vscode.ConfigurationTarget.Global);
}

export async function clearApiKey(secrets: vscode.SecretStorage): Promise<void> {
  const config = vscode.workspace.getConfiguration(CONFIG_KEY);
  await config.update(API_KEY_CONFIG, undefined, vscode.ConfigurationTarget.Global);
}

export function getConfiguration() {
  return vscode.workspace.getConfiguration(CONFIG_KEY);
}

export interface Thresholds {
  green: number;
  yellow: number;
}

export function getThresholds(): Thresholds {
  const config = vscode.workspace.getConfiguration(CONFIG_KEY);
  return {
    green: config.get<number>('thresholdGreen') ?? 50,
    yellow: config.get<number>('thresholdYellow') ?? 20
  };
}

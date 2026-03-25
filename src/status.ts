import * as vscode from 'vscode';
import { AllUsage, StatusInfo, StatusColor, TokenUsage } from './types';
import { getThresholds } from './config';

const EMOJI_GREEN = '🟢';
const EMOJI_YELLOW = '🟡';
const EMOJI_RED = '🔴';

const MODEL_ICONS: Record<string, string> = {
  'MiniMax-M': '🟠',
  'speech': '🔊',
  'Hailuo': '🎬',
  'music': '🎵',
  'image': '🖼️'
};

function getModelIcon(modelName: string): string {
  for (const [key, icon] of Object.entries(MODEL_ICONS)) {
    if (modelName.includes(key)) {
      return icon;
    }
  }
  return '📦';
}

function formatModelName(modelName: string): string {
  return modelName;
}

function getStatusColor(percentage: number): StatusColor {
  const thresholds = getThresholds();
  if (percentage > thresholds.green) return 'green';
  if (percentage > thresholds.yellow) return 'yellow';
  return 'red';
}

function getEmoji(color: StatusColor): string {
  switch (color) {
    case 'green': return EMOJI_GREEN;
    case 'yellow': return EMOJI_YELLOW;
    case 'red': return EMOJI_RED;
  }
}

function formatRemainsTime(ms: number): string {
  if (ms <= 0) return '';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return ` (${days}d)`;
  }
  if (hours > 0) {
    return ` (${hours}h ${minutes}m)`;
  }
  if (minutes > 0) {
    return ` (${minutes}m)`;
  }
  return '';
}

function formatModelLine(usage: TokenUsage): string {
  const icon = getModelIcon(usage.modelName);
  const name = formatModelName(usage.modelName);
  const timeStr = usage.remainsTime ? formatRemainsTime(usage.remainsTime) : '';
  return `${icon} ${name}: ${usage.remaining}/${usage.total}${timeStr}`;
}

export function formatUsageTooltip(usage: AllUsage): string {
  const lines: string[] = [];
  
  for (const model of usage.allModels) {
    lines.push(formatModelLine(model));
  }
  
  lines.push('');
  lines.push('Click to change API Key');
  
  return lines.join('\n');
}

function extractShortModelName(modelName: string): string {
  return modelName;
}

export function calculateStatus(usage: AllUsage): StatusInfo {
  const { textModel } = usage;
  const color = getStatusColor(textModel.percentage);
  const emoji = getEmoji(color);
  const shortName = extractShortModelName(textModel.modelName);
  
  return {
    text: `${emoji} ${shortName} ${textModel.percentage.toFixed(0)}%`,
    color,
    tooltip: formatUsageTooltip(usage)
  };
}

export function getErrorStatus(error: string): StatusInfo {
  let color: StatusColor = 'red';
  let tooltip: string;
  
  if (error.includes('API Key') || error.includes('401') || error.includes('403')) {
    tooltip = 'Invalid API Key';
  } else if (error.includes('timeout') || error.includes('Network')) {
    color = 'yellow';
    tooltip = 'Network error - click to retry';
  } else if (error.includes('Rate limited') || error.includes('429')) {
    color = 'yellow';
    tooltip = 'Rate limited - click to retry';
  } else if (error.includes('No data') || error.includes('not found')) {
    color = 'yellow';
    tooltip = 'No data available';
  } else {
    tooltip = `Error: ${error}`;
  }
  
  return {
    text: `⚠️`,
    color,
    tooltip
  };
}

export function getNoKeyStatus(): StatusInfo {
  return {
    text: '$(key)',
    color: 'red',
    tooltip: 'Click to set MiniMax API Key'
  };
}

export function updateStatusBar(
  statusBarItem: vscode.StatusBarItem,
  status: StatusInfo
): void {
  statusBarItem.text = status.text;
  statusBarItem.tooltip = status.tooltip;
  statusBarItem.show();
}

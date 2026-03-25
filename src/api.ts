import * as https from 'https';
import { CodingPlanRemainsResponse, AllUsage, TokenUsage } from './types';

const API_URL = 'www.minimaxi.com';
const API_PATH = '/v1/api/openplatform/coding_plan/remains';

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public isRetryable: boolean = true
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function parseModelEntry(entry: { model_name: string; current_interval_total_count: number; current_interval_usage_count: number; remains_time?: number }): TokenUsage | undefined {
  if (entry.current_interval_total_count === 0 && entry.current_interval_usage_count === 0) {
    return undefined;
  }
  return {
    remaining: entry.current_interval_usage_count,
    total: entry.current_interval_total_count,
    percentage: entry.current_interval_total_count > 0
      ? (entry.current_interval_usage_count / entry.current_interval_total_count) * 100
      : 0,
    modelName: entry.model_name,
    remainsTime: entry.remains_time
  };
}

export async function fetchAllUsage(apiKey: string): Promise<AllUsage> {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: API_URL,
      path: API_PATH,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          if (res.statusCode === 401 || res.statusCode === 403) {
            reject(new ApiError('Invalid API Key', res.statusCode, false));
            return;
          }
          
          if (res.statusCode === 429) {
            reject(new ApiError('Rate limited', res.statusCode, true));
            return;
          }
          
          if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
            reject(new ApiError(`HTTP ${res.statusCode || 'Unknown'}`, res.statusCode, true));
            return;
          }
          
          const response: CodingPlanRemainsResponse = JSON.parse(data);
          
          if (response.base_resp.status_code !== 0) {
            reject(new ApiError(response.base_resp.status_msg, undefined, false));
            return;
          }
          
          const textModelEntry = response.model_remains.find(m => m.model_name.startsWith('MiniMax-M'));
          
          if (!textModelEntry) {
            reject(new ApiError('No MiniMax-M* model found in response', undefined, false));
            return;
          }
          
          const allModels: TokenUsage[] = [];
          
          for (const entry of response.model_remains) {
            if (entry.current_interval_total_count > 0) {
              allModels.push({
                remaining: entry.current_interval_usage_count,
                total: entry.current_interval_total_count,
                percentage: entry.current_interval_total_count > 0
                  ? (entry.current_interval_usage_count / entry.current_interval_total_count) * 100
                  : 0,
                modelName: entry.model_name,
                remainsTime: entry.remains_time
              });
            }
          }
          
          const result: AllUsage = {
            textModel: {
              remaining: textModelEntry.current_interval_usage_count,
              total: textModelEntry.current_interval_total_count,
              percentage: textModelEntry.current_interval_total_count > 0
                ? (textModelEntry.current_interval_usage_count / textModelEntry.current_interval_total_count) * 100
                : 0,
              modelName: textModelEntry.model_name,
              remainsTime: textModelEntry.remains_time
            },
            allModels
          };
          
          resolve(result);
          
        } catch (error) {
          reject(new ApiError(`Parse error: ${error}`, undefined, false));
        }
      });
    });
    
    req.on('error', (error) => {
      reject(new ApiError(`Network error: ${error.message}`, undefined, true));
    });
    
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new ApiError('Request timeout', undefined, true));
    });
    
    req.end();
  });
}

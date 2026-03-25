export interface ModelRemain {
  start_time: number;
  end_time: number;
  remains_time: number;
  current_interval_total_count: number;
  current_interval_usage_count: number;
  model_name: string;
  current_weekly_total_count: number;
  current_weekly_usage_count: number;
  weekly_start_time: number;
  weekly_end_time: number;
  weekly_remains_time: number;
}

export interface CodingPlanRemainsResponse {
  model_remains: ModelRemain[];
  base_resp: {
    status_code: number;
    status_msg: string;
  };
}

export interface TokenUsage {
  remaining: number;
  total: number;
  percentage: number;
  modelName: string;
  remainsTime?: number;
}

export interface AllUsage {
  textModel: TokenUsage;
  allModels: TokenUsage[];
}

export type StatusColor = 'green' | 'yellow' | 'red';

export interface StatusInfo {
  text: string;
  color: StatusColor;
  tooltip: string;
}

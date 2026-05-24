export interface MetricValue {
  slug: string;
  value: unknown;
  note: string;
}

export interface SchemaItem {
  slug: string;
  label: string;
  category: string;
  type: "group" | "parameter";
  uiType?: "number" | "boolean" | "string" | "scale" | "time";
  value: any;
  scaleLabels?: Record<string, string>;
}

export interface IParamDefinition {
  slug: string;
  name: string;
  category: string;
  type: "group" | "parameter";
  dataType?: "number" | "boolean" | "string" | "scale" | "time";
  aiContext?: string;
  scaleLabels?: Record<string, string>;
  isActive: boolean;
}

export interface IUser {
  userId?: string;
  role?: string;
  name?: string;
  picture?: string;
  email?: string;
  healthPermissions?: {
    ifFitnessConnected?: boolean;
    grantedScopes?: string[];
  };
}

export interface IDailyLog {
  userId: string;
  date: string;
  metrics: MetricValue[];
  summary?: string;
}

export interface ApiResponse<T = unknown> {
  success?: boolean;
  message?: string;
  error?: string;
  data?: T;
}

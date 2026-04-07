export const USER_ROLES = ['ADMIN', 'MANAGER', 'ANALYST'];

export const PREDICTION_TYPES = ['DEMAND', 'PRICING', 'INVENTORY', 'PROFIT'];

export const ALERT_SEVERITIES = ['LOW', 'MEDIUM', 'HIGH'];

export const ALERT_TYPES = ['LOW_STOCK', 'EXPIRY', 'DEMAND_SPIKE', 'PRICE_OPPORTUNITY', 'ANOMALY'];

export const JOB_TYPES = ['dataset_generation', 'analytics_trends', 'alerts_scan'];

export const JOB_STATUSES = ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'];

export const MESSAGE_ROLES = ['USER', 'ASSISTANT', 'SYSTEM'];

export const DEFAULT_SETTINGS = {
  lowStockThreshold: 12,
  expiryWarningDays: 7,
  demandSpikeMultiplier: 1.3,
  maxDiscount: 0.3,
  minMargin: 0.12,
  analyticsWindowDays: 30
};

export const AI_ERROR_CODE = 'AI_SERVICE_ERROR';

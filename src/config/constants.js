export const RISK_LEVELS = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH'
};

export const DEFAULT_POLICY = {
  maxStaleDocsForMedium: 1,
  maxStaleDocsForHigh: 2,
  blockReleaseOnHigh: true,
  cacheTtlSeconds: 300
};

export const CACHE_PREFIX = {
  REPORT: 'drift:report:',
  POLICY: 'drift:policy:',
  PAGE_LINKS: 'drift:page-links:'
};

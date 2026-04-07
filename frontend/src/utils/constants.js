export const navigation = [
  { key: 'dashboard', path: '/', label: 'Dashboard', description: 'Workspace overview' },
  { key: 'products', path: '/products', label: 'Products', description: 'Catalog and stock control' },
  { key: 'demand', path: '/demand', label: 'Demand', description: 'Forecast upcoming demand' },
  { key: 'pricing', path: '/pricing', label: 'Pricing', description: 'Optimize margins and price moves' },
  { key: 'inventory', path: '/inventory', label: 'Inventory', description: 'Track stock health and expiry' },
  { key: 'profit', path: '/profit', label: 'Profit', description: 'Compare profit scenarios' },
  { key: 'alerts', path: '/alerts', label: 'Alerts', description: 'Prioritize exceptions and risks' },
  { key: 'datasets', path: '/datasets', label: 'Datasets', description: 'Manage and validate training rows' },
  { key: 'settings', path: '/settings', label: 'Settings', description: 'Manage workspace thresholds' }
];

export const featureModules = navigation.filter((item) => ['demand', 'pricing', 'inventory', 'profit', 'alerts'].includes(item.key));

export const featureInsights = {
  dashboard: {
    eyebrow: 'Executive View',
    title: 'See what needs attention first.',
    description: 'Track demand posture, margin health, and live operational risk from one workspace.',
    bullets: ['Watch revenue, margin, and unread alert posture', 'Use async analytics jobs for deeper trend scans', 'Jump from alerts into the feature that needs action']
  },
  demand: {
    eyebrow: 'Demand Intelligence',
    title: 'Forecast the next demand window.',
    description: 'Blend recent sell-through with events and market pressure to estimate what happens next.',
    bullets: ['Run short-horizon forecasts for tactical decisions', 'Use event-aware demand projections for campaigns', 'Compare stored model runs to build confidence']
  },
  pricing: {
    eyebrow: 'Pricing Studio',
    title: 'Balance margin against volume.',
    description: 'Adjust price strategy against margin floors and competitor anchors without leaving the workflow.',
    bullets: ['Switch objectives between profit, revenue, and clearance', 'Review stored pricing runs over time', 'Turn pricing opportunities into immediate action']
  },
  inventory: {
    eyebrow: 'Inventory Control',
    title: 'Stay ahead of stock and expiry risk.',
    description: 'Identify reorder pressure, stockouts, and short-dated inventory in a single operating view.',
    bullets: ['Scan cross-category stock health quickly', 'Surface urgent expiry risks before revenue is lost', 'Use AI guidance to prioritize reorder actions']
  },
  profit: {
    eyebrow: 'Scenario Planning',
    title: 'Find the strongest price band.',
    description: 'Compare projected revenue, units, and profit before making margin-sensitive changes.',
    bullets: ['Test custom candidate price ladders', 'Review projected profit shifts immediately', 'Use scenario outputs to support approvals']
  },
  alerts: {
    eyebrow: 'Ops Signals',
    title: 'Triage what deserves action now.',
    description: 'Group high-signal exceptions into a focused queue so the team can move quickly.',
    bullets: ['Filter alerts by severity and state', 'Trigger manual scans when conditions change', 'Track unread items as a live ops backlog']
  },
  products: {
    eyebrow: 'Catalog Workspace',
    title: 'Keep the product base clean.',
    description: 'Maintain product, stock, and expiry details without leaving the operating console.',
    bullets: ['Create and edit products quickly', 'Keep stock snapshots aligned with movements', 'Maintain consistent pricing and region data']
  },
  datasets: {
    eyebrow: 'Data Lab',
    title: 'Curate retail data that is ready for AI.',
    description: 'Add, validate, and review dataset rows directly inside the workspace before using them downstream.',
    bullets: ['Add rows with pricing, stock, sales, and event context', 'Confirm records that are ready for validation', 'Review AI-generated dataset quality insights']
  },
  settings: {
    eyebrow: 'Workspace Controls',
    title: 'Tune the system to your business.',
    description: 'Adjust default thresholds that shape analytics, alerting, and optimization behavior.',
    bullets: ['Update stock and expiry thresholds', 'Align margin limits with current strategy', 'Keep the workspace calibrated without backend changes']
  }
};

export const getNavigationItem = (pathname) =>
  navigation.find((item) => (item.path === '/' ? pathname === '/' : pathname === item.path || pathname.startsWith(`${item.path}/`))) || navigation[0];

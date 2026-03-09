/**
 * Intent routing + entity extraction for merchandising agent.
 * Maps free-text user input to capabilities.
 */

export type MerchIntent =
  | 'account_health'
  | 'account_product_dropoff'
  | 'inventory'
  | 'add_to_clearance'
  | 'revenue_rescue'
  | 'catalog_health'
  | 'strategic_insights'
  | 'merch_ops'
  | 'seo_content'
  | 'store_performance'
  | 'fallback';

export interface ExtractedEntities {
  accountName?: string;
  productName?: string;
  discountPercent?: number;
}

const ACCOUNT_HEALTH_PHRASES = [
  'accounts at risk',
  'accounts dropping off',
  'accounts falling behind',
  'customers not ordering',
  'which accounts',
  'at risk',
  'stopping to buy',
  'churn',
];

const INVENTORY_PHRASES = [
  'dead stock',
  'slow moving',
  'inventory not selling',
  'not selling',
  'slow-moving',
];

const REVENUE_RESCUE_PHRASES = [
  'create promotion',
  'create 10% promotion',
  'win back',
  'win-back',
  'discount',
  'campaign',
];

const CATALOG_PHRASES = [
  'catalog health',
  'products not ready',
  'catalog readiness',
  'fix attributes',
];

const STRATEGIC_PHRASES = [
  'low selling',
  'low-selling',
  'suggest bundles',
  'bundle',
  'boost in search',
  'boost these',
];

const MERCH_OPS_PHRASES = [
  'create category',
  'update price',
  'bulk update',
  'update category',
  'create bundle',
  'bulk price',
  'assign buyer group',
];

const SEO_PHRASES = [
  'generate seo',
  'seo',
  'write description',
  'description',
];

const STORE_PERF_PHRASES = [
  'store performing',
  'how is my store',
  'performance',
  'summarize',
];

function normalize(s: string): string {
  return s.trim().toLowerCase();
}

function matchesAny(text: string, phrases: string[]): boolean {
  const n = normalize(text);
  return phrases.some((p) => n.includes(p.toLowerCase()));
}

/** Extract account name: "what is Acme stopping to buy" → Acme */
function extractAccountName(text: string): string | undefined {
  const m = text.match(/(?:what is|for)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)\s+stop/i);
  if (m) return m[1].trim();
  const known = ['Acme Corp', 'Beta Industrial', 'Gamma Supplies'];
  const t = text.toLowerCase();
  for (const a of known) {
    if (t.includes(a.toLowerCase())) return a;
  }
  return undefined;
}

/** Extract product name from text */
function extractProductName(text: string): string | undefined {
  const m = text.match(/(?:product|item)\s+([A-Za-z0-9\s\-]+)/i);
  return m ? m[1].trim() : undefined;
}

/** Extract discount %: "10%", "create 10% promotion" */
function extractDiscountPercent(text: string): number | undefined {
  const m = text.match(/(\d+)\s*%/);
  return m ? Math.min(100, Math.max(1, parseInt(m[1], 10))) : undefined;
}

export function extractEntities(text: string): ExtractedEntities {
  return {
    accountName: extractAccountName(text),
    productName: extractProductName(text),
    discountPercent: extractDiscountPercent(text),
  };
}

export function routeUserIntent(inputText: string): { intent: MerchIntent; entities: ExtractedEntities } {
  const entities = extractEntities(inputText);
  const t = normalize(inputText);

  if (
    (t.includes('what') && t.includes('stopping')) ||
    (t.includes('stopped') && t.includes('buy')) ||
    (entities.accountName && (t.includes('stop') || t.includes('buy')))
  ) {
    return { intent: 'account_product_dropoff', entities };
  }

  if (matchesAny(t, ACCOUNT_HEALTH_PHRASES)) {
    return { intent: 'account_health', entities };
  }

  if (matchesAny(t, ['add to clearance', 'add these to clearance', 'move to clearance'])) {
    return { intent: 'add_to_clearance', entities };
  }

  if (matchesAny(t, INVENTORY_PHRASES)) {
    return { intent: 'inventory', entities };
  }

  if (matchesAny(t, REVENUE_RESCUE_PHRASES)) {
    return { intent: 'revenue_rescue', entities };
  }

  if (matchesAny(t, CATALOG_PHRASES)) {
    return { intent: 'catalog_health', entities };
  }

  if (matchesAny(t, STRATEGIC_PHRASES)) {
    return { intent: 'strategic_insights', entities };
  }

  if (matchesAny(t, MERCH_OPS_PHRASES)) {
    return { intent: 'merch_ops', entities };
  }

  if (matchesAny(t, SEO_PHRASES)) {
    return { intent: 'seo_content', entities };
  }

  if (matchesAny(t, STORE_PERF_PHRASES)) {
    return { intent: 'store_performance', entities };
  }

  return { intent: 'fallback', entities };
}

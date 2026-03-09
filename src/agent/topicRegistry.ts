/**
 * Topic map for Merchant Agent (Release 264).
 * Each topic: user intents, required entities/slots, tool/action definitions, safety rules.
 */

export type ActionId =
  | 'Draft_Targeted_Promotion'
  | 'Update_Product_Category'
  | 'Apply_Search_Rules'
  | 'Create_Update_Category'
  | 'Create_Update_Bundle'
  | 'Update_Standard_Price'
  | 'Bulk_Update_PriceBooks_BuyerGroups'
  | 'Generate_SEO_Content'
  | 'Get_SEO_Scores'

export type PermissionLevel = 'standard' | 'elevated'

export interface ActionDef {
  id: ActionId
  label: string
  /** Requires preview + confirmation before execution */
  requiresConfirmation: boolean
  permission: PermissionLevel
  /** Human-readable description for audit */
  description: string
}

export interface TopicDef {
  id: string
  label: string
  /** Example user intents/phrases */
  intents: string[]
  /** Required entities/slots for actions under this topic */
  slots: string[]
  actions: ActionDef[]
  /** Safety: e.g. "No auto-activate promotions", "Pricing requires elevated permission" */
  safetyRules: string[]
}

const ACCOUNT_HEALTH_ACTIONS: ActionDef[] = [
  {
    id: 'Draft_Targeted_Promotion',
    label: 'Draft targeted promotion',
    requiresConfirmation: true,
    permission: 'standard',
    description: 'Create a promotion draft (account or buyer group); does not auto-activate.',
  },
]

const INVENTORY_ACTIONS: ActionDef[] = [
  {
    id: 'Update_Product_Category',
    label: 'Update product category',
    requiresConfirmation: true,
    permission: 'standard',
    description: 'Move SKU(s) to a category (e.g. Clearance).',
  },
]

const CATALOG_HEALTH_ACTIONS: ActionDef[] = [
  {
    id: 'Generate_SEO_Content',
    label: 'Generate SEO content',
    requiresConfirmation: true,
    permission: 'standard',
    description: 'Generate meta titles, descriptions, product descriptions.',
  },
  {
    id: 'Get_SEO_Scores',
    label: 'Get SEO scores',
    requiresConfirmation: false,
    permission: 'standard',
    description: 'Heuristic or service-based SEO scoring.',
  },
]

const STRATEGIC_INSIGHTS_ACTIONS: ActionDef[] = [
  {
    id: 'Apply_Search_Rules',
    label: 'Apply search rules (boost/bury)',
    requiresConfirmation: true,
    permission: 'standard',
    description: 'Boost or bury by query/category/SKU with preview.',
  },
]

const MERCHANDISING_OPS_ACTIONS: ActionDef[] = [
  {
    id: 'Create_Update_Category',
    label: 'Create/update category',
    requiresConfirmation: true,
    permission: 'standard',
    description: 'Create or update category.',
  },
  {
    id: 'Create_Update_Bundle',
    label: 'Create/update bundle',
    requiresConfirmation: true,
    permission: 'standard',
    description: 'Create or update product bundle.',
  },
  {
    id: 'Update_Standard_Price',
    label: 'Update standard price',
    requiresConfirmation: true,
    permission: 'elevated',
    description: 'Update standard price for product(s).',
  },
  {
    id: 'Bulk_Update_PriceBooks_BuyerGroups',
    label: 'Bulk update price books & buyer groups',
    requiresConfirmation: true,
    permission: 'elevated',
    description: 'Bulk update B2B price books and buyer group assignments; permissioned + auditable.',
  },
]

export const V264_TOPICS: TopicDef[] = [
  {
    id: 'account-health',
    label: 'Account Health',
    intents: [
      'Show at-risk accounts',
      'Who has not ordered recently?',
      'Accounts with declining revenue',
      'Draft a win-back promotion for account X',
      'What products did account X stop buying?',
    ],
    slots: ['accountId', 'accountName', 'daysSinceLastOrderThreshold', 'period'],
    actions: ACCOUNT_HEALTH_ACTIONS,
    safetyRules: ['Promotions are draft only; no auto-activate.', 'Recommendations are suggestions only.'],
  },
  {
    id: 'inventory-intelligence',
    label: 'Inventory Intelligence',
    intents: [
      'Find slow-moving or dead stock',
      'Move dead stock to Clearance',
      'Recommend bundles for dead stock',
    ],
    slots: ['sku', 'category', 'inventoryAgeThreshold', 'salesWindowDays'],
    actions: INVENTORY_ACTIONS,
    safetyRules: ['Category moves require confirmation.'],
  },
  {
    id: 'catalog-health',
    label: 'Catalog Health',
    intents: [
      'Active but not ready products',
      'Ready to activate products',
      'Missing B2B technical attributes',
      'Remediation checklist',
      'Generate product descriptions',
    ],
    slots: ['sku', 'missingFields', 'severity'],
    actions: CATALOG_HEALTH_ACTIONS,
    safetyRules: ['Content generation produces drafts for review.'],
  },
  {
    id: 'strategic-insights',
    label: 'Strategic Insights',
    intents: [
      'Low-selling products',
      'Suggested bundles',
      'Zero-results / search optimization',
      'Boost or bury search results',
    ],
    slots: ['query', 'category', 'sku', 'ruleType', 'strength'],
    actions: STRATEGIC_INSIGHTS_ACTIONS,
    safetyRules: ['Search rules require preview + confirmation.'],
  },
  {
    id: 'merchandising-ops',
    label: 'Merchandising Operations',
    intents: [
      'Create or update category',
      'Create or update bundle',
      'Update standard prices',
      'Bulk update price books and buyer groups',
    ],
    slots: ['categoryId', 'bundleId', 'sku', 'price', 'buyerGroupId', 'priceBookId'],
    actions: MERCHANDISING_OPS_ACTIONS,
    safetyRules: ['Pricing actions require elevated permission and confirmation.'],
  },
  {
    id: 'product-seo',
    label: 'Product SEO & Content',
    intents: [
      'Generate meta title and description',
      'Generate product description',
      'Get SEO scores',
    ],
    slots: ['sku', 'contentType'],
    actions: [
      {
        id: 'Generate_SEO_Content',
        label: 'Generate SEO content',
        requiresConfirmation: true,
        permission: 'standard',
        description: 'Generate meta titles, descriptions, product descriptions.',
      },
      {
        id: 'Get_SEO_Scores',
        label: 'Get SEO scores',
        requiresConfirmation: false,
        permission: 'standard',
        description: 'Heuristic or service-based SEO scoring.',
      },
    ],
    safetyRules: ['Generated content is draft for review.'],
  },
]

export function getTopicById(id: string): TopicDef | undefined {
  return V264_TOPICS.find((t) => t.id === id)
}

export function getActionById(actionId: ActionId): ActionDef | undefined {
  for (const topic of V264_TOPICS) {
    const action = topic.actions.find((a) => a.id === actionId)
    if (action) return action
  }
  return undefined
}

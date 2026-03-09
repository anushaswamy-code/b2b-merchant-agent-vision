/**
 * Data contracts for Merchant Agent (Release 264).
 * All responses cite which signals/fields were used.
 */

// ---- Account Health ----

export interface AccountRiskRecord {
  accountId: string
  accountName: string
  daysSinceLastOrder: number
  yoyRevenueChangePct: number
  riskReason: string
  confidence: 'high' | 'medium' | 'low'
  /** Signals used to compute this record (no black box) */
  signalsUsed: string[]
}

export interface AccountChurnBreakdown {
  accountId: string
  accountName?: string
  stoppedCategories: { categoryId: string; categoryName: string }[]
  stoppedProducts: { sku: string; productName?: string }[]
  signalsUsed: string[]
}

// ---- Inventory Intelligence ----

export interface InventoryRiskSku {
  sku: string
  productName?: string
  inventoryAgeDays: number
  qtyOnHand: number
  salesLast90Days: number
  riskReason: string
  signalsUsed: string[]
}

// ---- Catalog Health ----

export interface CatalogHealthIssue {
  sku: string
  productName?: string
  missingFields: string[]
  severity: 'high' | 'medium' | 'low'
  suggestedFix?: string
  signalsUsed: string[]
}

// ---- Promotions (draft only) ----

export type PromotionDraftTargetType = 'account' | 'buyerGroup'

export interface PromotionDraft {
  id?: string
  targetType: PromotionDraftTargetType
  targetId: string
  targetName?: string
  discountPct: number
  startDate: string
  endDate: string
  couponCode?: string
  /** e.g. exclude contract items, min order value */
  constraints?: { key: string; value: string }[]
  status: 'draft'
  signalsUsed: string[]
}

// ---- Search rules ----

export type SearchRuleType = 'boost' | 'bury'
export type SearchRuleTarget = 'query' | 'category' | 'sku'

export interface SearchRuleDraft {
  id?: string
  ruleType: SearchRuleType
  target: SearchRuleTarget
  targetValue: string
  strength: number
  status: 'draft'
  signalsUsed: string[]
}

// ---- Win-back recommendation ----

export interface WinBackRecommendation {
  accountId: string
  accountName?: string
  suggestedDiscountPct: number
  reasoning: string
  signalsUsed: string[]
}

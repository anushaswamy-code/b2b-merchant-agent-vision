/**
 * Account Health Monitor (P0): at-risk accounts, churn breakdown, win-back recommendation, Draft_Targeted_Promotion.
 */

import type { AccountRiskRecord, AccountChurnBreakdown, WinBackRecommendation, PromotionDraft } from '../schemas'
import { appendAudit } from '../auditLog'
import { track } from '../metrics'

const DEFAULT_DAYS_THRESHOLD = 30
const DEFAULT_PERIOD = '90d'

// Mock data for demo (replace with API when available)
const MOCK_AT_RISK: AccountRiskRecord[] = [
  {
    accountId: 'ACC-001',
    accountName: 'Acme Industrial',
    daysSinceLastOrder: 45,
    yoyRevenueChangePct: -22,
    riskReason: 'No order in 45 days; YoY revenue down 22%.',
    confidence: 'high',
    signalsUsed: ['Days_Since_Last_Order', 'YoY_Revenue_Change'],
  },
  {
    accountId: 'ACC-002',
    accountName: 'Global Parts Co',
    daysSinceLastOrder: 38,
    yoyRevenueChangePct: -15,
    riskReason: 'Order volume decline vs prior period.',
    confidence: 'medium',
    signalsUsed: ['Days_Since_Last_Order', 'Order_Volume_Change'],
  },
]

const MOCK_CHURN: Record<string, AccountChurnBreakdown> = {
  'ACC-001': {
    accountId: 'ACC-001',
    accountName: 'Acme Industrial',
    stoppedCategories: [
      { categoryId: 'cat-1', categoryName: 'Power Tools' },
      { categoryId: 'cat-2', categoryName: 'Consumables' },
    ],
    stoppedProducts: [
      { sku: 'SKU-PT100', productName: 'Drill Pro 100' },
      { sku: 'SKU-C50', productName: 'Consumable Pack 50' },
    ],
    signalsUsed: ['Order_Line_History', 'Category_Purchase_History'],
  },
}

export interface GetAtRiskAccountsParams {
  daysSinceLastOrderThreshold?: number
  period?: string
}

export function getAtRiskAccounts(params: GetAtRiskAccountsParams = {}): AccountRiskRecord[] {
  const threshold = params.daysSinceLastOrderThreshold ?? DEFAULT_DAYS_THRESHOLD
  const period = params.period ?? DEFAULT_PERIOD
  const filtered = MOCK_AT_RISK.filter((r) => r.daysSinceLastOrder >= threshold)
  track({ type: 'insight_generated', topicId: 'account-health', count: filtered.length })
  return filtered.map((r) => ({ ...r, signalsUsed: [...r.signalsUsed, `Period: ${period}`, `Threshold: ${threshold}d`] }))
}

export function getAccountChurnBreakdown(accountId: string): AccountChurnBreakdown | null {
  const breakdown = MOCK_CHURN[accountId] ?? null
  if (breakdown) track({ type: 'insight_generated', topicId: 'account-health', count: 1 })
  return breakdown
}

export function getWinBackRecommendation(accountId: string): WinBackRecommendation | null {
  const account = MOCK_AT_RISK.find((a) => a.accountId === accountId)
  if (!account) return null
  const suggestedDiscountPct = account.yoyRevenueChangePct < -20 ? 15 : 10
  track({ type: 'recommendation_shown', topicId: 'account-health' })
  return {
    accountId: account.accountId,
    accountName: account.accountName,
    suggestedDiscountPct,
    reasoning: `Account has not ordered in ${account.daysSinceLastOrder} days with YoY revenue down ${account.yoyRevenueChangePct}%. A ${suggestedDiscountPct}% win-back offer may re-engage.`,
    signalsUsed: account.signalsUsed,
  }
}

export interface DraftTargetedPromotionParams {
  targetType: 'account' | 'buyerGroup'
  targetId: string
  targetName?: string
  discountPct: number
  durationDays: number
  couponCode?: string
  constraints?: { key: string; value: string }[]
}

/** Builds a promotion draft for preview (does not persist). */
export function buildPromotionDraft(params: DraftTargetedPromotionParams): PromotionDraft {
  const start = new Date()
  const end = new Date()
  end.setDate(end.getDate() + params.durationDays)
  const draft: PromotionDraft = {
    targetType: params.targetType,
    targetId: params.targetId,
    targetName: params.targetName,
    discountPct: params.discountPct,
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
    couponCode: params.couponCode,
    constraints: params.constraints,
    status: 'draft',
    signalsUsed: ['User_specified_discount', 'Target_type', 'Duration'],
  }
  track({ type: 'action_previewed', actionType: 'Draft_Targeted_Promotion' })
  appendAudit({
    topicId: 'account-health',
    actionId: 'Draft_Targeted_Promotion',
    status: 'previewed',
    summary: `Preview: ${params.targetType} ${params.targetId} — ${params.discountPct}% off, ${params.durationDays}d`,
    after: draft as unknown as Record<string, unknown>,
  })
  return draft
}

/** Creates the promotion draft (persist as draft only; no auto-activate). */
export function createPromotionDraft(draft: PromotionDraft): { success: boolean; draftId?: string; error?: string } {
  track({ type: 'action_confirmed', actionType: 'Draft_Targeted_Promotion' })
  try {
    const draftId = `promo-draft-${Date.now()}`
    appendAudit({
      topicId: 'account-health',
      actionId: 'Draft_Targeted_Promotion',
      status: 'executed_success',
      summary: `Created promotion draft ${draftId} for ${draft.targetType} ${draft.targetId}`,
      after: { ...draft, id: draftId } as unknown as Record<string, unknown>,
    })
    track({ type: 'action_executed_success', actionType: 'Draft_Targeted_Promotion' })
    return { success: true, draftId }
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e)
    appendAudit({
      topicId: 'account-health',
      actionId: 'Draft_Targeted_Promotion',
      status: 'executed_fail',
      summary: `Failed to create promotion draft`,
      reason,
    })
    track({ type: 'action_executed_fail', actionType: 'Draft_Targeted_Promotion', reason })
    return { success: false, error: reason }
  }
}

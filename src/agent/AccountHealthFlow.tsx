/**
 * Account Health Monitor flow: at-risk insight → recommendation → Draft_Targeted_Promotion (preview + confirm).
 * Uses existing ActionDraftCard, ResultCard; keeps UI minimal.
 */

import { useEffect, useState } from 'react'
import {
  MerchantAgentChatMessage,
  ActionDraftCard,
  ResultCard,
} from '../components'
import type { AccountRiskRecord, WinBackRecommendation, PromotionDraft } from './schemas'
import {
  getAtRiskAccounts,
  getWinBackRecommendation,
  buildPromotionDraft,
  createPromotionDraft,
} from './topics/accountHealth'
import { track } from './metrics'

export function AccountHealthFlow() {
  const [atRiskAccounts, setAtRiskAccounts] = useState<AccountRiskRecord[]>([])
  const [recommendation, setRecommendation] = useState<WinBackRecommendation | null>(null)
  const [promotionDraft, setPromotionDraft] = useState<PromotionDraft | null>(null)
  const [draftResult, setDraftResult] = useState<{ draftId: string } | { error: string } | null>(null)

  useEffect(() => {
    const list = getAtRiskAccounts({ daysSinceLastOrderThreshold: 30 })
    setAtRiskAccounts(list)
    track({ type: 'topic_enabled', topicId: 'account-health' })
  }, [])

  const handleSelectAccount = (accountId: string) => {
    setRecommendation(null)
    setPromotionDraft(null)
    setDraftResult(null)
    const rec = getWinBackRecommendation(accountId)
    setRecommendation(rec ?? null)
  }

  const handleBuildDraft = () => {
    if (!recommendation) return
    const account = atRiskAccounts.find((a) => a.accountId === recommendation.accountId)
    const draft = buildPromotionDraft({
      targetType: 'account',
      targetId: recommendation.accountId,
      targetName: account?.accountName ?? recommendation.accountName,
      discountPct: recommendation.suggestedDiscountPct,
      durationDays: 14,
    })
    setPromotionDraft(draft)
  }

  const handleCreateDraft = () => {
    if (!promotionDraft) return
    const result = createPromotionDraft(promotionDraft)
    if (result.success && result.draftId) {
      setDraftResult({ draftId: result.draftId })
    } else {
      setDraftResult({ error: result.error ?? 'Unknown error' })
    }
  }

  const now = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  return (
    <>
      <MerchantAgentChatMessage role="agent" topicBadge="Account Health" showActions>
        Found {atRiskAccounts.length} at-risk account(s) (threshold: 30 days since last order). Signals: Days_Since_Last_Order, YoY_Revenue_Change.
      </MerchantAgentChatMessage>

      {atRiskAccounts.length > 0 && (
        <MerchantAgentChatMessage role="agent">
          <p className="merchant-agent-mb-1">At-risk accounts:</p>
          <ul className="merchant-agent-list">
            {atRiskAccounts.map((a) => (
              <li key={a.accountId}>
                <strong>{a.accountName}</strong> — {a.daysSinceLastOrder}d since last order, YoY revenue {a.yoyRevenueChangePct}%. Risk: {a.riskReason}
                <button
                  type="button"
                  className="merchant-agent-inline-btn"
                  onClick={() => handleSelectAccount(a.accountId)}
                >
                  Draft win-back
                </button>
              </li>
            ))}
          </ul>
        </MerchantAgentChatMessage>
      )}

      {recommendation && !promotionDraft && (
        <MerchantAgentChatMessage role="agent">
          <p><strong>Win-back recommendation for {recommendation.accountName ?? recommendation.accountId}</strong></p>
          <p>{recommendation.reasoning}</p>
          <p>Suggested discount: {recommendation.suggestedDiscountPct}%.</p>
          <button
            type="button"
            className="merchant-agent-btn merchant-agent-btn--brand"
            onClick={handleBuildDraft}
          >
            Create promotion draft (preview)
          </button>
        </MerchantAgentChatMessage>
      )}

      {promotionDraft && !draftResult && (
        <MerchantAgentChatMessage role="agent">
          <ActionDraftCard
            title="Promotion draft (preview)"
            primaryLabel="Create draft"
            secondaryLabel="Edit inputs"
            onPrimary={handleCreateDraft}
            onSecondary={() => setPromotionDraft(null)}
          >
            <dl>
              <dt>Target</dt>
              <dd>{promotionDraft.targetType}: {promotionDraft.targetName ?? promotionDraft.targetId}</dd>
              <dt>Discount</dt>
              <dd>{promotionDraft.discountPct}%</dd>
              <dt>Start / End</dt>
              <dd>{promotionDraft.startDate} — {promotionDraft.endDate}</dd>
              {promotionDraft.couponCode && (
                <>
                  <dt>Coupon</dt>
                  <dd>{promotionDraft.couponCode}</dd>
                </>
              )}
              <dt>Status</dt>
              <dd>{promotionDraft.status} (not activated)</dd>
            </dl>
            <p className="merchant-agent-meta">Signals used: {promotionDraft.signalsUsed.join(', ')}</p>
          </ActionDraftCard>
        </MerchantAgentChatMessage>
      )}

      {draftResult && (
        <MerchantAgentChatMessage role="agent">
          {'draftId' in draftResult ? (
            <ResultCard onView={() => {}}>
              <p>Created promotion draft <strong>{draftResult.draftId}</strong>. It is in draft status and not activated.</p>
            </ResultCard>
          ) : (
            <ResultCard onView={() => {}}>
              <p>Action failed: {draftResult.error}. You can edit and try again.</p>
            </ResultCard>
          )}
          <p className="merchant-agent-mini-audit">Logged action · {now}</p>
        </MerchantAgentChatMessage>
      )}
    </>
  )
}

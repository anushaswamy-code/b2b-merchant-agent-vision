export {
  getMerchantAgentFlags,
  setMerchantAgentFlags,
  isV264TopicsEnabled,
} from './featureFlags'
export type { MerchantAgentFeatureFlags } from './featureFlags'

export * from './schemas'

export {
  V264_TOPICS,
  getTopicById,
  getActionById,
} from './topicRegistry'
export type { TopicDef, ActionDef, ActionId, PermissionLevel } from './topicRegistry'

export { appendAudit, getAuditLog, getAuditByTopic } from './auditLog'
export type { AuditEntry, AuditActionStatus } from './auditLog'

export { track, getQueuedMetrics, clearQueuedMetrics } from './metrics'
export type { MetricEvent } from './metrics'

export {
  getAtRiskAccounts,
  getAccountChurnBreakdown,
  getWinBackRecommendation,
  buildPromotionDraft,
  createPromotionDraft,
} from './topics/accountHealth'
export type { GetAtRiskAccountsParams, DraftTargetedPromotionParams } from './topics/accountHealth'

export { AccountHealthFlow } from './AccountHealthFlow'

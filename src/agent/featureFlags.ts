/**
 * Feature flags for Merchant Agent (Release 264 MVP).
 * All v264 topics and actions are gated by merchantAgent.v264Topics.
 */

export interface MerchantAgentFeatureFlags {
  /** When true, show v264 topic set (Account Health, Inventory Intelligence, etc.) and new actions. */
  v264Topics: boolean
}

const defaultFlags: MerchantAgentFeatureFlags = {
  v264Topics: import.meta.env.VITE_MERCHANT_AGENT_V264_TOPICS === 'true',
}

let flags: MerchantAgentFeatureFlags = { ...defaultFlags }

export function getMerchantAgentFlags(): MerchantAgentFeatureFlags {
  return { ...flags }
}

export function setMerchantAgentFlags(next: Partial<MerchantAgentFeatureFlags>): void {
  flags = { ...flags, ...next }
}

export function isV264TopicsEnabled(): boolean {
  return getMerchantAgentFlags().v264Topics
}

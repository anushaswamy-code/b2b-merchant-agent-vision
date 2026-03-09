/**
 * Success metrics instrumentation for Merchant Agent (Release 264).
 * Events: topic_enabled, insight_generated, recommendation_shown, action_previewed/confirmed/executed.
 */

import type { ActionId } from './topicRegistry'

export type MetricEvent =
  | { type: 'topic_enabled'; topicId: string }
  | { type: 'insight_generated'; topicId: string; count: number }
  | { type: 'recommendation_shown'; topicId: string }
  | { type: 'action_previewed'; actionType: ActionId }
  | { type: 'action_confirmed'; actionType: ActionId }
  | { type: 'action_executed_success'; actionType: ActionId }
  | { type: 'action_executed_fail'; actionType: ActionId; reason?: string }
  | { type: 'time_to_insight'; topicId: string; ms: number }
  | { type: 'time_to_action'; actionType: ActionId; ms: number }

const queue: MetricEvent[] = []

export function track(event: MetricEvent): void {
  queue.push(event)
  if (typeof window !== 'undefined' && (window as unknown as { __merchantAgentOnMetric?: (e: MetricEvent) => void }).__merchantAgentOnMetric) {
    (window as unknown as { __merchantAgentOnMetric: (e: MetricEvent) => void }).__merchantAgentOnMetric(event)
  }
}

export function getQueuedMetrics(): MetricEvent[] {
  return [...queue]
}

export function clearQueuedMetrics(): void {
  queue.length = 0
}

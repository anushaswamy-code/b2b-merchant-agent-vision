/**
 * Audit log for Merchant Agent actions: who, when, what changed, before/after snapshot.
 */

import type { ActionId } from './topicRegistry'

export type AuditActionStatus = 'previewed' | 'confirmed' | 'executed_success' | 'executed_fail'

export interface AuditEntry {
  id: string
  timestamp: string
  userId: string
  actionId: ActionId
  topicId: string
  status: AuditActionStatus
  /** Human-readable summary */
  summary: string
  /** Before snapshot (e.g. previous promotion state) */
  before?: Record<string, unknown>
  /** After snapshot (e.g. draft created) */
  after?: Record<string, unknown>
  /** If status is executed_fail */
  reason?: string
}

const store: AuditEntry[] = []
let idCounter = 0

function nextId(): string {
  idCounter += 1
  return `audit-${Date.now()}-${idCounter}`
}

function getUserId(): string {
  return typeof window !== 'undefined' && (window as unknown as { __merchantAgentUserId?: string }).__merchantAgentUserId != null
    ? (window as unknown as { __merchantAgentUserId: string }).__merchantAgentUserId
    : 'current-user'
}

export function appendAudit(entry: Omit<AuditEntry, 'id' | 'timestamp' | 'userId'>): AuditEntry {
  const full: AuditEntry = {
    ...entry,
    id: nextId(),
    timestamp: new Date().toISOString(),
    userId: getUserId(),
  }
  store.push(full)
  return full
}

export function getAuditLog(limit = 50): AuditEntry[] {
  return [...store].reverse().slice(0, limit)
}

export function getAuditByTopic(topicId: string, limit = 20): AuditEntry[] {
  return getAuditLog(limit).filter((e) => e.topicId === topicId)
}

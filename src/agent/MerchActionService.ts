/**
 * Mock MerchActionService — executes Quick Action mutations and logs audit events.
 * Scoped to agent module only.
 */

export type QuickActionId =
  | 'create_product'
  | 'update_product'
  | 'write_description'
  | 'manage_seo'
  | 'create_category'
  | 'import_products'
  | 'attach_promotion'
  | 'agentic_smart_promotion'
  | 'low_selling'
  | 'fix_attributes'
  | 'alt_text'
  | 'bulk_price'
  | 'add_to_category';

export interface AuditEvent {
  ts: number;
  actionId: QuickActionId;
  status: 'executed_success' | 'executed_fail';
  summary: string;
  payload?: Record<string, unknown>;
}

const auditLog: AuditEvent[] = [];

export function appendAudit(event: Omit<AuditEvent, 'ts'>) {
  auditLog.push({ ...event, ts: Date.now() });
}

export function getAuditLog(): readonly AuditEvent[] {
  return auditLog;
}

export async function executeAction(
  actionId: QuickActionId,
  payload: Record<string, unknown>
): Promise<{ success: boolean; summary?: string; error?: string }> {
  try {
    const summary = `Executed ${actionId} with payload keys: ${Object.keys(payload).join(', ')}`;
    appendAudit({ actionId, status: 'executed_success', summary, payload });
    return { success: true, summary };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    appendAudit({ actionId, status: 'executed_fail', summary: `Failed: ${error}`, payload });
    return { success: false, error };
  }
}

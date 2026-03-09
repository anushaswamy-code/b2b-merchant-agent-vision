import type { ReactNode } from 'react'

export interface ActionDraftCardProps {
  title?: string
  children: ReactNode
  primaryLabel?: string
  secondaryLabel?: string
  onPrimary?: () => void
  onSecondary?: () => void
}

export function ActionDraftCard({
  title = 'Action draft',
  children,
  primaryLabel = 'Apply changes',
  secondaryLabel = 'Edit inputs',
  onPrimary,
  onSecondary,
}: ActionDraftCardProps) {
  return (
    <div className="merchant-agent-record-card" data-type="action">
      <div className="merchant-agent-record-card__header">{title}</div>
      <div className="merchant-agent-record-card__body">
        {children}
        <div className="merchant-agent-record-card__actions">
          {onPrimary && (
            <button type="button" className="merchant-agent-btn merchant-agent-btn--brand" onClick={onPrimary}>
              {primaryLabel}
            </button>
          )}
          {onSecondary && (
            <button type="button" className="merchant-agent-btn merchant-agent-btn--neutral" onClick={onSecondary}>
              {secondaryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

import type { ReactNode } from 'react'

export interface ResultCardProps {
  children: ReactNode
  viewLabel?: string
  onView?: () => void
}

export function ResultCard({ children, viewLabel = 'View', onView }: ResultCardProps) {
  return (
    <div className="merchant-agent-record-card" data-type="result">
      <div className="merchant-agent-record-card__body">
        {children}
        {onView && (
          <div className="merchant-agent-record-card__actions">
            <button type="button" className="merchant-agent-btn merchant-agent-btn--neutral" onClick={onView}>
              {viewLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

import type { ReactNode } from 'react'

export interface MerchantAgentHeaderProps {
  title?: string
  onInfo?: () => void
  onPin?: () => void
  onClose?: () => void
  children?: ReactNode
}

export function MerchantAgentHeader({
  title = 'Merchant Agent',
  onInfo,
  onPin,
  onClose,
}: MerchantAgentHeaderProps) {
  return (
    <header className="merchant-agent-header">
      <div className="merchant-agent-header__title-row">
        <h2 className="merchant-agent-header__title">{title}</h2>
        {onInfo && (
          <button
            type="button"
            className="merchant-agent-header__info-icon"
            onClick={onInfo}
            aria-label="Information"
          >
            i
          </button>
        )}
      </div>
      <div className="merchant-agent-header__actions">
        {onPin && (
          <button
            type="button"
            className="merchant-agent-header__action"
            onClick={onPin}
            aria-label="Pin"
          >
            📌
          </button>
        )}
        {onClose && (
          <button
            type="button"
            className="merchant-agent-header__action"
            onClick={onClose}
            aria-label="Close panel"
          >
            ×
          </button>
        )}
      </div>
    </header>
  )
}

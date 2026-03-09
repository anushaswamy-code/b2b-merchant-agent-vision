export interface MerchantAgentComposerProps {
  placeholder?: string
  value?: string
  onChange?: (value: string) => void
  onSend?: (value: string) => void
  onAttach?: () => void
  onVoice?: () => void
  disabled?: boolean
}

export function MerchantAgentComposer({
  placeholder = 'Describe your task or ask a question…',
  value = '',
  onChange,
  onSend,
  onAttach,
  onVoice,
  disabled = false,
}: MerchantAgentComposerProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSend && value.trim()) {
      onSend(value.trim())
      onChange?.('')
    }
  }

  return (
    <div className="merchant-agent-composer-area">
      <div className="merchant-agent-composer-wrap">
        {onAttach && (
          <button
            type="button"
            className="merchant-agent-composer-wrap__attach"
            onClick={onAttach}
            aria-label="Attach"
            disabled={disabled}
          >
            +
          </button>
        )}
        <input
          type="text"
          className="merchant-agent-composer-wrap__input"
          placeholder={placeholder}
          aria-label="Message"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        {onVoice && (
          <button
            type="button"
            className="merchant-agent-composer-wrap__mic"
            onClick={onVoice}
            aria-label="Voice input"
            disabled={disabled}
          >
            🎤
          </button>
        )}
      </div>
    </div>
  )
}

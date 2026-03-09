import type { ReactNode } from 'react'
import { User, ThumbsUp, ThumbsDown, FolderOpen } from 'lucide-react'

export type ChatRole = 'user' | 'agent'

export interface MerchantAgentChatMessageProps {
  role: ChatRole
  children: ReactNode
  topicBadge?: string
  showActions?: boolean
}

export function MerchantAgentChatMessage({
  role,
  children,
  topicBadge,
  showActions = false,
}: MerchantAgentChatMessageProps) {
  const avatarLabel = role === 'agent' ? 'Agent' : 'User'
  const bubbleClass = role === 'user' ? 'merchant-agent-chat-bubble merchant-agent-chat-bubble--user' : 'merchant-agent-chat-bubble'
  return (
    <div
      className="merchant-agent-chat-message"
      data-role={role}
      role="article"
      aria-label={`${avatarLabel} message`}
    >
      <div className="merchant-agent-chat-avatar" aria-hidden>
        {role === 'agent' ? (
          <img src="/agentforce-chat-avatar.svg" alt="" style={{ width: 32, height: 32 }} />
        ) : (
          <User style={{ width: '1rem', height: '1rem' }} className="text-white" strokeWidth={2.5} />
        )}
      </div>
      <div className="merchant-agent-chat-content">
        <div className={bubbleClass}>{children}</div>
        {topicBadge && <span className="merchant-agent-chat-badge">{topicBadge}</span>}
        {showActions && (
          <div className="merchant-agent-message-actions" aria-hidden>
            <button type="button" className="merchant-agent-message-action" aria-label="Good response">
              <ThumbsUp style={{ width: '0.875rem', height: '0.875rem' }} />
            </button>
            <button type="button" className="merchant-agent-message-action" aria-label="Poor response">
              <ThumbsDown style={{ width: '0.875rem', height: '0.875rem' }} />
            </button>
            <button type="button" className="merchant-agent-message-action" aria-label="Save">
              <FolderOpen style={{ width: '0.875rem', height: '0.875rem' }} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

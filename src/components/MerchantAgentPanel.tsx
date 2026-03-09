import type { ReactNode } from 'react'
import { MerchantAgentHeader } from './MerchantAgentHeader'
import { MerchantAgentTopicChips } from './MerchantAgentTopicChips'
import { MerchantAgentComposer } from './MerchantAgentComposer'
import { MerchantAgentRecommendations } from './MerchantAgentRecommendations'
import type { RecommendationItem } from './MerchantAgentRecommendations'

export interface MerchantAgentPanelProps {
  collapsed?: boolean
  activeTopicId?: string | null
  /** When provided, overrides default topic chips (e.g. v264 topics when feature flag on) */
  topics?: readonly { id: string; label: string }[]
  suggestedNext?: string
  recommendations?: RecommendationItem[]
  composerValue?: string
  onComposerChange?: (value: string) => void
  onComposerSend?: (value: string) => void
  onSelectTopic?: (topicId: string) => void
  onInfo?: () => void
  onPin?: () => void
  onClose?: () => void
  onAttach?: () => void
  onVoice?: () => void
  children: ReactNode
}

export function MerchantAgentPanel({
  collapsed = false,
  activeTopicId = null,
  topics,
  suggestedNext,
  recommendations = [],
  composerValue = '',
  onComposerChange,
  onComposerSend,
  onSelectTopic,
  onInfo,
  onPin,
  onClose,
  onAttach,
  onVoice,
  children,
}: MerchantAgentPanelProps) {
  return (
    <aside
      className="merchant-agent-panel"
      role="complementary"
      aria-label="Merchant Agent"
      data-collapsed={collapsed}
    >
      <MerchantAgentHeader
        title="Merchant Agent"
        onInfo={onInfo}
        onPin={onPin}
        onClose={onClose}
      />
      <MerchantAgentTopicChips
        topics={topics}
        activeTopicId={activeTopicId}
        onSelectTopic={onSelectTopic}
      />
      <div className="merchant-agent-body">{children}</div>
      {suggestedNext && (
        <div className="merchant-agent-suggested-next">
          Suggested next: {suggestedNext}
        </div>
      )}
      {recommendations.length > 0 && (
        <MerchantAgentRecommendations items={recommendations} />
      )}
      <MerchantAgentComposer
        value={composerValue}
        onChange={onComposerChange}
        onSend={onComposerSend}
        onAttach={onAttach}
        onVoice={onVoice}
      />
    </aside>
  )
}

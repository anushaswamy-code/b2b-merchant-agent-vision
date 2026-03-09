export const MERCHANT_AGENT_TOPICS = [
  { id: 'create-product', label: 'Create product' },
  { id: 'update-product', label: 'Update product' },
  { id: 'write-description', label: 'Write description' },
  { id: 'manage-seo', label: 'Manage SEO' },
  { id: 'create-category', label: 'Create category' },
  { id: 'import-products', label: 'Import products' },
  { id: 'attach-promotion', label: 'Attach promotion' },
  { id: 'low-selling-products', label: 'Low-selling' },
  { id: 'fix-missing-attributes', label: 'Fix attributes' },
  { id: 'generate-alt-text', label: 'Alt text' },
  { id: 'bulk-price-update', label: 'Bulk price' },
  { id: 'add-to-category', label: 'Add to category' },
] as const

export type TopicId = (typeof MERCHANT_AGENT_TOPICS)[number]['id']

export interface MerchantAgentTopicChipsProps {
  topics?: readonly { id: string; label: string }[]
  activeTopicId?: string | null
  onSelectTopic?: (topicId: string) => void
}

export function MerchantAgentTopicChips({
  topics = MERCHANT_AGENT_TOPICS,
  activeTopicId = null,
  onSelectTopic,
}: MerchantAgentTopicChipsProps) {
  return (
    <div className="merchant-agent-topics" role="tablist" aria-label="Topics">
      <span className="merchant-agent-topics__label">Topics</span>
      {topics.map((topic) => (
        <button
          key={topic.id}
          type="button"
          role="tab"
          className="merchant-agent-topics__chip"
          data-active={activeTopicId === topic.id}
          onClick={() => onSelectTopic?.(topic.id)}
        >
          {topic.label}
        </button>
      ))}
    </div>
  )
}

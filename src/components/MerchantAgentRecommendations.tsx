export interface RecommendationItem {
  id: string
  label: string
  onClick?: () => void
}

export interface MerchantAgentRecommendationsProps {
  heading?: string
  items: RecommendationItem[]
}

export function MerchantAgentRecommendations({
  heading = 'Recommendations',
  items,
}: MerchantAgentRecommendationsProps) {
  return (
    <div className="merchant-agent-recommendations">
      <h3 className="merchant-agent-recommendations__heading">{heading}</h3>
      <ul className="merchant-agent-recommendations__list" aria-label="Suggested follow-ups">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="merchant-agent-recommendations__link"
              onClick={item.onClick}
            >
              <span className="merchant-agent-recommendations__icon" aria-hidden />
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

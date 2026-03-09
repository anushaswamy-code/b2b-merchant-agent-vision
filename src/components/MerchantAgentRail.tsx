export interface MerchantAgentRailProps {
  visible: boolean
  onExpand: () => void
}

export function MerchantAgentRail({ visible, onExpand }: MerchantAgentRailProps) {
  if (!visible) return null
  return (
    <div className="merchant-agent-rail" data-visible={visible} role="complementary" aria-label="Expand Merchant Agent">
      <button
        type="button"
        className="merchant-agent-rail__expand"
        onClick={onExpand}
        aria-label="Expand panel"
      >
        &gt;
      </button>
    </div>
  )
}

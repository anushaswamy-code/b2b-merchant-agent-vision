import type { CtaRowBlock as CtaRowBlockType } from '../../agent/blocks';

type Props = { block: CtaRowBlockType; onAction: (actionId: string) => void };

export function CtaRowBlock({ block, onAction }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {block.buttons.map((btn) => {
        const isPrimary = btn.variant === 'primary';
        const isAi = btn.variant === 'aiRecommendation';
        return (
          <button
            key={btn.actionId}
            type="button"
            onClick={() => onAction(btn.actionId)}
            className={
              isPrimary
                ? 'figma-btn-pill bg-[var(--slds-g-color-accent-2)] text-white hover:opacity-90 slds-font-weight-4'
                : isAi
                  ? 'cta-btn-ai-recommendation slds-font-weight-4'
                  : 'figma-btn-pill hover:bg-[var(--slds-g-color-brand-base-95)] slds-font-weight-4 text-[var(--slds-g-color-on-surface-2)]'
            }
            style={{
              height: 24,
              fontSize: 12,
              paddingLeft: isAi ? 'var(--slds-g-spacing-3)' : 'var(--slds-g-spacing-4)',
              paddingRight: 'var(--slds-g-spacing-4)',
              gap: isAi ? 'var(--slds-g-spacing-2)' : undefined,
            }}
          >
            {isAi && (
              <img
                src="/sparklesblue.svg"
                alt=""
                className="flex-shrink-0 cta-btn-ai-recommendation__icon"
                style={{ width: 12, height: 12 }}
                aria-hidden
              />
            )}
            <span>{btn.label}</span>
          </button>
        );
      })}
    </div>
  );
}

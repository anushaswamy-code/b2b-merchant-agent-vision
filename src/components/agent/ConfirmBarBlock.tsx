import type { ConfirmBarBlock as ConfirmBarBlockType } from '../../agent/blocks';

type Props = { block: ConfirmBarBlockType; onAction: (actionId: string) => void };

export function ConfirmBarBlock({ block, onAction }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {block.buttons.map((btn) => (
        <button
          key={btn.actionId}
          type="button"
          onClick={() => onAction(btn.actionId)}
          className={
            btn.variant === 'primary'
              ? 'figma-btn-pill bg-[var(--slds-g-color-accent-2)] text-white hover:opacity-90 slds-font-weight-4'
              : btn.variant === 'danger'
                ? 'figma-btn-pill border border-[var(--slds-g-color-border-2)] text-[var(--slds-g-color-on-surface-2)] hover:bg-[var(--slds-g-color-surface-2)] slds-font-weight-4'
                : 'figma-btn-pill hover:bg-[var(--slds-g-color-brand-base-95)] slds-font-weight-4 text-[var(--slds-g-color-on-surface-2)]'
          }
          style={{
            height: 24,
            fontSize: 12,
            paddingLeft: 'var(--slds-g-spacing-4)',
            paddingRight: 'var(--slds-g-spacing-4)',
          }}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
}

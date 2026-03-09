import type { ListBlock as ListBlockType } from '../../agent/blocks';

type Props = { block: ListBlockType; onAction?: (actionId: string) => void };

export function ListBlockComponent({ block, onAction }: Props) {
  return (
    <ul className="list-none pl-0 m-0 flex flex-col gap-2">
      {block.items.map((item, i) => (
        <li
          key={i}
          className="rounded-[var(--slds-g-radius-border-1)] border border-[var(--slds-g-color-border-1)] bg-[var(--slds-g-color-surface-1)] p-3"
        >
          <div className="slds-font-scale-1 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)]">
            {item.title}
          </div>
          <div className="slds-font-scale-base text-[var(--slds-g-color-on-surface-1)] mt-0.5">
            {item.meta}
          </div>
          {item.supporting != null && (
            <div className="slds-font-scale-neg-1 text-[var(--slds-g-color-on-surface-1)] mt-1">
              {item.supporting}
            </div>
          )}
          {item.actionId && item.actionLabel && onAction && (
            <button
              type="button"
              onClick={() => onAction(item.actionId!)}
              className="figma-btn-pill hover:bg-[var(--slds-g-color-brand-base-95)] slds-font-weight-4 text-[var(--slds-g-color-on-surface-2)] mt-3"
              style={{ height: 24, fontSize: 12, paddingLeft: 'var(--slds-g-spacing-4)', paddingRight: 'var(--slds-g-spacing-4)' }}
            >
              {item.actionLabel}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

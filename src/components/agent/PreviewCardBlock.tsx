import type { PreviewCardBlock as PreviewCardBlockType } from '../../agent/blocks';

export function PreviewCardBlock({ block }: { block: PreviewCardBlockType }) {
  return (
    <div
      className="rounded-lg border border-[var(--slds-g-color-border-1)] bg-[var(--slds-g-color-surface-2)]"
      style={{ padding: 'var(--slds-g-spacing-4)' }}
    >
      <div className="slds-font-scale-2 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)] mb-3">
        {block.title}
      </div>
      <dl className="flex flex-col gap-2 m-0">
        {block.fields.map((f, i) => {
          const isStacked = f.label === 'Generated description' || f.label.includes('\n');
          return (
            <div
              key={i}
              className={`slds-font-scale-base ${isStacked ? 'flex flex-col gap-1' : 'flex gap-2'}`}
            >
              <dt className="text-[var(--slds-g-color-on-surface-1)] flex-shrink-0">
                {f.label.includes('\n') ? (
                  f.label.split('\n').map((line, j) => (
                    <span key={j} className="block">
                      {line}{j === f.label.split('\n').length - 1 ? ':' : ''}
                    </span>
                  ))
                ) : (
                  <>{f.label}:</>
                )}
              </dt>
              <dd className="text-[var(--slds-g-color-on-surface-2)] slds-font-weight-4 m-0 text-left flex-1 min-w-0">
                {f.value}
              </dd>
            </div>
          );
        })}
      </dl>
      {block.note != null && (
        <p className="slds-font-scale-neg-1 text-[var(--slds-g-color-on-surface-1)] mt-3 mb-0">
          {block.note}
        </p>
      )}
    </div>
  );
}

import type { InsightCardBlock as InsightCardBlockType } from '../../agent/blocks';

export function InsightCardBlock({ block }: { block: InsightCardBlockType }) {
  return (
    <div
      className="rounded-lg border border-[var(--slds-g-color-border-1)] bg-[var(--slds-g-color-surface-2)] overflow-hidden"
      style={{ padding: 'var(--slds-g-spacing-4)' }}
    >
      <div className="flex flex-col gap-3">
        {block.sections.map((section, i) => (
          <div key={i}>
            <div className="slds-font-scale-base slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)] mb-1">
              {section.heading}
            </div>
            <ul className="list-none pl-0 m-0 space-y-0.5">
              {section.lines.map((line, j) => (
                <li key={j} className="slds-font-scale-base text-[var(--slds-g-color-on-surface-1)]">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

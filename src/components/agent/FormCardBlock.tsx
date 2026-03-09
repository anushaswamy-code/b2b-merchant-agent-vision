import { useState } from 'react';
import type { FormCardBlock as FormCardBlockType } from '../../agent/blocks';

type Props = {
  block: FormCardBlockType;
  onAction: (actionId: string, payload?: Record<string, unknown>) => void;
};

export function FormCardBlock({ block, onAction }: Props) {
  const [values, setValues] = useState<Record<string, string>>(
    () =>
      block.initialValues ??
      Object.fromEntries(block.fields.map((f) => [f.id, '']))
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAction(block.submitActionId, values as unknown as Record<string, unknown>);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-[var(--slds-g-color-border-1)] bg-[var(--slds-g-color-surface-2)]"
      style={{ padding: 'var(--slds-g-spacing-4)' }}
    >
      <div className="slds-font-scale-2 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)] mb-3">
        {block.title}
      </div>
      <div className="flex flex-col gap-3 mb-4">
        {block.fields.map((f) => (
          <label key={f.id} className="flex flex-col gap-1 slds-font-scale-base">
            <span className="text-[var(--slds-g-color-on-surface-1)]">{f.label}</span>
            <input
              type={f.type}
              value={values[f.id] ?? ''}
              onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
              placeholder={f.placeholder}
              className="rounded border border-[var(--slds-g-color-border-1)] bg-[var(--slds-g-color-surface-1)] text-[var(--slds-g-color-on-surface-2)] slds-font-scale-1"
              style={{
                padding: 'var(--slds-g-spacing-2) var(--slds-g-spacing-3)',
                minHeight: 'var(--figma-layout-btn-height)',
              }}
            />
          </label>
        ))}
      </div>
      <button
        type="submit"
        className="figma-btn-pill bg-[var(--slds-g-color-accent-2)] text-white hover:opacity-90 slds-font-weight-4"
        style={{
          height: 24,
          fontSize: 12,
          paddingLeft: 'var(--slds-g-spacing-4)',
          paddingRight: 'var(--slds-g-spacing-4)',
        }}
      >
        {block.submitLabel}
      </button>
    </form>
  );
}

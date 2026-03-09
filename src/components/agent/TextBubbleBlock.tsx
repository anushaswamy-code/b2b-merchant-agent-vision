import type { TextBubbleBlock as TextBubbleBlockType } from '../../agent/blocks';

export function TextBubbleBlock({ block }: { block: TextBubbleBlockType }) {
  return (
    <div
      className="slds-font-scale-1 text-[var(--slds-g-color-on-surface-2)] line-clamp-[4]"
      style={{ lineHeight: 'var(--slds-g-line-height-1)' }}
    >
      {block.text}
    </div>
  );
}

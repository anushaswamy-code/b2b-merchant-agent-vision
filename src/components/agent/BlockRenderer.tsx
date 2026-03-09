import type { Block } from '../../agent/blocks';
import { TextBubbleBlock } from './TextBubbleBlock';
import { InsightCardBlock } from './InsightCardBlock';
import { ListBlockComponent } from './ListBlock';
import { CtaRowBlock } from './CtaRowBlock';
import { PreviewCardBlock } from './PreviewCardBlock';
import { ConfirmBarBlock } from './ConfirmBarBlock';
import { FormCardBlock } from './FormCardBlock';

type Props = { block: Block; onAction?: (actionId: string, payload?: Record<string, unknown>) => void };

export function BlockRenderer({ block, onAction }: Props) {
  const onAct = onAction ?? (() => {});
  switch (block.type) {
    case 'textBubble':
      return <TextBubbleBlock block={block} />;
    case 'insightCard':
      return <InsightCardBlock block={block} />;
    case 'list':
      return <ListBlockComponent block={block} onAction={(id) => onAct(id)} />;
    case 'ctaRow':
      return <CtaRowBlock block={block} onAction={(id) => onAct(id)} />;
    case 'previewCard':
      return <PreviewCardBlock block={block} />;
    case 'confirmBar':
      return <ConfirmBarBlock block={block} onAction={(id) => onAct(id)} />;
    case 'formCard':
      return <FormCardBlock block={block} onAction={onAct} />;
    default:
      return null;
  }
}

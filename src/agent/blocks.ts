/**
 * Lightning-style structured message schema.
 * Only demo scripts + allowed labels as copy.
 */

export type TextBubbleBlock = { type: 'textBubble'; text: string };
export type InsightCardBlock = {
  type: 'insightCard';
  sections: { heading: string; lines: string[] }[];
};
export type ListBlock = {
  type: 'list';
  items: {
    title: string;
    meta: string;
    supporting?: string;
    actionId?: string;
    actionLabel?: string;
  }[];
};
export type CtaRowBlock = {
  type: 'ctaRow';
  buttons: { label: string; actionId: string; variant?: 'primary' | 'secondary' | 'aiRecommendation' }[];
};
export type PreviewCardBlock = {
  type: 'previewCard';
  title: string;
  fields: { label: string; value: string }[];
  note?: string;
};
export type ConfirmBarBlock = {
  type: 'confirmBar';
  buttons: { label: string; actionId: string; variant?: 'primary' | 'secondary' | 'danger' }[];
};
export type FormCardBlock = {
  type: 'formCard';
  title: string;
  fields: { id: string; label: string; type: 'text' | 'number'; placeholder?: string }[];
  submitLabel: string;
  submitActionId: string;
  /** Optional initial values for edit flow (e.g. Write description) */
  initialValues?: Record<string, string>;
};

export type Block =
  | TextBubbleBlock
  | InsightCardBlock
  | ListBlock
  | CtaRowBlock
  | PreviewCardBlock
  | ConfirmBarBlock
  | FormCardBlock;

export type Message = {
  id: string;
  role: 'agent' | 'user';
  blocks: Block[];
};

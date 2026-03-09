/**
 * Quick Actions workflow: formCard → previewCard → confirmBar → Execute → Success → Next suggestions.
 * Scoped to agent module only.
 */

import type { Message } from './blocks';
import type { QuickActionId } from './MerchActionService';

export const QUICK_ACTION_PILLS: { id: QuickActionId; label: string }[] = [
  { id: 'create_product', label: 'Create product' },
  { id: 'update_product', label: 'Update product' },
  { id: 'write_description', label: 'Write description' },
  { id: 'manage_seo', label: 'Manage SEO' },
  { id: 'create_category', label: 'Create category' },
  { id: 'import_products', label: 'Import products' },
  { id: 'attach_promotion', label: 'Attach promotion' },
  { id: 'agentic_smart_promotion', label: 'Agentic Smart Promotion' },
  { id: 'low_selling', label: 'Low-selling' },
  { id: 'fix_attributes', label: 'Fix attributes' },
  { id: 'alt_text', label: 'Alt text' },
  { id: 'bulk_price', label: 'Bulk price' },
  { id: 'add_to_category', label: 'Add to category' },
];

const FORM_CONFIG: Record<
  QuickActionId,
  { title: string; fields: { id: string; label: string; type: 'text' | 'number'; placeholder?: string }[]; submitLabel: string }
> = {
  create_product: {
    title: 'Create product',
    fields: [
      { id: 'name', label: 'Product name', type: 'text', placeholder: 'e.g. Widget Pro' },
      { id: 'sku', label: 'SKU', type: 'text', placeholder: 'e.g. WID-001' },
      { id: 'price', label: 'Price', type: 'number', placeholder: '0.00' },
    ],
    submitLabel: 'Preview',
  },
  update_product: {
    title: 'Update product',
    fields: [
      { id: 'productId', label: 'Product ID or SKU', type: 'text', placeholder: 'e.g. WID-001' },
      { id: 'field', label: 'Field to update', type: 'text', placeholder: 'e.g. price, name' },
      { id: 'value', label: 'New value', type: 'text', placeholder: '' },
    ],
    submitLabel: 'Preview',
  },
  write_description: {
    title: 'Write description',
    fields: [
      { id: 'productId', label: 'Product ID or SKU', type: 'text', placeholder: 'e.g. DNEB-001 or dates and nuts energy bar' },
      { id: 'tone', label: 'Tone', type: 'text', placeholder: 'e.g. professional, casual' },
    ],
    submitLabel: 'Preview',
  },
  manage_seo: {
    title: 'Manage SEO',
    fields: [
      { id: 'productId', label: 'Product ID or SKU', type: 'text', placeholder: 'e.g. WID-001' },
      { id: 'keywords', label: 'Keywords', type: 'text', placeholder: 'comma-separated' },
    ],
    submitLabel: 'Preview',
  },
  create_category: {
    title: 'Create category',
    fields: [
      { id: 'name', label: 'Category name', type: 'text', placeholder: 'e.g. Summer Sale' },
      { id: 'parent', label: 'Parent category (optional)', type: 'text', placeholder: 'leave blank for root' },
    ],
    submitLabel: 'Preview',
  },
  import_products: {
    title: 'Import products',
    fields: [
      { id: 'source', label: 'Source', type: 'text', placeholder: 'e.g. CSV, sheet URL' },
      { id: 'mapping', label: 'Column mapping', type: 'text', placeholder: 'e.g. A=name, B=sku' },
    ],
    submitLabel: 'Preview',
  },
  attach_promotion: {
    title: 'Attach promotion',
    fields: [
      { id: 'promoId', label: 'Promotion ID', type: 'text', placeholder: 'e.g. PROMO-001' },
      { id: 'target', label: 'Target (products/category)', type: 'text', placeholder: 'e.g. category:Summer' },
    ],
    submitLabel: 'Preview',
  },
  agentic_smart_promotion: {
    title: 'Agentic Smart Promotion',
    fields: [
      { id: 'products', label: 'Products (optional)', type: 'text', placeholder: 'Leave blank for AI-suggested low-sellers' },
      { id: 'discount', label: 'Discount %', type: 'number', placeholder: '15' },
    ],
    submitLabel: 'Preview',
  },
  low_selling: {
    title: 'Low-selling',
    fields: [
      { id: 'products', label: 'Products (comma-separated)', type: 'text', placeholder: 'e.g. WID-001, WID-002' },
      { id: 'action', label: 'Action', type: 'text', placeholder: 'e.g. discount, clearance' },
    ],
    submitLabel: 'Preview',
  },
  fix_attributes: {
    title: 'Fix attributes',
    fields: [
      { id: 'productId', label: 'Product ID or SKU', type: 'text', placeholder: 'e.g. WID-001' },
      { id: 'attributes', label: 'Attributes to fix', type: 'text', placeholder: 'e.g. weight, dimensions' },
    ],
    submitLabel: 'Preview',
  },
  alt_text: {
    title: 'Alt text',
    fields: [
      { id: 'productId', label: 'Product ID or SKU', type: 'text', placeholder: 'e.g. WID-001' },
      { id: 'imageIndex', label: 'Image index (optional)', type: 'text', placeholder: 'e.g. 0 for first' },
    ],
    submitLabel: 'Preview',
  },
  bulk_price: {
    title: 'Bulk price',
    fields: [
      { id: 'products', label: 'Products (comma-separated)', type: 'text', placeholder: 'e.g. WID-001, WID-002' },
      { id: 'adjustment', label: 'Adjustment', type: 'text', placeholder: 'e.g. +10%, -5%' },
    ],
    submitLabel: 'Preview',
  },
  add_to_category: {
    title: 'Add to category',
    fields: [
      { id: 'products', label: 'Products (comma-separated)', type: 'text', placeholder: 'e.g. WID-001, WID-002' },
      { id: 'category', label: 'Category', type: 'text', placeholder: 'e.g. Summer Sale' },
    ],
    submitLabel: 'Preview',
  },
};

/**
 * Generate a product description for the Dates & Nuts Energy Bar (demo).
 * Always returns a description of the date and nut energy bar; tone controls the style.
 */
function generateDescription(_productIdOrSku: string, tone: string): string {
  const t = String(tone || '').toLowerCase().trim();

  if (t.includes('professional') || t.includes('formal') || t === '') {
    return `Our Dates & Nuts Energy Bar is crafted for professionals who need sustained energy without compromise. Each bar combines premium dates and nuts for a balanced, nutrient-dense snack that supports focus and performance. Ideal for the workplace, travel, or post-workout recovery.`;
  }
  if (t.includes('casual') || t.includes('friendly')) {
    return `Love dates and nuts? This energy bar packs both into one tasty bar. Perfect when you need a quick pick-me-up—grab one and go!`;
  }
  if (t.includes('playful') || t.includes('fun')) {
    return `Your taste buds and your energy levels will thank you. Dates + nuts = the bar you'll actually want to eat. No boring snacks here!`;
  }
  if (t.includes('minimal') || t.includes('simple')) {
    return `Dates. Nuts. Energy. Nothing else you don't need.`;
  }
  return `Our Dates & Nuts Energy Bar blends natural dates and nuts for lasting energy. A convenient, wholesome option for busy days.`;
}

function payloadToFields(payload: Record<string, unknown>): { label: string; value: string }[] {
  return Object.entries(payload).map(([k, v]) => ({
    label: k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()),
    value: String(v ?? ''),
  }));
}

export function getFormBlock(actionId: QuickActionId, idGen: () => string): Message {
  const config = FORM_CONFIG[actionId];
  return {
    id: idGen(),
    role: 'agent',
    blocks: [
      {
        type: 'formCard',
        title: config.title,
        fields: config.fields.map((f) => ({ ...f, id: f.id })),
        submitLabel: config.submitLabel,
        submitActionId: `qa_form_submit_${actionId}`,
      },
    ],
  };
}

/** Form block with pre-filled values (e.g. for Edit in Write description preview). */
export function getFormBlockWithInitialValues(
  actionId: QuickActionId,
  payload: Record<string, unknown>,
  idGen: () => string
): Message {
  const config = FORM_CONFIG[actionId];
  const initialValues: Record<string, string> = {};
  for (const f of config.fields) {
    const v = payload[f.id];
    if (v !== undefined && v !== null) initialValues[f.id] = String(v);
  }
  return {
    id: idGen(),
    role: 'agent',
    blocks: [
      {
        type: 'formCard',
        title: config.title,
        fields: config.fields.map((f) => ({ ...f, id: f.id })),
        submitLabel: config.submitLabel,
        submitActionId: `qa_form_submit_${actionId}`,
        initialValues,
      },
    ],
  };
}

export function getPreviewAndConfirmBlocks(
  actionId: QuickActionId,
  payload: Record<string, unknown>,
  idGen: () => string
): Message {
  const config = FORM_CONFIG[actionId];
  let fields: { label: string; value: string }[];

  if (actionId === 'write_description') {
    const productIdOrSku = String(payload.productId ?? '').trim();
    const tone = String(payload.tone ?? '').trim();
    const generated = generateDescription(productIdOrSku, tone);
    fields = [
      { label: 'Product ID or SKU', value: productIdOrSku || '—' },
      { label: 'Tone', value: tone || '—' },
      { label: 'Generated description', value: generated },
    ];
  } else {
    fields = payloadToFields(payload);
  }

  const note =
    actionId === 'write_description'
      ? `Do you want to attach this description to ${(payload.productId && String(payload.productId).trim()) ? String(payload.productId).trim() : 'the selected product'}? Review before confirming.`
      : 'Review before confirming.';

  return {
    id: idGen(),
    role: 'agent',
    blocks: [
      {
        type: 'previewCard',
        title: `${config.title} — Preview`,
        fields,
        note,
      },
      {
        type: 'confirmBar',
        buttons:
          actionId === 'write_description'
            ? [
                { label: 'Confirm', actionId: `qa_confirm_${actionId}`, variant: 'primary' },
                { label: 'Edit', actionId: 'qa_edit_write_description' },
                { label: 'Cancel', actionId: `qa_cancel_${actionId}` },
              ]
            : [
                { label: 'Confirm', actionId: `qa_confirm_${actionId}`, variant: 'primary' },
                { label: 'Cancel', actionId: `qa_cancel_${actionId}` },
              ],
      },
    ],
  };
}

export function getSuccessAndSuggestionsBlocks(
  actionId: QuickActionId,
  idGen: () => string,
  payload?: Record<string, unknown>
): Message[] {
  const labels: Record<QuickActionId, string> = {
    create_product: 'Create product',
    update_product: 'Update product',
    write_description: 'Write description',
    manage_seo: 'Manage SEO',
    create_category: 'Create category',
    import_products: 'Import products',
    attach_promotion: 'Attach promotion',
    agentic_smart_promotion: 'Agentic Smart Promotion',
    low_selling: 'Low-selling',
    fix_attributes: 'Fix attributes',
    alt_text: 'Alt text',
    bulk_price: 'Bulk price',
    add_to_category: 'Add to category',
  };
  const label = labels[actionId];
  const successText =
    actionId === 'write_description' && payload != null
      ? (payload.productId && String(payload.productId).trim())
        ? `Description attached to product ID ${String(payload.productId).trim()}.`
        : 'Description attached to the selected product.'
      : `Done. ${label} completed successfully.`;
  const suggestions = QUICK_ACTION_PILLS.filter((p) => p.id !== actionId).slice(0, 3);
  return [
    {
      id: idGen(),
      role: 'agent',
      blocks: [{ type: 'textBubble', text: successText }],
    },
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'textBubble',
          text: 'Next suggestions:',
        },
        {
          type: 'ctaRow',
          buttons: suggestions.map((p) => ({
            label: p.label,
            actionId: `qa_start_${p.id}`,
          })),
        },
      ],
    },
  ];
}

export function isQuickActionFormSubmit(actionId: string): actionId is `qa_form_submit_${QuickActionId}` {
  return actionId.startsWith('qa_form_submit_');
}

export function isQuickActionConfirm(actionId: string): actionId is `qa_confirm_${QuickActionId}` {
  return actionId.startsWith('qa_confirm_');
}

export function isQuickActionCancel(actionId: string): actionId is `qa_cancel_${QuickActionId}` {
  return actionId.startsWith('qa_cancel_');
}

export function isQuickActionStart(actionId: string): actionId is `qa_start_${QuickActionId}` {
  return actionId.startsWith('qa_start_');
}

export function parseQuickActionId(
  actionId: string
): QuickActionId | null {
  const match = actionId.match(/^qa_(?:form_submit|confirm|cancel|start)_(.+)$/);
  return match ? (match[1] as QuickActionId) : null;
}

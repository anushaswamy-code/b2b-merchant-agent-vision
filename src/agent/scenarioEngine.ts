/**
 * Scenario engine: returns structured Message[] with blocks only.
 * Actionable Merchandising Agent — intent routing, structured UI, no text dumps.
 */

import type { Block, Message } from './blocks';
import { routeUserIntent } from './intentRouter';

export function nextId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// --- Daily brief (on Home load) ---

export function getDailyBriefMessages(idGen: () => string): Message[] {
  return [
    {
      id: idGen(),
      role: 'agent',
      blocks: [{ type: 'textBubble', text: 'Hi Lisa. How can I help you today?' }],
    },
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'textBubble',
          text: "Here are detailed insights for last week's sales by category and products.",
        },
      ],
    },
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'insightCard',
          sections: [
            {
              heading: 'Overall Sales for Alpine B2B:',
              lines: ['Increased by 1.3% to $120,000'],
            },
            {
              heading: 'Top Performers:',
              lines: [
                'Products: Energy drink pods and YetiBars are up 10% MoM',
                'Categories: Energy Drinks and Supplements are up 5% MoM',
              ],
            },
            {
              heading: 'Lowest Performers:',
              lines: ['Products: GoGood drinks and Whole bean pods are down 15%'],
            },
            {
              heading: 'Emerging Trend:',
              lines: [
                'Customers are increasingly searching for low-sugar and plant-based options.',
              ],
            },
            {
              heading: 'Added Insight:',
              lines: [
                'You added 50 new products to the store and many of them are not getting sold',
              ],
            },
          ],
        },
      ],
    },
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'ctaRow',
          buttons: [
            { label: 'View Actions', actionId: 'open_actions' },
            { label: 'View Report', actionId: 'open_report' },
          ],
        },
      ],
    },
  ];
}

/** Default follow-up questions when no context is available (max 3 shown) */
export const DEFAULT_RECOMMENDATIONS = [
  'How is my store performing?',
  'Which accounts are at risk?',
  'What inventory is not selling?',
  'Create 10% win-back promotion',
  'Catalog health',
];

const MAX_RECOMMENDATIONS = 3;

/** @deprecated Use getContextualRecommendations */
export const RECOMMENDATIONS = DEFAULT_RECOMMENDATIONS.slice(0, MAX_RECOMMENDATIONS);

/**
 * Returns up to 3 contextual follow-up questions based on the last conversation.
 * Recommendations are prompts only (no actions). Dynamic to questions asked and agent responses.
 */
export function getContextualRecommendations(messages: Message[]): string[] {
  const recent = messages.slice(-8);
  const agentText = new Set<string>();
  const userText: string[] = [];

  for (const msg of recent) {
    if (msg.role === 'user') {
      for (const b of msg.blocks) {
        if (b.type === 'textBubble') userText.push(b.text.toLowerCase());
      }
    }
    if (msg.role === 'agent') {
      for (const block of msg.blocks) {
        if (block.type === 'textBubble') agentText.add(block.text.toLowerCase());
        if (block.type === 'formCard') agentText.add(block.title.toLowerCase());
        if (block.type === 'previewCard') agentText.add(block.title.toLowerCase());
      }
    }
  }

  const hasAgent = (phrases: string[]) =>
    phrases.some((p) => Array.from(agentText).some((t) => t.includes(p.toLowerCase())));
  const lastUser = userText[userText.length - 1] ?? '';

  // After inventory / dead stock context
  if (hasAgent(['inventory', 'not selling', 'tying up stock', 'dead stock']) || lastUser.includes('inventory') || lastUser.includes('not selling')) {
    return [
      'Add these to clearance',
      'Create a bundle for these products',
      'Which accounts are at risk?',
    ].slice(0, MAX_RECOMMENDATIONS);
  }

  // After account drop-off (what X stopped buying)
  if (hasAgent(['stopped buying']) || lastUser.includes('stopping') || lastUser.includes('stopped')) {
    return [
      'Draft a promotion for these accounts',
      'Create a bundle with these products',
      'What inventory is not selling?',
    ].slice(0, MAX_RECOMMENDATIONS);
  }

  // After at-risk accounts
  if (hasAgent(['at risk', 'accounts that are at risk', 'ordering patterns']) || lastUser.includes('at risk') || lastUser.includes('accounts')) {
    return [
      'What is Acme stopping to buy?',
      'What inventory is not selling?',
      'Create 10% win-back promotion',
    ].slice(0, MAX_RECOMMENDATIONS);
  }

  // After catalog health
  if (hasAgent(['products active but not fully ready', 'catalog health']) || lastUser.includes('catalog')) {
    return [
      'Fix attributes for these products',
      'Generate SEO for top products',
      'Which accounts are at risk?',
    ].slice(0, MAX_RECOMMENDATIONS);
  }

  // After low-performing / smart promotion recommendations
  if (hasAgent(['low-performing', 'low performing', 'recommended promotions'])) {
    return [
      'Create a bundle for these products',
      'Which accounts are at risk?',
      'Catalog health',
    ].slice(0, MAX_RECOMMENDATIONS);
  }

  // After promotion flow (form or confirm)
  if (hasAgent(['win-back', 'promotion', 'preview', 'confirm']) || lastUser.includes('promotion')) {
    return [
      'Which accounts are at risk?',
      'What inventory is not selling?',
      'Catalog health',
    ].slice(0, MAX_RECOMMENDATIONS);
  }

  // After report / store performance
  if (hasAgent(['store performance', 'sales', 'report', 'overall sales']) || lastUser.includes('performing') || lastUser.includes('store')) {
    return [
      'Which accounts are at risk?',
      'What inventory is not selling?',
      'Create 10% win-back promotion',
    ].slice(0, MAX_RECOMMENDATIONS);
  }

  return DEFAULT_RECOMMENDATIONS.slice(0, MAX_RECOMMENDATIONS);
}

// --- Action list (from View in agent) ---

export interface ActionItemForList {
  id: string;
  title: string;
  category: string;
  impactPercent?: number;
}

export function getReportMessages(idGen: () => string): Message[] {
  return [
    {
      id: idGen(),
      role: 'agent',
      blocks: [{ type: 'textBubble', text: 'Here’s your store performance report for the last 30 days.' }],
    },
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'insightCard',
          sections: [
            { heading: 'Overall Sales:', lines: ['$120,000 total (+1.3% vs prior period)'] },
            { heading: 'Conversion:', lines: ['1.9% rate (+0.9%)', 'Target: 2.3%'] },
            { heading: 'AOV:', lines: ['$28 (+2.3%)', 'Target: $50'] },
            { heading: 'At-Risk Accounts:', lines: ['5 accounts need attention', 'Acme Corp, Beta Industrial showing decline'] },
            { heading: 'Slow-Moving Inventory:', lines: ['2 products with 0 sales in 90 days', 'Energy Drink 24-Pack, Protein Bars Box'] },
          ],
        },
      ],
    },
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'ctaRow',
          buttons: [
            { label: 'View Actions', actionId: 'open_actions' },
            { label: 'Summarize store performance', actionId: 'report_summarize' },
          ],
        },
      ],
    },
  ];
}

export function getActionListMessages(
  totalCount: number,
  overallImpact: number,
  items: ActionItemForList[],
  idGen: () => string
): Message[] {
  return [
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'textBubble',
          text: `You have ${totalCount} total available actions across all goals with an overall impact of ${overallImpact}% ▲`,
        },
      ],
    },
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'list',
          items: items.map((a) => ({
            title: a.title,
            meta: a.impactPercent != null ? `${a.impactPercent}% impact` : a.category,
            supporting: a.category,
          })),
        },
      ],
    },
    {
      id: idGen(),
      role: 'agent',
      blocks: [
        {
          type: 'ctaRow',
          buttons: [
            { label: 'View Actions', actionId: 'open_actions' },
            { label: 'View Report', actionId: 'open_report' },
          ],
        },
      ],
    },
  ];
}

function normalize(s: string): string {
  return s.trim().toLowerCase();
}
function matches(text: string, phrases: string[]): boolean {
  const n = normalize(text);
  return phrases.some((p) => n.includes(p.toLowerCase()));
}

// --- Account Health Monitor ---

function accountHealthBlocks(): Block[] {
  return [
    { type: 'textBubble', text: 'Here are the accounts that are at risk based on recent ordering patterns:' },
    {
      type: 'list',
      items: [
        { title: 'Acme Corp', meta: '45 days since last order • -40% YoY', supporting: 'At risk' },
        { title: 'Beta Industrial', meta: '32 days • -25%', supporting: 'At risk' },
        { title: 'Gamma Supplies', meta: '28 days • -18%', supporting: 'At risk' },
      ],
    },
    { type: 'textBubble', text: 'Would you like to run a win-back promotion for these accounts?' },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Win-back recommendation', actionId: 'agentic_smart_winback', variant: 'aiRecommendation' },
        { label: 'Draft targeted promotion', actionId: 'draft_winback' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
        { label: 'See what they stopped buying', actionId: 'account_dropoff_select' },
      ],
    },
  ];
}

// --- Account Product Drop-Off ---

function accountProductDropoffBlocks(accountName: string): Block[] {
  const droppedProducts = [
    { title: 'Energy Drink Pods 12-Pack', meta: 'Last ordered 52 days ago', supporting: 'Was top SKU' },
    { title: 'Protein Bars Box', meta: 'Last ordered 48 days ago', supporting: 'Repeat purchase item' },
  ];
  return [
    { type: 'textBubble', text: `Here's what ${accountName} stopped buying:` },
    { type: 'list', items: droppedProducts },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Recommendation for drop-off', actionId: 'agentic_smart_dropoff', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'draft_winback' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
      ],
    },
  ];
}

// --- Revenue Rescue (form first) ---

function revenueRescueFormBlocks(defaultDiscount: number): Block[] {
  return [
    {
      type: 'formCard',
      title: 'Win-back promotion',
      fields: [
        { id: 'target', label: 'Target', type: 'text', placeholder: 'Account or Buyer Group (e.g. Acme Corp)' },
        { id: 'discount', label: 'Discount %', type: 'number', placeholder: String(defaultDiscount) },
        { id: 'duration', label: 'Duration (days)', type: 'number', placeholder: '14' },
      ],
      submitLabel: 'Preview',
      submitActionId: 'revenue_rescue_preview',
    },
  ];
}

// --- Catalog Health ---

function catalogHealthBlocks(): Block[] {
  const activeNotReady = [
    { title: 'Widget Pro', meta: 'Missing: weight, dimensions', supporting: 'Active' },
    { title: 'Gadget X', meta: 'Missing: SEO title', supporting: 'Active' },
  ];
  return [
    { type: 'textBubble', text: 'Products active but not fully ready:' },
    { type: 'list', items: activeNotReady },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Catalog recommendation', actionId: 'agentic_smart_catalog', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'draft_winback' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
        { label: 'Fix attributes', actionId: 'catalog_fix_attributes' },
        { label: 'Generate SEO', actionId: 'seo_form_start' },
      ],
    },
  ];
}

// --- Strategic Insights ---

function strategicInsightsBlocks(): Block[] {
  const lowSelling = [
    { title: 'GoGood drinks', meta: 'Down 15% • 12 units sold', supporting: 'Low performer' },
    { title: 'Whole bean pods', meta: 'Down 12% • 8 units sold', supporting: 'Low performer' },
  ];
  return [
    { type: 'textBubble', text: 'Low-performing products:' },
    { type: 'list', items: lowSelling },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Promotion recommendation', actionId: 'agentic_smart_promotion', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'draft_promotion_low_selling' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
      ],
    },
  ];
}

// --- Smart Promotion (agentic recommendations) ---

function smartPromotionBlocks(): Block[] {
  const recommendations = [
    {
      title: 'Win-back 10% for at-risk accounts',
      meta: 'Acme Corp, Beta Industrial, Gamma Supplies • 14 days',
      supporting: 'Re-engage 3 accounts • ~15% impact',
      actionId: 'draft_winback',
      actionLabel: 'Apply',
    },
    {
      title: 'Clearance 15% for slow-moving inventory',
      meta: 'Energy Drink 24-Pack, Protein Bars Box • 7 days',
      supporting: 'Move 2 products • ~12% impact',
      actionId: 'draft_promotion_low_selling',
      actionLabel: 'Apply',
    },
    {
      title: 'Bundle discount for low-sellers',
      meta: 'GoGood drinks + Whole bean pods • 10% off',
      supporting: 'Improve sell-through • ~7% impact',
      actionId: 'merch_create_bundle',
      actionLabel: 'Apply',
    },
  ];
  return [
    { type: 'textBubble', text: 'Based on your store data, here are recommended promotions you can apply:' },
    { type: 'list', items: recommendations },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Smart Promotion', actionId: 'agentic_smart_promotion', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'revenue_rescue_start' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
      ],
    },
  ];
}

// --- Smart Clearance (what can be smartly moved to clearance) ---

function smartClearanceBlocks(): Block[] {
  const items = [
    {
      title: 'Energy Drink 24-Pack',
      meta: '120 units • 95 days • 0 sales',
      supporting: 'Best candidate for clearance • ~12% impact',
      actionId: 'move_clearance',
      actionLabel: 'Move to clearance',
    },
    {
      title: 'Protein Bars Box',
      meta: '80 units • 110 days • 0 sales',
      supporting: 'Repeat purchase item • ~8% impact',
      actionId: 'move_clearance',
      actionLabel: 'Move to clearance',
    },
  ];
  return [
    { type: 'textBubble', text: 'Here’s what can be smartly moved to clearance based on inventory age and velocity:' },
    { type: 'list', items },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Clearance recommendation', actionId: 'agentic_smart_clearance', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'draft_promotion_low_selling' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
        { label: 'Add to Clearance', actionId: 'move_clearance' },
      ],
    },
  ];
}

// --- Smart Boost (what can be boosted in search results) ---

function smartBoostBlocks(): Block[] {
  const items = [
    {
      title: 'GoGood drinks',
      meta: 'Low visibility • 12 units sold',
      supporting: 'Boost in Energy Drinks category • ~15% lift',
      actionId: 'strategic_boost_search',
      actionLabel: 'Boost',
    },
    {
      title: 'Whole bean pods',
      meta: 'Below category average',
      supporting: 'Improve search rank for “coffee pods” • ~10% lift',
      actionId: 'strategic_boost_search',
      actionLabel: 'Boost',
    },
    {
      title: 'Energy Drink Pods 12-Pack',
      meta: 'Top SKU for at-risk accounts',
      supporting: 'Feature in related search • ~8% lift',
      actionId: 'strategic_boost_search',
      actionLabel: 'Boost',
    },
  ];
  return [
    { type: 'textBubble', text: 'Based on search performance and conversion, here’s what can be boosted in search results:' },
    { type: 'list', items },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Smart boost', actionId: 'agentic_smart_boost', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'draft_promotion_low_selling' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
      ],
    },
  ];
}

// --- Smart Win-back (at-risk accounts, re-engage) ---

function smartWinbackBlocks(): Block[] {
  const items = [
    {
      title: 'Win-back 10% for Acme Corp, Beta Industrial, Gamma Supplies',
      meta: '14 days • Re-engage 3 accounts',
      supporting: '~15% impact',
      actionId: 'draft_winback',
      actionLabel: 'Apply',
    },
    {
      title: 'See what they stopped buying',
      meta: 'Product drop-off by account',
      supporting: 'Targeted bundles or promotions',
      actionId: 'account_dropoff_select',
      actionLabel: 'View',
    },
  ];
  return [
    { type: 'textBubble', text: 'Here are win-back recommendations for your at-risk accounts:' },
    { type: 'list', items },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Win-back recommendation', actionId: 'agentic_smart_winback', variant: 'aiRecommendation' },
        { label: 'Draft targeted promotion', actionId: 'draft_winback' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
        { label: 'See what they stopped buying', actionId: 'account_dropoff_select' },
      ],
    },
  ];
}

// --- Smart Catalog (products not fully ready → fix / SEO) ---

function smartCatalogBlocks(): Block[] {
  const items = [
    {
      title: 'Widget Pro',
      meta: 'Missing: weight, dimensions',
      supporting: 'Fix attributes to enable shipping',
      actionId: 'catalog_fix_attributes',
      actionLabel: 'Fix',
    },
    {
      title: 'Gadget X',
      meta: 'Missing: SEO title',
      supporting: 'Generate SEO to improve discoverability',
      actionId: 'seo_form_start',
      actionLabel: 'Generate',
    },
  ];
  return [
    { type: 'textBubble', text: 'Products that can be improved for better readiness and discoverability:' },
    { type: 'list', items },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Catalog recommendation', actionId: 'agentic_smart_catalog', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'draft_winback' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
        { label: 'Fix attributes', actionId: 'catalog_fix_attributes' },
        { label: 'Generate SEO', actionId: 'seo_form_start' },
      ],
    },
  ];
}

// --- Smart Drop-off (what account stopped buying, re-engage) ---

function smartDropoffBlocks(): Block[] {
  const items = [
    {
      title: 'Energy Drink Pods 12-Pack',
      meta: 'Last ordered 52 days ago • Was top SKU',
      supporting: 'Draft win-back or bundle',
      actionId: 'draft_winback',
      actionLabel: 'Draft promotion',
    },
    {
      title: 'Protein Bars Box',
      meta: 'Last ordered 48 days ago • Repeat purchase item',
      supporting: 'Create bundle with related products',
      actionId: 'merch_create_bundle',
      actionLabel: 'Create bundle',
    },
  ];
  return [
    { type: 'textBubble', text: 'Based on what this account stopped buying, here are ways to re-engage:' },
    { type: 'list', items },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Recommendation for drop-off', actionId: 'agentic_smart_dropoff', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'draft_winback' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
      ],
    },
  ];
}

// --- Merch Ops (form → preview → confirm) ---

function merchOpsFormBlocks(userText: string): Block[] {
  const t = userText.toLowerCase();
  if (t.includes('category')) {
    return [
      {
        type: 'formCard',
        title: 'Create category',
        fields: [
          { id: 'name', label: 'Category name', type: 'text', placeholder: 'e.g. Summer Sale' },
          { id: 'parent', label: 'Parent (optional)', type: 'text', placeholder: 'Root' },
        ],
        submitLabel: 'Preview',
        submitActionId: 'merch_confirm_create_category',
      },
    ];
  }
  if (t.includes('price') || t.includes('bulk')) {
    return [
      {
        type: 'formCard',
        title: 'Update price',
        fields: [
          { id: 'products', label: 'Products (SKU or comma list)', type: 'text', placeholder: 'e.g. WID-001' },
          { id: 'adjustment', label: 'Adjustment', type: 'text', placeholder: 'e.g. +10% or $25' },
        ],
        submitLabel: 'Preview',
        submitActionId: 'merch_confirm_bulk_price',
      },
    ];
  }
  if (t.includes('buyer group') || t.includes('assign')) {
    return [
      {
        type: 'formCard',
        title: 'Assign buyer group',
        fields: [
          { id: 'products', label: 'Products (SKU or comma list)', type: 'text', placeholder: 'e.g. WID-001' },
          { id: 'group', label: 'Buyer group', type: 'text', placeholder: 'e.g. Enterprise' },
        ],
        submitLabel: 'Preview',
        submitActionId: 'merch_confirm_assign_group',
      },
    ];
  }
  return [
    {
      type: 'formCard',
      title: 'Merchandising action',
      fields: [
        { id: 'action', label: 'Action', type: 'text', placeholder: 'create category, update price, etc.' },
      ],
      submitLabel: 'Continue',
      submitActionId: 'merch_ops_continue',
    },
  ];
}

// --- SEO & Content ---

function seoFormBlocks(): Block[] {
  return [
    {
      type: 'formCard',
      title: 'Generate SEO',
      fields: [
        { id: 'product', label: 'Product (SKU or name)', type: 'text', placeholder: 'e.g. WID-001' },
        { id: 'keywords', label: 'Keywords', type: 'text', placeholder: 'comma-separated' },
      ],
      submitLabel: 'Generate',
      submitActionId: 'seo_generate_preview',
    },
  ];
}

// --- Inventory Intelligence ---

function inventoryAgentBlocks(): Block[] {
  return [
    { type: 'textBubble', text: "Here's inventory that is not selling and tying up stock:" },
    {
      type: 'list',
      items: [
        { title: 'Energy Drink 24-Pack', meta: '120 units • 95 days • 0 sales', supporting: 'Dead stock' },
        { title: 'Protein Bars Box', meta: '80 units • 110 days • 0 sales', supporting: 'Dead stock' },
      ],
    },
    { type: 'textBubble', text: 'Would you like to take action on these?' },
    {
      type: 'ctaRow',
      buttons: [
        { label: 'Clearance recommendation', actionId: 'agentic_smart_clearance', variant: 'aiRecommendation' },
        { label: 'Draft promotion', actionId: 'draft_promotion_low_selling' },
        { label: 'Create bundle', actionId: 'merch_create_bundle' },
        { label: 'Boost in search', actionId: 'strategic_boost_search' },
        { label: 'Add to Clearance', actionId: 'move_clearance' },
      ],
    },
  ];
}

// --- User message + agent response (intent → blocks) ---

export type EditContext = 'winback' | 'low_selling' | null;

/** Parse discount % and duration (days) from user text. e.g. "15% for 7 days", "20%", "7 days" */
function parsePromotionEdit(text: string): { discount?: number; duration?: number } {
  const result: { discount?: number; duration?: number } = {};
  const discountMatch = text.match(/(\d+)\s*%/);
  if (discountMatch) result.discount = Math.min(100, Math.max(1, parseInt(discountMatch[1], 10)));
  const durationMatch = text.match(/(\d+)\s*days?/i);
  if (durationMatch) result.duration = Math.min(365, Math.max(1, parseInt(durationMatch[1], 10)));
  return result;
}

export function getResponseForUserMessage(
  userText: string,
  idGen: () => string,
  options?: { editContext?: EditContext }
): { userMessage: Message; agentMessages: Message[]; clearEditContext?: boolean } {
  const uid = idGen();
  const userMessage: Message = {
    id: uid,
    role: 'user',
    blocks: [{ type: 'textBubble', text: userText.trim() }],
  };

  const editContext = options?.editContext ?? null;
  if (editContext) {
    const parsed = parsePromotionEdit(userText);
    const hasDiscount = parsed.discount != null;
    const hasDuration = parsed.duration != null;
    if (hasDiscount || hasDuration) {
      const defaultDiscount = editContext === 'winback' ? 10 : 15;
      const defaultDuration = editContext === 'winback' ? 14 : 7;
      const discount = parsed.discount ?? defaultDiscount;
      const duration = parsed.duration ?? defaultDuration;
      const targetLabel = editContext === 'winback' ? 'Target Accounts' : 'Products';
      const targetValue = editContext === 'winback' ? 'Acme Corp, Beta Industrial' : 'Energy Drink 24-Pack, Protein Bars Box';
      const title = editContext === 'winback' ? 'Draft promotion (edited)' : 'Draft promotion (low-selling items, edited)';
      const note = editContext === 'winback'
        ? 'This promotion is designed to re-engage inactive buyers.'
        : 'This promotion is designed to improve sell-through for slow-moving inventory.';
      const editActionId = editContext === 'winback' ? 'edit_winback' : 'edit_promotion_low_selling';
      const cancelActionId = editContext === 'winback' ? 'cancel_winback' : 'cancel_promotion_low_selling';
      const confirmActionId = editContext === 'winback' ? 'confirm_winback' : 'confirm_promotion_low_selling';

      return {
        userMessage,
        agentMessages: [
          {
            id: idGen(),
            role: 'agent',
            blocks: [
              {
                type: 'previewCard',
                title,
                fields: [
                  { label: 'Discount', value: `${discount}%` },
                  { label: 'Duration', value: `${duration} days` },
                  { label: targetLabel, value: targetValue },
                ],
                note,
              },
              {
                type: 'confirmBar',
                buttons: [
                  { label: 'Confirm', actionId: confirmActionId, variant: 'primary' },
                  { label: 'Edit', actionId: editActionId },
                  { label: 'Cancel', actionId: cancelActionId },
                ],
              },
            ],
          },
        ],
        clearEditContext: true,
      };
    }
    return {
      userMessage,
      agentMessages: [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'textBubble',
              text: "I couldn't parse that. Please enter the discount % and duration (e.g., '15% for 7 days'). You can enter just one, e.g. '20%' or '14 days'.",
            },
          ],
        },
      ],
    };
  }

  const { intent, entities } = routeUserIntent(userText);

  if (intent === 'account_health') {
    return {
      userMessage,
      agentMessages: [{ id: idGen(), role: 'agent', blocks: accountHealthBlocks() }],
    };
  }

  if (intent === 'account_product_dropoff') {
    return {
      userMessage,
      agentMessages: [{ id: idGen(), role: 'agent', blocks: accountProductDropoffBlocks(entities.accountName ?? 'Acme Corp') }],
    };
  }

  if (intent === 'inventory') {
    return {
      userMessage,
      agentMessages: [{ id: idGen(), role: 'agent', blocks: inventoryAgentBlocks() }],
    };
  }

  if (intent === 'add_to_clearance') {
    return {
      userMessage,
      agentMessages: [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'previewCard',
              title: 'Move to Clearance',
              fields: [
                { label: 'Category', value: 'Clearance' },
                { label: 'Products', value: 'Energy Drink 24-Pack, Protein Bars Box' },
              ],
              note: 'They will be easier to discover and can be discounted later.',
            },
            {
              type: 'confirmBar',
              buttons: [
                { label: 'Confirm', actionId: 'confirm_clearance', variant: 'primary' },
                { label: 'Cancel', actionId: 'cancel_clearance' },
              ],
            },
          ],
        },
      ],
    };
  }

  if (intent === 'revenue_rescue') {
    return {
      userMessage,
      agentMessages: [{ id: idGen(), role: 'agent', blocks: revenueRescueFormBlocks(entities.discountPercent ?? 10) }],
    };
  }

  if (intent === 'catalog_health') {
    return {
      userMessage,
      agentMessages: [{ id: idGen(), role: 'agent', blocks: catalogHealthBlocks() }],
    };
  }

  if (intent === 'strategic_insights') {
    return {
      userMessage,
      agentMessages: [{ id: idGen(), role: 'agent', blocks: strategicInsightsBlocks() }],
    };
  }

  if (intent === 'merch_ops') {
    return {
      userMessage,
      agentMessages: [{ id: idGen(), role: 'agent', blocks: merchOpsFormBlocks(userText) }],
    };
  }

  if (intent === 'seo_content') {
    return {
      userMessage,
      agentMessages: [{ id: idGen(), role: 'agent', blocks: seoFormBlocks() }],
    };
  }

  if (intent === 'store_performance' || matches(userText, ['summarize account', 'summarize', 'summarize store performance', 'store performance'])) {
    return {
      userMessage,
      agentMessages: [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'insightCard',
              sections: [
                { heading: 'Sales:', lines: ['Up 1.3% to $120,000'] },
                { heading: 'Top Performers:', lines: ['Energy drink pods, YetiBars'] },
                { heading: 'Opportunities:', lines: ['At-risk accounts', 'Slow-moving inventory'] },
              ],
            },
            {
              type: 'ctaRow',
              buttons: [
                { label: 'Accounts at risk', actionId: 'intent_account_health' },
                { label: 'Dead stock', actionId: 'intent_inventory' },
              ],
            },
          ],
        },
      ],
    };
  }
  if (matches(userText, ['show related opportunities', 'related opportunities'])) {
    return {
      userMessage,
      agentMessages: [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            { type: 'textBubble', text: 'Related opportunities:' },
            {
              type: 'list',
              items: [
                { title: 'Win-back', meta: 'At-risk accounts', supporting: 'Re-engage' },
                { title: 'Clearance', meta: 'Slow-moving products', supporting: 'Move stock' },
              ],
            },
            {
              type: 'ctaRow',
              buttons: [
                { label: 'Accounts at risk', actionId: 'intent_account_health' },
                { label: 'Dead stock', actionId: 'intent_inventory' },
              ],
            },
          ],
        },
      ],
    };
  }
  if (matches(userText, ['show top opportunities', 'top opportunities'])) {
    return {
      userMessage,
      agentMessages: [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            { type: 'textBubble', text: 'Top opportunities:' },
            {
              type: 'ctaRow',
              buttons: [
                { label: 'Accounts at risk', actionId: 'intent_account_health' },
                { label: 'Dead stock', actionId: 'intent_inventory' },
              ],
            },
          ],
        },
      ],
    };
  }

  if (matches(userText, ['how is my store', 'store performing'])) {
    return {
      userMessage,
      agentMessages: [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'insightCard',
              sections: [
                { heading: 'Sales:', lines: ['Up 1.3% to $120,000'] },
                { heading: 'Top:', lines: ['Energy drink pods, YetiBars up 10% MoM'] },
                { heading: 'Lowest:', lines: ['GoGood drinks, Whole bean pods down 15%'] },
              ],
            },
          ],
        },
      ],
    };
  }

  return {
    userMessage,
    agentMessages: [
      {
        id: idGen(),
        role: 'agent',
        blocks: [
          {
            type: 'textBubble',
            text: 'Try "Which accounts are at risk?", "Dead stock", or "Create 10% promotion".',
          },
        ],
      },
    ],
  };
}

// --- Form submit → preview + confirm (payload required) ---

export function getResponseForFormSubmit(
  actionId: string,
  payload: Record<string, unknown>,
  idGen: () => string
): Message[] {
  if (actionId === 'revenue_rescue_preview') {
    const target = String(payload.target || 'Acme Corp').trim() || 'Acme Corp';
    const discount = String(payload.discount || '10').trim() || '10';
    const duration = String(payload.duration || '14').trim() || '14';
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [
          {
            type: 'previewCard',
            title: 'Win-back promotion',
            fields: [
              { label: 'Target', value: target },
              { label: 'Discount', value: `${discount}%` },
              { label: 'Duration', value: `${duration} days` },
            ],
            note: 'This promotion will re-engage inactive buyers.',
          },
          {
            type: 'confirmBar',
            buttons: [
              { label: 'Confirm', actionId: 'confirm_revenue_rescue', variant: 'primary' },
              { label: 'Edit', actionId: 'edit_revenue_rescue' },
              { label: 'Cancel', actionId: 'cancel_revenue_rescue' },
            ],
          },
        ],
      },
    ];
  }
  if (actionId === 'merch_confirm_create_category') {
    const name = String(payload.name || '').trim() || 'New Category';
    const parent = String(payload.parent || 'Root').trim() || 'Root';
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [
          {
            type: 'previewCard',
            title: 'Create category',
            fields: [
              { label: 'Name', value: name },
              { label: 'Parent', value: parent },
            ],
            note: 'Category will be created and available for product assignment.',
          },
          {
            type: 'confirmBar',
            buttons: [
              { label: 'Confirm', actionId: 'confirm_merch_category', variant: 'primary' },
              { label: 'Cancel', actionId: 'cancel_merch_category' },
            ],
          },
        ],
      },
    ];
  }
  if (actionId === 'merch_confirm_bulk_price') {
    const products = String(payload.products || '').trim() || '—';
    const adjustment = String(payload.adjustment || '').trim() || '—';
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [
          {
            type: 'previewCard',
            title: 'Bulk price update',
            fields: [
              { label: 'Products', value: products },
              { label: 'Adjustment', value: adjustment },
            ],
            note: 'Prices will be updated across the selected products.',
          },
          {
            type: 'confirmBar',
            buttons: [
              { label: 'Confirm', actionId: 'confirm_merch_price', variant: 'primary' },
              { label: 'Cancel', actionId: 'cancel_merch_price' },
            ],
          },
        ],
      },
    ];
  }
  if (actionId === 'merch_confirm_assign_group') {
    const products = String(payload.products || '').trim() || '—';
    const group = String(payload.group || '').trim() || '—';
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [
          {
            type: 'previewCard',
            title: 'Assign buyer group',
            fields: [
              { label: 'Products', value: products },
              { label: 'Group', value: group },
            ],
            note: 'Products will be assigned to this buyer group.',
          },
          {
            type: 'confirmBar',
            buttons: [
              { label: 'Confirm', actionId: 'confirm_merch_assign_group', variant: 'primary' },
              { label: 'Cancel', actionId: 'cancel_merch_assign_group' },
            ],
          },
        ],
      },
    ];
  }
  if (actionId === 'merch_confirm_create_bundle') {
    const name = String(payload.name || '').trim() || 'New Bundle';
    const products = String(payload.products || '').trim() || '—';
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [
          {
            type: 'previewCard',
            title: 'Create bundle',
            fields: [
              { label: 'Name', value: name },
              { label: 'Products', value: products },
            ],
            note: 'Bundle will be created and available for purchase.',
          },
          {
            type: 'confirmBar',
            buttons: [
              { label: 'Confirm', actionId: 'confirm_merch_bundle', variant: 'primary' },
              { label: 'Cancel', actionId: 'cancel_merch_bundle' },
            ],
          },
        ],
      },
    ];
  }
  if (actionId === 'seo_generate_preview') {
    const product = String(payload.product || '').trim() || '—';
    const keywords = String(payload.keywords || '').trim() || '—';
    const generated = `Optimized title and meta for ${product} with keywords: ${keywords}. Ready to apply.`;
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [
          {
            type: 'previewCard',
            title: 'Generated SEO content',
            fields: [
              { label: 'Product', value: product },
              { label: 'Preview', value: generated },
            ],
            note: 'Review and confirm to apply to product.',
          },
          {
            type: 'confirmBar',
            buttons: [
              { label: 'Apply', actionId: 'confirm_seo', variant: 'primary' },
              { label: 'Cancel', actionId: 'cancel_seo' },
            ],
          },
        ],
      },
    ];
  }
  return [];
}

// --- Form confirm → success (payload required for coupon etc.) ---

export function getResponseForFormConfirm(
  actionId: string,
  payload: Record<string, unknown>,
  idGen: () => string
): Message[] {
  if (actionId === 'confirm_revenue_rescue') {
    const target = String(payload.target || 'Acme Corp').trim() || 'Acme Corp';
    const discount = String(payload.discount || '10').trim() || '10';
    const slug = target.replace(/\s+/g, '-').replace(/[^A-Za-z0-9-]/g, '').toUpperCase().slice(0, 10) || 'ACME';
    const coupon = `WINBACK-${slug}-${discount}`;
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [{ type: 'textBubble', text: `Done. Promotion created. Coupon: ${coupon}` }],
      },
    ];
  }
  if (actionId === 'confirm_merch_category') {
    const name = String(payload.name || 'New Category').trim();
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [{ type: 'textBubble', text: `Done. Category "${name}" created.` }],
      },
    ];
  }
  if (actionId === 'confirm_merch_price') {
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [{ type: 'textBubble', text: 'Done. Prices updated.' }],
      },
    ];
  }
  if (actionId === 'confirm_seo') {
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [{ type: 'textBubble', text: 'Done. SEO content applied to product.' }],
      },
    ];
  }
  if (actionId === 'confirm_merch_bundle') {
    const name = String(payload.name || 'New Bundle').trim();
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [{ type: 'textBubble', text: `Done. Bundle "${name}" created.` }],
      },
    ];
  }
  if (actionId === 'confirm_merch_assign_group') {
    return [
      {
        id: idGen(),
        role: 'agent',
        blocks: [{ type: 'textBubble', text: 'Done. Buyer group assigned.' }],
      },
    ];
  }
  return [];
}

// --- Button / action → new agent message(s) ---

export function getResponseForButton(
  actionId: string,
  idGen: () => string
): Message[] {
  switch (actionId) {
    case 'open_actions':
      return [];
    case 'open_report':
      return [];

    case 'report_summarize':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'textBubble',
              text: 'Overall Sales for Alpine B2B increased by 1.3% to $120,000. Top performers: Energy drink pods and YetiBars up 10% MoM; Energy Drinks and Supplements up 5% MoM. Lowest: GoGood drinks and Whole bean pods down 15%.',
            },
          ],
        },
      ];

    case 'draft_winback':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'previewCard',
              title: 'Draft promotion',
              fields: [
                { label: 'Discount', value: '10%' },
                { label: 'Duration', value: '14 days' },
                { label: 'Target Accounts', value: 'Acme Corp, Beta Industrial' },
              ],
              note: 'This promotion is designed to re-engage inactive buyers.',
            },
            {
              type: 'confirmBar',
              buttons: [
                { label: 'Confirm', actionId: 'confirm_winback', variant: 'primary' },
                { label: 'Edit', actionId: 'edit_winback' },
                { label: 'Cancel', actionId: 'cancel_winback' },
              ],
            },
          ],
        },
      ];

    case 'confirm_winback':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [{ type: 'textBubble', text: 'Done. Promotion created. Coupon: WINBACK-ACME-10' }],
        },
      ];

    case 'edit_winback':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'textBubble',
              text: 'What would you like to change? Type the discount % and duration in the chat (e.g., "15% for 7 days"). You can enter just one value, e.g. "20%" or "14 days".',
            },
            {
              type: 'ctaRow',
              buttons: [{ label: 'Back to preview', actionId: 'edit_winback_back' }],
            },
          ],
        },
      ];

    case 'edit_winback_back':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'previewCard',
              title: 'Draft promotion',
              fields: [
                { label: 'Discount', value: '10%' },
                { label: 'Duration', value: '14 days' },
                { label: 'Target Accounts', value: 'Acme Corp, Beta Industrial' },
              ],
              note: 'This promotion is designed to re-engage inactive buyers.',
            },
            {
              type: 'confirmBar',
              buttons: [
                { label: 'Confirm', actionId: 'confirm_winback', variant: 'primary' },
                { label: 'Edit', actionId: 'edit_winback' },
                { label: 'Cancel', actionId: 'cancel_winback' },
              ],
            },
          ],
        },
      ];

    case 'cancel_winback':
      return [];

    case 'draft_promotion_low_selling':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'previewCard',
              title: 'Draft promotion (low-selling items)',
              fields: [
                { label: 'Discount', value: '15%' },
                { label: 'Duration', value: '7 days' },
                { label: 'Products', value: 'Energy Drink 24-Pack, Protein Bars Box' },
              ],
              note: 'This promotion is designed to improve sell-through for slow-moving inventory.',
            },
            {
              type: 'confirmBar',
              buttons: [
                { label: 'Confirm', actionId: 'confirm_promotion_low_selling', variant: 'primary' },
                { label: 'Edit', actionId: 'edit_promotion_low_selling' },
                { label: 'Cancel', actionId: 'cancel_promotion_low_selling' },
              ],
            },
          ],
        },
      ];

    case 'edit_promotion_low_selling':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'textBubble',
              text: 'What would you like to change? Type the discount % and duration in the chat (e.g., "20% for 14 days"). You can enter just one value, e.g. "20%" or "14 days".',
            },
            {
              type: 'ctaRow',
              buttons: [{ label: 'Back to preview', actionId: 'edit_promotion_low_selling_back' }],
            },
          ],
        },
      ];

    case 'edit_promotion_low_selling_back':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'previewCard',
              title: 'Draft promotion (low-selling items)',
              fields: [
                { label: 'Discount', value: '15%' },
                { label: 'Duration', value: '7 days' },
                { label: 'Products', value: 'Energy Drink 24-Pack, Protein Bars Box' },
              ],
              note: 'This promotion is designed to improve sell-through for slow-moving inventory.',
            },
            {
              type: 'confirmBar',
              buttons: [
                { label: 'Confirm', actionId: 'confirm_promotion_low_selling', variant: 'primary' },
                { label: 'Edit', actionId: 'edit_promotion_low_selling' },
                { label: 'Cancel', actionId: 'cancel_promotion_low_selling' },
              ],
            },
          ],
        },
      ];

    case 'confirm_promotion_low_selling':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'textBubble',
              text: "Done. Your promotion for these products has been created and saved as a draft.\n\nWould you like to move them to Clearance as well or attach to a campaign?",
            },
          ],
        },
      ];

    case 'cancel_promotion_low_selling':
      return [];

    case 'move_clearance':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'previewCard',
              title: 'Move to Clearance',
              fields: [
                { label: 'Category', value: 'Clearance' },
                { label: 'Products', value: 'Energy Drink 24-Pack, Protein Bars Box' },
              ],
              note: 'They will be easier to discover and can be discounted later.',
            },
            {
              type: 'confirmBar',
              buttons: [
                { label: 'Confirm', actionId: 'confirm_clearance', variant: 'primary' },
                { label: 'Cancel', actionId: 'cancel_clearance' },
              ],
            },
          ],
        },
      ];

    case 'confirm_clearance':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'textBubble',
              text: "Done. These products are now part of your Clearance category.\n\nWould you like to create a bundle or apply a discount to improve sell-through?",
            },
          ],
        },
      ];

    case 'cancel_clearance':
      return [];

    case 'intent_account_health':
      return [{ id: idGen(), role: 'agent', blocks: accountHealthBlocks() }];

    case 'intent_inventory':
      return [{ id: idGen(), role: 'agent', blocks: inventoryAgentBlocks() }];

    case 'account_dropoff_select':
      return [{ id: idGen(), role: 'agent', blocks: accountProductDropoffBlocks('Acme Corp') }];

    case 'merch_create_bundle':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'formCard',
              title: 'Create bundle',
              fields: [
                { id: 'name', label: 'Bundle name', type: 'text', placeholder: 'e.g. Energy Starter Pack' },
                { id: 'products', label: 'Products (comma-separated)', type: 'text', placeholder: 'SKU-001, SKU-002' },
              ],
              submitLabel: 'Preview',
              submitActionId: 'merch_confirm_create_bundle',
            },
          ],
        },
      ];

    case 'strategic_boost_search':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'previewCard',
              title: 'Boost in search',
              fields: [
                { label: 'Products', value: 'GoGood drinks, Whole bean pods' },
                { label: 'Boost', value: 'Priority placement in search' },
              ],
              note: 'Products will appear higher in search results.',
            },
            {
              type: 'confirmBar',
              buttons: [
                { label: 'Confirm', actionId: 'confirm_boost_search', variant: 'primary' },
                { label: 'Cancel', actionId: 'cancel_boost_search' },
              ],
            },
          ],
        },
      ];

    case 'confirm_boost_search':
      return [{ id: idGen(), role: 'agent', blocks: [{ type: 'textBubble', text: 'Done. Search boost applied.' }] }];

    case 'cancel_boost_search':
      return [];

    case 'catalog_fix_attributes':
      return [
        {
          id: idGen(),
          role: 'agent',
          blocks: [
            {
              type: 'textBubble',
              text: 'Fix attributes in bulk for Widget Pro, Gadget X?',
            },
            {
              type: 'ctaRow',
              buttons: [
                { label: 'Yes, fix', actionId: 'confirm_fix_attributes' },
                { label: 'Cancel', actionId: 'cancel_fix_attributes' },
              ],
            },
          ],
        },
      ];

    case 'confirm_fix_attributes':
      return [{ id: idGen(), role: 'agent', blocks: [{ type: 'textBubble', text: 'Done. Attributes updated.' }] }];

    case 'cancel_fix_attributes':
      return [];

    case 'seo_form_start':
      return [{ id: idGen(), role: 'agent', blocks: seoFormBlocks() }];

    case 'agentic_smart_promotion':
      return [{ id: idGen(), role: 'agent', blocks: smartPromotionBlocks() }];

    case 'agentic_smart_clearance':
      return [{ id: idGen(), role: 'agent', blocks: smartClearanceBlocks() }];

    case 'agentic_smart_boost':
      return [{ id: idGen(), role: 'agent', blocks: smartBoostBlocks() }];

    case 'agentic_smart_winback':
      return [{ id: idGen(), role: 'agent', blocks: smartWinbackBlocks() }];

    case 'agentic_smart_catalog':
      return [{ id: idGen(), role: 'agent', blocks: smartCatalogBlocks() }];

    case 'agentic_smart_dropoff':
      return [{ id: idGen(), role: 'agent', blocks: smartDropoffBlocks() }];

    case 'revenue_rescue_start':
      return [{ id: idGen(), role: 'agent', blocks: revenueRescueFormBlocks(10) }];

    case 'edit_revenue_rescue':
      return [{ id: idGen(), role: 'agent', blocks: revenueRescueFormBlocks(10) }];

    case 'cancel_revenue_rescue':
    case 'cancel_merch_category':
    case 'cancel_merch_price':
    case 'cancel_merch_bundle':
    case 'cancel_merch_assign_group':
    case 'cancel_seo':
      return [{ id: idGen(), role: 'agent', blocks: [{ type: 'textBubble', text: 'Cancelled.' }] }];

    default:
      return [];
  }
}

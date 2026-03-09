/**
 * Demo Agent — deterministic responses and flows.
 * Uses EXACT scripts; no wording changes.
 */

import {
  DEMO_ACCOUNTS,
  DEMO_PRODUCTS,
  DEMO_TREND,
} from './demoAgentData';

export type AgentMessage = {
  content: string;
  buttons?: { id: string; label: string }[];
  stateKey?: string;
  isCard?: boolean;
};

/** Normalize user input for intent matching */
function normalizeInput(s: string): string {
  return s.trim().toLowerCase();
}

function matchesIntent(input: string, phrases: string[]): boolean {
  const n = normalizeInput(input);
  return phrases.some((p) => n.includes(p.toLowerCase()));
}

/** Daily brief — exact script (3 parts + card + buttons + recommended prompts) */
export function getDailyBrief(): AgentMessage[] {
  return [
    {
      content: 'Hi Lisa. How can I help you today?',
    },
    {
      content: "Here are detailed insights for last week's sales by category and products.",
    },
    {
      content: `Overall Sales for Alpine B2B:
Increased by 1.3% to $120,000

Top Performers:
Products: Energy drink pods and YetiBars are up 10% MoM
Categories: Energy Drinks and Supplements are up 5% MoM

Lowest Performers:
Products: GoGood drinks and Whole bean pods are down 15%

Emerging Trend:
${DEMO_TREND}

Added Insight:
You added 50 new products to the store and many of them are not getting sold`,
      isCard: true,
      buttons: [
        { id: 'view_actions', label: 'View Actions' },
        { id: 'view_report', label: 'View Report' },
      ],
      stateKey: 'daily_brief_done',
    },
  ];
}

/** Recommended prompts shown after daily brief */
export const DAILY_BRIEF_RECOMMENDED_PROMPTS = [
  'How is my store performing?',
  'Which top accounts are stopping to buy?',
  'What inventory is not selling?',
  'Show low selling products',
];

/** Response for user message + optional previous state */
export function getResponseForUserMessage(
  userText: string,
  _lastState?: string
): AgentMessage[] {
  // At-risk accounts (exact script: Acme/Beta format, Gamma different)
  if (
    matchesIntent(userText, [
      'which top accounts',
      'accounts are stopping',
      'stopping to buy',
      'at risk',
    ])
  ) {
    const acme = DEMO_ACCOUNTS[0];
    const beta = DEMO_ACCOUNTS[1];
    const list = `${acme.name} is down 40% and hasn't ordered in 45 days\n\n${beta.name} is down 25% and hasn't ordered in 32 days\n\nGamma Supplies is showing a decline in repeat purchases`;
    return [
      {
        content: `Here are the accounts that are at risk based on recent activity:

${list}

These accounts are at risk due to reduced ordering activity and declining revenue trends.`,
      },
      {
        content: 'Would you like to run a win-back promotion for these accounts?',
        buttons: [{ id: 'draft_winback', label: 'Draft 10% Win-Back Promotion' }],
        stateKey: 'at_risk_suggest',
      },
    ];
  }

  // Slow-moving / inventory not selling
  if (
    matchesIntent(userText, [
      'what inventory',
      'inventory is not selling',
      'not selling',
      'slow moving',
    ])
  ) {
    const noSales = DEMO_PRODUCTS.filter((p) => p.salesLast90Days === 0);
    const list = noSales
      .map(
        (p) =>
          `${p.name} — ${p.inventory} units in stock, sitting for ${p.inventoryAge} days`
      )
      .join('\n\n');
    return [
      {
        content: `Here are products that have not sold in the last 90 days:

${list}

These products are tying up inventory without generating revenue.`,
      },
      {
        content: 'Would you like to move these products to a clearance category?',
        buttons: [{ id: 'move_clearance', label: 'Move to Clearance' }],
        stateKey: 'inventory_suggest',
      },
    ];
  }

  // Low selling products
  if (
    matchesIntent(userText, [
      'show low selling',
      'low selling products',
      'low performing',
    ])
  ) {
    const low = DEMO_PRODUCTS.filter((p) => p.salesLast90Days === 0);
    const list = low.map((p) => p.name).join('\n\n');
    return [
      {
        content: `Here are some of your low performing products:

${list}

These products have low visibility and low sales.`,
      },
      {
        content: 'Would you like to improve their performance?',
        buttons: [
          { id: 'create_bundle', label: 'Create bundle' },
          { id: 'generate_seo', label: 'Generate SEO content' },
        ],
        stateKey: 'low_selling_suggest',
      },
    ];
  }

  // Summarize account (e.g. from initial Figma pill)
  if (matchesIntent(userText, ['summarize account', 'summarize'])) {
    return [
      {
        content: `Here’s a quick summary for Alpine B2B:

Sales are up 1.3% to $120,000. Top performers: Energy drink pods and YetiBars. Watch for at-risk accounts and slow-moving inventory — use the prompts below to drill in.`,
      },
    ];
  }

  // Related / top opportunities (from initial Figma pills)
  if (matchesIntent(userText, ['show related opportunities', 'related opportunities'])) {
    return [
      {
        content: 'Related opportunities for your store: win-back for at-risk accounts (Acme Corp, Beta Industrial), clearance for slow-moving products (Energy Drink 24-Pack, Protein Bars Box). Want me to draft a win-back promotion or move items to clearance?',
      },
    ];
  }
  if (matchesIntent(userText, ['show top opportunities', 'top opportunities'])) {
    return [
      {
        content: 'Top opportunities: re-engage Acme Corp, Beta Industrial, and Gamma Supplies with a win-back offer; move Energy Drink 24-Pack and Protein Bars Box to Clearance. Ask "Which top accounts are stopping to buy?" or "What inventory is not selling?" for details.',
      },
    ];
  }

  // Store performing
  if (matchesIntent(userText, ['how is my store', 'store performing', 'performance'])) {
    return [
      {
        content: `Overall Sales for Alpine B2B increased by 1.3% to $120,000.

Top performers: Energy drink pods and YetiBars are up 10% MoM. Categories: Energy Drinks and Supplements are up 5% MoM.

Lowest performers: GoGood drinks and Whole bean pods are down 15%.

${DEMO_TREND}`,
      },
    ];
  }

  // Default
  return [
    {
      content: "I can help with at-risk accounts, slow-moving inventory, or low-selling products. Try: \"Which top accounts are stopping to buy?\" or \"What inventory is not selling?\"",
    },
  ];
}

/** Response when user clicks a button */
export function getResponseForButton(
  buttonId: string,
  _lastState?: string
): AgentMessage[] {
  switch (buttonId) {
    case 'view_actions':
      return [{ content: 'Opening Action Center...', stateKey: 'opening_actions' }];
    case 'view_report':
      return [{ content: 'Opening report view...', stateKey: 'opening_report' }];

    case 'draft_winback':
      return [
        {
          content: `Here's a draft promotion you can apply:

Discount: 10%
Duration: 14 days
Target Accounts: Acme Corp, Beta Industrial

This promotion is designed to re-engage inactive buyers.`,
          buttons: [
            { id: 'confirm_promotion', label: 'Confirm' },
            { id: 'edit_promotion', label: 'Edit' },
            { id: 'cancel_promotion', label: 'Cancel' },
          ],
          stateKey: 'promotion_preview',
        },
      ];

    case 'confirm_promotion':
      return [
        {
          content: `Done. Your win-back promotion has been created and saved as a draft.

Would you like to attach this to a campaign or notify these accounts?`,
          stateKey: undefined,
        },
      ];

    case 'cancel_promotion':
    case 'edit_promotion':
      return [{ content: 'No problem. Say "Which top accounts are stopping to buy?" anytime to run this again.' }];

    case 'move_clearance':
      return [
        {
          content: `Here's what will happen:

Products will be moved to the 'Clearance' category
They will be easier to discover and can be discounted later`,
          buttons: [
            { id: 'confirm_clearance', label: 'Confirm' },
            { id: 'cancel_clearance', label: 'Cancel' },
          ],
          stateKey: 'clearance_preview',
        },
      ];

    case 'confirm_clearance':
      return [
        {
          content: `Done. These products are now part of your Clearance category.

Would you like to create a bundle or apply a discount to improve sell-through?`,
          stateKey: undefined,
        },
      ];

    case 'cancel_clearance':
      return [{ content: 'Cancelled. Say "What inventory is not selling?" anytime to try again.' }];

    case 'create_bundle':
      return [{ content: 'Bundle creation is coming soon. For now, you can move slow-moving products to Clearance — try "What inventory is not selling?"' }];
    case 'generate_seo':
      return [{ content: 'SEO content generation is coming soon. For now, you can move products to Clearance — try "What inventory is not selling?"' }];

    default:
      return [{ content: 'What would you like to do next?' }];
  }
}

/**
 * RecommendationEngine — powers the Agentforce Recommendations panel only.
 * Pure function: getRecommendations(context) → exactly 3 exploratory prompts.
 * ENFORCES non-action recommendations via mandatory validation + filtering.
 */

import type { Message } from './blocks';

const MAX_RECOMMENDATIONS = 3;
const RECENT_USER_MESSAGES_COUNT = 6;
const CANDIDATE_COUNT = 8;

/** Exploratory starters that are valid. Recommendations MUST start with one of these. */
const EXPLORATORY_STARTERS = ['what', 'why', 'which', 'how', 'where', 'show me'];

/** Safe fallback pool — exploratory only, no action verbs. Used when filtering leaves < 3. */
const SAFE_FALLBACK_POOL: string[] = [
  'Which accounts are declining the fastest?',
  'What inventory is not selling right now?',
  'Which products are underperforming?',
  "What's driving the biggest drop in revenue?",
  'Which categories need attention right now?',
];

/** Library of exploratory candidates (questions / exploration only). Used to generate 6–8 per context. */
const CANDIDATE_LIBRARY: string[] = [
  'Which accounts are at risk?',
  'What inventory is not selling?',
  'What inventory is not selling right now?',
  'Which products are underperforming?',
  'Which products are underperforming right now?',
  'Which accounts are declining the fastest?',
  "What's driving the biggest drop in revenue?",
  'Which categories need attention right now?',
  'Why are these products not converting?',
  'What is Acme stopping to buy?',
  'Which categories have the lowest conversion?',
  'How is my store performing?',
  'What’s driving the biggest drop in revenue?',
  'Show me accounts that stopped ordering',
  'Which products need the most attention?',
  'What’s the trend for at-risk accounts?',
  'Where are the biggest inventory gaps?',
];

/**
 * Returns true if the text is action-oriented (imperative / command-like).
 * Such recommendations must be filtered out.
 */
function isActionLike(text: string): boolean {
  const actionVerbs = [
    'add',
    'create',
    'update',
    'attach',
    'fix',
    'apply',
    'draft',
    'move',
    'bulk',
    'activate',
  ];
  const actionPhrases = [
    'add to',
    'create a',
    'create a ',
    'update ',
    'attach ',
    'fix ',
    'apply ',
    'move to',
    'move to ',
    'bulk ',
    'activate ',
  ];

  const lower = text.toLowerCase().trim();

  const startsOrIncludesVerb = actionVerbs.some(
    (v) => lower.startsWith(v) || lower.includes(' ' + v + ' ')
  );
  if (startsOrIncludesVerb) return true;

  const hasActionIntent = actionPhrases.some((p) => lower.includes(p));
  if (hasActionIntent) return true;

  return false;
}

/**
 * Returns true if the text is exploratory (question or exploration).
 * Valid recommendations MUST start with What, Why, Which, How, Where, or Show me.
 */
function isExploratory(text: string): boolean {
  const lower = text.toLowerCase().trim();
  return EXPLORATORY_STARTERS.some((s) => lower.startsWith(s));
}

/**
 * Hard filter: remove any recommendation that is action-oriented or not exploratory.
 */
function filterToExploratoryOnly(candidates: string[]): string[] {
  return candidates.filter((p) => !isActionLike(p) && isExploratory(p));
}

export interface RecommendationContext {
  messages: Message[];
}

/**
 * Returns exactly 3 contextual, exploratory follow-up prompts for the Recommendations panel.
 * STEP 1: Generate 6–8 candidates from the library (contextual).
 * STEP 2: Hard filter — remove any action-like or non-exploratory.
 * STEP 3: Remove recently shown.
 * STEP 4: If < 3 remain, fill from safe fallback pool.
 * STEP 5: Return exactly 3.
 */
export function getRecommendations(context: RecommendationContext): string[] {
  const { messages } = context;
  const recent = messages.slice(-8);

  const agentPhrases = new Set<string>();
  const userTexts: string[] = [];

  for (const msg of recent) {
    if (msg.role === 'user') {
      for (const b of msg.blocks) {
        if (b.type === 'textBubble') userTexts.push(b.text.toLowerCase().trim());
      }
    }
    if (msg.role === 'agent') {
      for (const block of msg.blocks) {
        if (block.type === 'textBubble') agentPhrases.add(block.text.toLowerCase());
        if (block.type === 'formCard') agentPhrases.add(block.title.toLowerCase());
        if (block.type === 'previewCard') agentPhrases.add(block.title.toLowerCase());
      }
    }
  }

  const hasAgent = (phrases: string[]) =>
    phrases.some((p) => Array.from(agentPhrases).some((t) => t.includes(p.toLowerCase())));
  const lastUser = userTexts[userTexts.length - 1] ?? '';

  // STEP 1: Generate 6–8 candidates from library (contextual ordering; all entries in library are exploratory)
  let contextualPool: string[] = [];
  if (hasAgent(['inventory', 'not selling', 'tying up stock', 'dead stock']) || lastUser.includes('inventory') || lastUser.includes('not selling')) {
    contextualPool = [
      'What inventory is not selling right now?',
      'Which products are underperforming?',
      'Which accounts are at risk?',
      'What’s driving the biggest drop in revenue?',
      'Which categories need attention right now?',
      'Why are these products not converting?',
      'Where are the biggest inventory gaps?',
      'Which accounts are declining the fastest?',
    ];
  } else if (hasAgent(['stopped buying']) || lastUser.includes('stopping') || lastUser.includes('stopped')) {
    contextualPool = [
      'What is Acme stopping to buy?',
      'Show me accounts that stopped ordering',
      'Which accounts are at risk?',
      'What inventory is not selling?',
      'Which products are underperforming?',
      'What’s driving the biggest drop in revenue?',
      'Which accounts are declining the fastest?',
      'Which categories need attention right now?',
    ];
  } else if (hasAgent(['at risk', 'accounts that are at risk', 'ordering patterns']) || lastUser.includes('at risk') || lastUser.includes('accounts')) {
    contextualPool = [
      'What is Acme stopping to buy?',
      'What inventory is not selling?',
      'Which accounts are declining the fastest?',
      'What’s driving the biggest drop in revenue?',
      'Which products are underperforming?',
      'Show me accounts that stopped ordering',
      'Which categories need attention right now?',
      'Why are these products not converting?',
    ];
  } else if (hasAgent(['products active but not fully ready', 'catalog health']) || lastUser.includes('catalog')) {
    contextualPool = [
      'Which products need the most attention?',
      'Which products are underperforming?',
      'Which accounts are at risk?',
      'What inventory is not selling?',
      'Which categories need attention right now?',
      'What’s driving the biggest drop in revenue?',
      'Where are the biggest inventory gaps?',
      'Which accounts are declining the fastest?',
    ];
  } else if (hasAgent(['low-performing', 'low performing', 'recommended promotions'])) {
    contextualPool = [
      'Which products are underperforming?',
      'Which accounts are at risk?',
      'What inventory is not selling?',
      "What's driving the biggest drop in revenue?",
      'Which categories need attention right now?',
      'Why are these products not converting?',
      'Which products need the most attention?',
      'Which accounts are declining the fastest?',
    ];
  } else if (hasAgent(['win-back', 'promotion', 'preview', 'confirm']) || lastUser.includes('promotion')) {
    contextualPool = [
      'Which accounts are at risk?',
      'What inventory is not selling?',
      'Which products are underperforming?',
      'Which categories need attention right now?',
      'What’s driving the biggest drop in revenue?',
      'Which accounts are declining the fastest?',
      'Show me accounts that stopped ordering',
      'Where are the biggest inventory gaps?',
    ];
  } else if (hasAgent(['store performance', 'sales', 'report', 'overall sales']) || lastUser.includes('performing') || lastUser.includes('store')) {
    contextualPool = [
      'Which accounts are at risk?',
      'What inventory is not selling?',
      'Which products are underperforming?',
      "What's driving the biggest drop in revenue?",
      'Which categories need attention right now?',
      'Which accounts are declining the fastest?',
      'How is my store performing?',
      'Which products need the most attention?',
    ];
  } else {
    contextualPool = [
      'Which accounts are at risk?',
      'What inventory is not selling?',
      'Which products are underperforming?',
      "What's driving the biggest drop in revenue?",
      'Which categories need attention right now?',
      'Which accounts are declining the fastest?',
      'Show me accounts that stopped ordering',
      'Where are the biggest inventory gaps?',
    ];
  }

  const candidates = contextualPool.slice(0, CANDIDATE_COUNT);

  // STEP 2: Hard filter — remove any action-like or non-exploratory
  const afterActionFilter = filterToExploratoryOnly(candidates);

  // STEP 3: Remove recently shown
  const recentlyShown = new Set(
    userTexts.slice(-RECENT_USER_MESSAGES_COUNT).map((t) => t.toLowerCase().trim())
  );
  const afterRecentFilter = afterActionFilter.filter(
    (p) => !recentlyShown.has(p.toLowerCase().trim())
  );

  // STEP 4: Build result; if < 3, fill from safe fallback pool
  const result: string[] = [];
  const used = new Set<string>();

  for (const p of afterRecentFilter) {
    if (result.length >= MAX_RECOMMENDATIONS) break;
    const key = p.toLowerCase().trim();
    if (used.has(key)) continue;
    used.add(key);
    result.push(p);
  }

  const safeFallback = SAFE_FALLBACK_POOL.filter(
    (p) => !used.has(p.toLowerCase().trim()) && !recentlyShown.has(p.toLowerCase().trim())
  );
  for (const p of safeFallback) {
    if (result.length >= MAX_RECOMMENDATIONS) break;
    const key = p.toLowerCase().trim();
    if (used.has(key)) continue;
    used.add(key);
    result.push(p);
  }

  // STEP 5: Guarantee exactly 3 (use safe fallback again if needed, then any exploratory from library)
  while (result.length < MAX_RECOMMENDATIONS) {
    const next =
      SAFE_FALLBACK_POOL.find((p) => !result.includes(p)) ??
      CANDIDATE_LIBRARY.find((p) => !result.includes(p) && isExploratory(p) && !isActionLike(p)) ??
      SAFE_FALLBACK_POOL[result.length % SAFE_FALLBACK_POOL.length];
    result.push(next);
  }

  return result.slice(0, MAX_RECOMMENDATIONS);
}

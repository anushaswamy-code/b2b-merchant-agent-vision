/**
 * Demo agent — EXACT data (DO NOT CHANGE).
 * Used for at-risk accounts, slow-moving inventory, and daily brief.
 */

export const DEMO_ACCOUNTS = [
  { name: 'Acme Corp', revenueChange: -40, lastOrderDays: 45, reason: 'No repeat orders in 45 days' },
  { name: 'Beta Industrial', revenueChange: -25, lastOrderDays: 32, reason: 'Drop in bulk orders' },
  { name: 'Gamma Supplies', revenueChange: -18, lastOrderDays: 28, reason: 'Reduced order frequency' },
] as const;

export const DEMO_PRODUCTS = [
  { name: 'Energy Drink 24-Pack', sku: 'ED-24', inventory: 120, inventoryAge: 95, salesLast90Days: 0 },
  { name: 'Protein Bars Box', sku: 'PB-12', inventory: 80, inventoryAge: 110, salesLast90Days: 0 },
  { name: 'Whey Protein 1kg', sku: 'WP-1KG', inventory: 40, inventoryAge: 20, salesLast90Days: 15 },
] as const;

export const DEMO_TOP_PERFORMERS = {
  products: ['Energy drink pods (+10% MoM)', 'YetiBars (+8% MoM)'],
  categories: ['Energy Drinks (+5% MoM)', 'Supplements (+3% MoM)'],
};

export const DEMO_LOW_PERFORMERS = {
  products: ['GoGood drinks (-15%)', 'Whole bean pods (-12%)'],
};

export const DEMO_TREND =
  'Customers are increasingly searching for low-sugar and plant-based options.';

export const DEMO_ADDED_INSIGHT =
  'You added 50 new products recently, but 60% of them have no sales yet.';

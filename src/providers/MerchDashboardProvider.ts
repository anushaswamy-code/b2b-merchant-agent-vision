/**
 * B2B Merchandising Dashboard data provider.
 * V1: deterministic mock data for demos.
 */

export type DateRange = 'last_7_days' | 'last_30_days' | 'last_90_days';

export interface KpiItem {
  label: string;
  value: string;
  changePercent: number;
  changeLabel: string;
  targetLabel: string;
  period: string;
}

export interface TrendPoint {
  label: string;
  value: number;
  /** optional second series e.g. comparison */
  value2?: number;
}

export interface TrendCard {
  title: string;
  value: string;
  changePercent: number;
  changeLabel: string;
  seriesLabel?: string;
  data: TrendPoint[];
}

export interface RiskSummary {
  atRiskAccountsCount: number;
  slowMovingSkusCount: number;
  totalAvailableActions: number;
  overallImpactPercent: number;
}

export interface ActionItem {
  id: string;
  title: string;
  category: string;
  impactPercent?: number;
}

export interface MerchDashboardProvider {
  getKpis(storeId: string, range: DateRange): Promise<KpiItem[]>;
  getTrends(storeId: string, range: DateRange): Promise<TrendCard[]>;
  getRiskSummary(storeId: string, range: DateRange): Promise<RiskSummary>;
  getActionItems(storeId: string, range: DateRange): Promise<ActionItem[]>;
}

/** Deterministic mock implementation */
export const mockMerchDashboardProvider: MerchDashboardProvider = {
  async getKpis(_storeId: string, _range: DateRange): Promise<KpiItem[]> {
    return [
      {
        label: 'Gross Sales',
        value: '$120K',
        changePercent: 1.3,
        changeLabel: '1.3%',
        targetLabel: '200K Target',
        period: 'Last 30 days',
      },
      {
        label: 'Conversion Rate',
        value: '1.9%',
        changePercent: 0.9,
        changeLabel: '0.9%',
        targetLabel: '2.3% Target',
        period: 'Last 30 days',
      },
      {
        label: 'Average Order Value',
        value: '$28',
        changePercent: 2.3,
        changeLabel: '2.3%',
        targetLabel: '$50 Target',
        period: 'Last 30 days',
      },
    ];
  },

  async getTrends(_storeId: string, _range: DateRange): Promise<TrendCard[]> {
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    return [
      {
        title: 'Total Sales',
        value: '$284,341',
        changePercent: 1.3,
        changeLabel: '1.3% vs last week',
        seriesLabel: 'Sales',
        data: weeks.map((label, i) => ({
          label,
          value: 60000 + i * 8000 + (i % 2) * 5000,
          value2: 55000 + i * 7000,
        })),
      },
      {
        title: 'Total orders',
        value: '321',
        changePercent: 2.1,
        changeLabel: '2.1% vs last week',
        seriesLabel: 'Orders',
        data: weeks.map((label, i) => ({
          label,
          value: 70 + i * 12 + (i % 2) * 5,
        })),
      },
    ];
  },

  async getRiskSummary(_storeId: string, _range: DateRange): Promise<RiskSummary> {
    return {
      atRiskAccountsCount: 5,
      slowMovingSkusCount: 12,
      totalAvailableActions: 4,
      overallImpactPercent: 34,
    };
  },

  async getActionItems(_storeId: string, _range: DateRange): Promise<ActionItem[]> {
    return [
      { id: '1', title: 'Draft win-back promotion for at-risk accounts', category: 'At-Risk Accounts', impactPercent: 15 },
      { id: '2', title: 'Move slow-moving products to Clearance', category: 'Inventory', impactPercent: 12 },
      { id: '3', title: 'Create Smart Promotion for low-selling items', category: 'Promotions', impactPercent: 7 },
      { id: '4', title: 'Generate SEO content for top products', category: 'Merchandising', impactPercent: 5 },
    ];
  },
};

/**
 * B2B Merchandising Home Dashboard — Figma node 10:13512
 * Layout: hero greeting, context line, KPI strip, actions summary, trend cards.
 * All spacing/typography/colors from Figma MCP variables.
 */

import { useEffect, useState } from 'react';
import { TrendingUp, BarChart3 } from 'lucide-react';
import {
  mockMerchDashboardProvider,
  type KpiItem,
  type TrendCard,
  type RiskSummary,
  type ActionItem,
  type DateRange,
} from '../providers/MerchDashboardProvider';
import { OPPORTUNITIES } from './dashboardOpportunities';

const STORE_ID = 'alpine-b2b';
// Show 5055 UI when served on port 5055 (runtime) or when VITE_APP_PORT=5055 (build-time)
const is5055 =
  (typeof window !== 'undefined' && window.location.port === '5055') ||
  (typeof import.meta.env !== 'undefined' && import.meta.env.VITE_APP_PORT === '5055');
const DEFAULT_RANGE: DateRange = 'last_30_days';

function KpiStrip({ kpis }: { kpis: KpiItem[] }) {
  return (
    <div
      className="flex flex-wrap gap-4 figma-card overflow-hidden"
      style={{
        padding: 'var(--slds-g-spacing-6)',
        marginBottom: 'var(--slds-g-spacing-6)',
        border: 'var(--slds-g-sizing-border-1) solid var(--slds-g-color-border-1)',
        borderRadius: 'var(--slds-g-radius-border-4)',
        backgroundColor: 'var(--slds-g-color-surface-1)',
      }}
    >
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="flex-1 min-w-[180px]"
          style={{
            paddingRight: 'var(--slds-g-spacing-6)',
            borderRight:
              kpi !== kpis[kpis.length - 1]
                ? 'var(--slds-g-sizing-border-1) solid var(--slds-g-color-border-1)'
                : undefined,
          }}
        >
          <p
            className="slds-font-scale-1 text-[var(--slds-g-color-on-surface-1)]"
            style={{ marginBottom: 'var(--slds-g-spacing-2)' }}
          >
            {kpi.label}
          </p>
          <p
            className="slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)]"
            style={{
              fontVariantNumeric: 'tabular-nums',
              fontSize: 'var(--slds-g-font-scale-5)',
              lineHeight: 'var(--slds-g-line-height-5)',
              marginBottom: 'var(--slds-g-spacing-2)',
            }}
          >
            {kpi.value}
          </p>
          <div className="flex items-center gap-1 flex-wrap" style={{ marginBottom: 'var(--slds-g-spacing-2)' }}>
            <TrendingUp
              className="text-[var(--slds-g-color-on-success-1)] flex-shrink-0"
              style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }}
            />
            <span className="slds-font-scale-1 text-[var(--slds-g-color-on-success-1)]">{kpi.changeLabel}</span>
            <span className="slds-font-scale-1 text-[var(--slds-g-color-on-surface-1)]">{kpi.period}</span>
          </div>
          <p className="slds-font-scale-1 text-[var(--slds-g-color-accent-2)]">{kpi.targetLabel}</p>
        </div>
      ))}
    </div>
  );
}

function LineChart({
  data,
  value2,
  width = 200,
  height = 100,
  primaryColor = 'var(--slds-g-color-accent-2)',
  secondaryColor = 'var(--slds-g-color-on-success-1)',
}: {
  data: { value: number; value2?: number }[];
  value2?: boolean;
  width?: number;
  height?: number;
  primaryColor?: string;
  secondaryColor?: string;
}) {
  const values = data.map((d) => d.value);
  const values2 = value2 ? data.map((d) => d.value2 ?? d.value) : [];
  const max = Math.max(...values, ...values2) || 1;
  const min = Math.min(...values, ...values2, 0);
  const range = max - min || 1;
  const padding = { top: 4, right: 4, bottom: 4, left: 4 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const stepX = data.length > 1 ? chartWidth / (data.length - 1) : chartWidth;

  const toY = (v: number) => padding.top + chartHeight - ((v - min) / range) * chartHeight;
  const toX = (i: number) => padding.left + i * stepX;

  const primaryPoints = data.map((_, i) => `${toX(i)},${toY(data[i].value)}`).join(' ');
  const secondaryPoints =
    value2 && data.some((d) => d.value2 != null)
      ? data.map((_, i) => `${toX(i)},${toY(data[i].value2 ?? data[i].value)}`).join(' ')
      : null;

  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={primaryColor} stopOpacity={0.3} />
          <stop offset="100%" stopColor={primaryColor} stopOpacity={0} />
        </linearGradient>
      </defs>
      {secondaryPoints && (
        <polyline
          fill="none"
          stroke={secondaryColor}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          points={secondaryPoints}
        />
      )}
      <polyline
        fill="none"
        stroke={primaryColor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={primaryPoints}
      />
    </svg>
  );
}

function TrendCardBlock({ card }: { card: TrendCard }) {
  const hasSecondSeries = card.data.some((d) => d.value2 != null);
  return (
    <div
      className="figma-card overflow-hidden flex flex-col"
      style={{
        padding: 'var(--slds-g-spacing-6)',
        border: 'var(--slds-g-sizing-border-1) solid var(--slds-g-color-border-1)',
        borderRadius: 'var(--slds-g-radius-border-4)',
        backgroundColor: 'var(--slds-g-color-surface-1)',
        flex: 1,
        minWidth: 0,
      }}
    >
      <div className="flex items-center justify-between flex-wrap" style={{ marginBottom: 'var(--slds-g-spacing-2)' }}>
        <h3 className="slds-font-scale-2 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)]">{card.title}</h3>
        <button
          type="button"
          className="p-1 text-[var(--slds-g-color-on-surface-1)] hover:text-[var(--slds-g-color-accent-2)]"
          aria-label="Expand chart"
        >
          <BarChart3 style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
        </button>
      </div>
      <p
        className="slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)]"
        style={{
          fontSize: 'var(--slds-g-font-scale-5)',
          lineHeight: 'var(--slds-g-line-height-5)',
          marginBottom: 'var(--slds-g-spacing-1)',
        }}
      >
        {card.value}
      </p>
      <div className="flex items-center gap-1" style={{ marginBottom: 'var(--slds-g-spacing-4)' }}>
        <TrendingUp
          className="text-[var(--slds-g-color-on-success-1)]"
          style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }}
        />
        <span className="slds-font-scale-1 text-[var(--slds-g-color-on-success-1)]">{card.changeLabel}</span>
      </div>
      {card.seriesLabel && (
        <p className="slds-font-scale-neg-1 text-[var(--slds-g-color-on-surface-1)]" style={{ marginBottom: 'var(--slds-g-spacing-2)' }}>
          {card.seriesLabel}
        </p>
      )}
      {/* Line chart — compact height */}
      <div style={{ height: 100, width: '100%', maxWidth: 320 }}>
        <LineChart
          data={card.data}
          value2={hasSecondSeries}
          width={320}
          height={100}
        />
      </div>
      <div className="flex justify-between mt-1" style={{ marginTop: 'var(--slds-g-spacing-1)' }}>
        {card.data.map((point, idx) => (
          <span
            key={`${card.title}-${idx}-${point.label}`}
            className="slds-font-scale-neg-1 text-[var(--slds-g-color-on-surface-1)]"
          >
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function HomeDashboard({
  onViewInAgent,
  onOpenInAgent,
  onOpportunityClick,
  storeName = 'Alpine B2B',
}: {
  onViewInAgent?: (riskSummary: RiskSummary, actionItems: ActionItem[]) => void;
  onOpenInAgent?: () => void;
  onOpportunityClick?: (prompt: string) => void;
  storeName?: string;
}) {
  const [kpis, setKpis] = useState<KpiItem[]>([]);
  const [trends, setTrends] = useState<TrendCard[]>([]);
  const [riskSummary, setRiskSummary] = useState<RiskSummary | null>(null);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);

  useEffect(() => {
    const load = async () => {
      const [k, t, r, a] = await Promise.all([
        mockMerchDashboardProvider.getKpis(STORE_ID, DEFAULT_RANGE),
        mockMerchDashboardProvider.getTrends(STORE_ID, DEFAULT_RANGE),
        mockMerchDashboardProvider.getRiskSummary(STORE_ID, DEFAULT_RANGE),
        mockMerchDashboardProvider.getActionItems(STORE_ID, DEFAULT_RANGE),
      ]);
      setKpis(k);
      setTrends(t);
      setRiskSummary(r);
      setActionItems(a);
    };
    load();
  }, []);

  const greeting = 'Good morning, Lisa';
  const contextLine =
    'Based on your monthly average sales of $50k, you are on track but slightly behind your competitors.';

  return (
    <div className="flex flex-col h-full" style={{ gap: 0 }}>
      {/* Page header: store name + Active pill — Figma spacing-6 marginBottom, spacing-3 gap */}
      <header
        className="flex items-center flex-wrap"
        style={{ marginBottom: 'var(--slds-g-spacing-6)', gap: 'var(--slds-g-spacing-3)' }}
      >
        <h1 className="slds-font-scale-5 slds-font-weight-4 text-[var(--slds-g-color-on-surface-2)]">{storeName}</h1>
        <span
          className="rounded-full slds-font-scale-neg-1 slds-font-weight-4"
          style={{
            padding: 'var(--slds-g-spacing-1) var(--slds-g-spacing-2)',
            backgroundColor: 'var(--slds-g-color-success-container-1)',
            color: 'var(--slds-g-color-on-success-1)',
            border: 'var(--slds-g-sizing-border-1) solid transparent',
            borderRadius: 'var(--slds-g-radius-border-circle)',
          }}
        >
          Active
        </span>
      </header>

      {/* Hero greeting — Display/font-scale-7/Light from Figma (40px, line-height 50) */}
      <section style={{ marginBottom: 'var(--slds-g-spacing-6)' }}>
        <h2
          className="text-[var(--slds-g-color-on-surface-2)]"
          style={{
            fontFamily: 'var(--slds-g-font-family-base)',
            fontSize: 'var(--slds-g-font-scale-7)',
            lineHeight: 'var(--slds-g-line-height-7)',
            fontWeight: 'var(--slds-g-font-weight-3)',
            marginBottom: 'var(--slds-g-spacing-2)',
          }}
        >
          {greeting}
        </h2>
        {!is5055 && (
          <p className="slds-font-scale-1 text-[var(--slds-g-color-on-surface-1)]" style={{ marginBottom: 'var(--slds-g-spacing-2)' }}>
            {contextLine}
            <a
              href="#"
              className="text-[var(--slds-g-color-accent-2)] slds-font-weight-6"
              style={{ marginLeft: 'var(--slds-g-spacing-2)' }}
            >
              + Insights
            </a>
          </p>
        )}
        {/* 5051: actions summary only. 5055: Opportunities strip with context inside banner */}
        {riskSummary && (
          <div
            className={is5055 ? 'flex flex-col flex-wrap justify-between actions-summary-animate' : 'flex items-center flex-wrap justify-between actions-summary-animate'}
            style={{
            marginTop: 'var(--slds-g-spacing-4)',
            marginBottom: 0,
            padding: 'var(--slds-g-spacing-4) var(--slds-g-spacing-6)',
            background: 'linear-gradient(95deg, rgba(227, 187, 255, 0.3) 0%, rgba(152, 189, 255, 0.3) 48.01%, rgba(153, 222, 252, 0.3) 100%)',
            gap: 'var(--slds-g-spacing-4)',
            borderRadius: 'var(--slds-g-radius-border-4)',
            }}
          >
            {is5055 ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 w-full">
                  <div className="flex flex-col min-w-0 flex-1">
                    <p className="slds-font-scale-1 text-[var(--slds-g-color-on-surface-2)] m-0" style={{ marginBottom: 'var(--slds-g-spacing-2)' }}>
                      {contextLine}
                      <a
                        href="#"
                        className="text-[var(--slds-g-color-accent-2)] slds-font-weight-6"
                        style={{ marginLeft: 'var(--slds-g-spacing-2)' }}
                      >
                        + Insights
                      </a>
                    </p>
                    <h3 className="slds-font-scale-neg-1 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)] m-0" style={{ marginBottom: 'var(--slds-g-spacing-1)' }}>
                      Opportunities
                    </h3>
                    <p className="slds-font-scale-1 text-[var(--slds-g-color-on-surface-2)] m-0" style={{ marginBottom: 'var(--slds-g-spacing-2)' }}>
                      4 high-impact opportunities identified ({riskSummary.overallImpactPercent}% potential uplift)
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {OPPORTUNITIES.map((opp) => (
                        <button
                          key={opp.id}
                          type="button"
                          onClick={() => onOpportunityClick?.(opp.text)}
                          className="bg-transparent border-0 p-0 cursor-pointer text-left text-[var(--slds-g-color-accent-2)] slds-font-scale-1 hover:underline truncate max-w-full inline-flex items-center"
                          style={{ maxWidth: '100%' }}
                          title={opp.text}
                        >
                          <span className="truncate">{opp.text} ›</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenInAgent?.()}
                    className="flex items-center flex-shrink-0 rounded-full slds-font-scale-1 slds-font-weight-6 text-white"
                    style={{
                      padding: 'var(--slds-g-spacing-2) var(--slds-g-spacing-4)',
                      backgroundColor: 'var(--slds-g-color-accent-2)',
                      gap: 'var(--slds-g-spacing-2)',
                    }}
                  >
                    <img src="/sparkleswhite.svg" alt="" className="flex-shrink-0" style={{ width: 16, height: 16 }} aria-hidden />
                    Open in agent
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center min-w-0 flex-1">
                  <p className="slds-font-scale-1 text-[var(--slds-g-color-on-surface-2)]">
                    4 total available actions across all goals with an overall impact of{' '}
                    {riskSummary.overallImpactPercent}% ▲
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onViewInAgent?.(riskSummary, actionItems)}
                  className="flex items-center flex-shrink-0 rounded-full slds-font-scale-1 slds-font-weight-6 text-white"
                  style={{
                    padding: 'var(--slds-g-spacing-2) var(--slds-g-spacing-4)',
                    backgroundColor: 'var(--slds-g-color-accent-2)',
                    gap: 'var(--slds-g-spacing-2)',
                  }}
                >
                  <img src="/sparkleswhite.svg" alt="" className="flex-shrink-0" style={{ width: 16, height: 16 }} aria-hidden />
                  View in agent
                </button>
              </>
            )}
          </div>
        )}
      </section>

      {/* KPI strip */}
      <KpiStrip kpis={kpis} />

      {/* Trend cards — two cards in a row, Figma spacing/gaps */}
      <div
        className="flex flex-col sm:flex-row gap-6 flex-1 min-h-0"
        style={{ gap: 'var(--slds-g-spacing-6)' }}
      >
        {trends.map((card) => (
          <TrendCardBlock key={card.title} card={card} />
        ))}
      </div>
    </div>
  );
}

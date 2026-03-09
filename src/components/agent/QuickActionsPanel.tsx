import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { QUICK_ACTION_PILLS } from '../../agent/quickActionsWorkflow';
import type { QuickActionId } from '../../agent/MerchActionService';

const is5055 = typeof import.meta.env !== 'undefined' && import.meta.env.VITE_APP_PORT === '5055';

const SECTIONS: { title: string; ids: QuickActionId[] }[] = [
  {
    title: 'Products',
    ids: ['create_product', 'update_product', 'write_description', 'manage_seo', 'fix_attributes', 'alt_text'],
  },
  {
    title: 'Catalog',
    ids: ['create_category', 'add_to_category', 'import_products'],
  },
  {
    title: 'Pricing & Promotions',
    ids: ['bulk_price', 'attach_promotion', 'agentic_smart_promotion'],
  },
  {
    title: 'Insights',
    ids: ['low_selling'],
  },
];

const pillsById = new Map(QUICK_ACTION_PILLS.map((p) => [p.id, p]));

type Props = {
  onPillClick: (actionId: QuickActionId) => void;
};

export function QuickActionsPanel({ onPillClick }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="quick-actions-panel">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="quick-actions-header"
        aria-expanded={!collapsed}
      >
        <span className="quick-actions-title">Quick Actions</span>
        <span className="quick-actions-chevron" aria-hidden>
          {collapsed ? (
            <ChevronDown style={{ width: 12, height: 12 }} />
          ) : (
            <ChevronUp style={{ width: 12, height: 12 }} />
          )}
        </span>
      </button>
      {!collapsed && (
        <div className="quick-actions-pills">
          {is5055 ? (
            <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
              {SECTIONS.map((section) => {
                const pills = section.ids.map((id) => pillsById.get(id)).filter(Boolean);
                if (pills.length === 0) return null;
                return (
                  <div key={section.title}>
                    <div
                      style={{
                        marginTop: 16,
                        marginBottom: 8,
                        fontSize: 'var(--slds-g-font-scale-neg-1)',
                        fontWeight: 500,
                        color: 'var(--slds-g-color-on-surface-1)',
                      }}
                    >
                      {section.title}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--slds-g-spacing-2)' }}>
                      {pills.map((p) => (
                        <button
                          key={p!.id}
                          type="button"
                          onClick={() => onPillClick(p!.id)}
                          className="quick-actions-pill"
                        >
                          {p!.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
              <p
                style={{
                  marginTop: 16,
                  marginBottom: 0,
                  fontSize: 'var(--slds-g-font-scale-neg-1)',
                  color: 'var(--slds-g-color-on-surface-1)',
                  fontWeight: 400,
                }}
              >
                Not sure what to do? Explore insights →
              </p>
            </div>
          ) : (
            <>
              {QUICK_ACTION_PILLS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onPillClick(p.id)}
                  className="quick-actions-pill"
                >
                  {p.label}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

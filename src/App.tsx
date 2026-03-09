import { useState, useRef, useEffect } from 'react';
import {
  Star,
  Users,
  Target,
  FileText,
  BarChart3,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Search,
  Pin,
  Maximize2,
  X,
  MessageCircle,
  Mic,
  Send,
  ExternalLink,
} from 'lucide-react';

const INITIAL_SUGGESTED_ACTIONS = [
  'Summarize store performance',
  'Show at-risk accounts',
  'Show slow-moving inventory',
];
import HomeDashboard from './pages/HomeDashboard';
import { MerchantAgentChatMessage } from './components/MerchantAgentChatMessage';
import { BlockRenderer } from './components/agent/BlockRenderer';
import { QuickActionsPanel } from './components/agent/QuickActionsPanel';
import type { Message } from './agent/blocks';
import {
  nextId as nextMsgId,
  getDailyBriefMessages,
  getResponseForUserMessage,
  getResponseForButton,
  getActionListMessages,
  getReportMessages,
  RECOMMENDATIONS,
  type EditContext,
} from './agent/scenarioEngine';
import type { RiskSummary, ActionItem } from './providers/MerchDashboardProvider';
import {
  getFormBlock,
  getPreviewAndConfirmBlocks,
  getSuccessAndSuggestionsBlocks,
  parseQuickActionId,
} from './agent/quickActionsWorkflow';
import type { QuickActionId } from './agent/MerchActionService';
import { executeAction } from './agent/MerchActionService';
import iconShoppingBag from './assets/icons/shopping-bag.svg?url';
import iconOrders from './assets/icons/orders.svg?url';
import iconGraph from './assets/icons/graph.svg?url';
const ICON_COLOR = '#5C5C5C';
const ICON_SIZE = { width: 16, height: 16, flexShrink: 0 };

function SettingsIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={ICON_SIZE} aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M10.0387 7.34631C8.5387 7.34631 7.34639 8.53851 7.34639 10.0384C7.34639 11.5382 8.5387 12.7304 10.0387 12.7304C11.5387 12.7304 12.731 11.5382 12.731 10.0384C12.731 8.53851 11.5387 7.34631 10.0387 7.34631ZM18.1155 12.4603L16.6925 11.2682C16.7694 10.8451 16.8078 10.3836 16.8078 9.96058C16.8078 9.53755 16.7694 9.07605 16.6925 8.65302L18.1155 7.46082C18.5771 7.07625 18.7309 6.384 18.4232 5.84559L17.8078 4.76878C17.5771 4.3842 17.154 4.15345 16.6925 4.15345C16.5386 4.15345 16.3848 4.19191 16.2694 4.23037L14.5001 4.88415C13.8078 4.26882 13.0386 3.84579 12.2309 3.57658L11.9232 1.76906C11.8078 1.15374 11.2694 0.807617 10.654 0.807617H9.42322C8.80784 0.807617 8.26938 1.15374 8.15399 1.76906L7.8463 3.53812C7.00014 3.80733 6.23091 4.26882 5.53861 4.84569L3.76938 4.19191C3.61553 4.15345 3.50015 4.11499 3.3463 4.11499C2.88476 4.11499 2.46168 4.34574 2.23091 4.73032L1.61553 5.80714C1.30784 6.34555 1.42322 7.03779 1.92322 7.42237L3.3463 8.61456C3.26938 9.0376 3.23091 9.49909 3.23091 9.92213C3.23091 10.3836 3.26938 10.8067 3.3463 11.2297L1.92322 12.4219C1.46168 12.8065 1.30784 13.4987 1.61553 14.0371L2.23091 15.1139C2.46168 15.4985 2.88476 15.7293 3.3463 15.7293C3.50015 15.7293 3.65399 15.6908 3.76938 15.6523L5.53861 14.9986C6.23091 15.6139 7.00015 16.0369 7.80784 16.3061L8.11553 18.1521C8.23091 18.7674 8.73091 19.1905 9.38476 19.1905H10.6155C11.2309 19.1905 11.7694 18.729 11.8848 18.1136L12.1925 16.2677C13.0771 15.96 13.8848 15.4985 14.5771 14.8447L16.2309 15.4985C16.3848 15.537 16.5386 15.5754 16.6925 15.5754C17.154 15.5754 17.5771 15.3447 17.8078 14.9601L18.3848 13.9602C18.7309 13.5372 18.5771 12.8449 18.1155 12.4603ZM10.0388 14.2679C7.69269 14.2679 5.80808 12.3834 5.80808 10.0375C5.80808 7.69159 7.69269 5.80716 10.0388 5.80716C12.385 5.80716 14.2696 7.69159 14.2696 10.0375C14.2696 12.3834 12.385 14.2679 10.0388 14.2679Z" fill={ICON_COLOR} />
    </svg>
  );
}
function LayoutIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={ICON_SIZE} aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M18.4614 19.2289H1.53827C1.1152 19.2289 0.769043 18.8828 0.769043 18.4598V1.53832C0.769043 1.11529 1.1152 0.769165 1.53827 0.769165H18.4614C18.8844 0.769165 19.2306 1.11529 19.2306 1.53832V18.4598C19.2306 18.8828 18.8844 19.2289 18.4614 19.2289ZM2.30761 17.6902H17.6922V2.30708H2.30761V17.6902ZM14.9997 7.69183H4.99969C4.76892 7.69183 4.61508 7.538 4.61508 7.30725V4.99978C4.61508 4.76903 4.76892 4.6152 4.99969 4.6152H14.9997C15.2305 4.6152 15.3843 4.76903 15.3843 4.99978V7.30725C15.3843 7.538 15.2305 7.69183 14.9997 7.69183ZM7.30739 15.3834H4.99969C4.76892 15.3834 4.61508 15.2295 4.61508 14.9988V10.3839C4.61508 10.1531 4.76892 9.99928 4.99969 9.99928H7.30739C7.53816 9.99928 7.692 10.1531 7.692 10.3839V14.9988C7.692 15.2295 7.53816 15.3834 7.30739 15.3834ZM14.9999 15.3834H10.3845C10.1538 15.3834 9.99992 15.2295 9.99992 14.9988V10.3839C9.99992 10.1531 10.1538 9.99928 10.3845 9.99928H14.9999C15.2307 9.99928 15.3845 10.1531 15.3845 10.3839V14.9988C15.3845 15.2295 15.2307 15.3834 14.9999 15.3834Z" fill={ICON_COLOR} />
    </svg>
  );
}
function ContentManagerIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={ICON_SIZE} aria-hidden>
      <path d="M13.1174 4.0066C12.5177 4.0066 11.9779 4.06657 11.4681 4.24647C12.0978 4.75621 12.6376 5.38589 13.0874 6.07554H13.1174C13.6809 6.07823 14.2367 6.2059 14.7448 6.44934C15.2529 6.69278 15.7007 7.04592 16.0559 7.48331C16.411 7.9207 16.6647 8.43143 16.7986 8.97869C16.9324 9.52594 16.9432 10.0961 16.8301 10.648C16.717 11.1999 16.4828 11.7199 16.1445 12.1704C15.8061 12.6209 15.372 12.9907 14.8734 13.2531C14.3748 13.5156 13.8242 13.6642 13.2613 13.6882C12.6984 13.7121 12.1371 13.6109 11.618 13.3918C11.8879 13.002 12.1278 12.5822 12.3078 12.1924C12.3677 12.0125 12.4577 11.8926 12.4877 11.7127C12.7404 10.9073 12.8166 10.057 12.7111 9.21951C12.6057 8.38206 12.3211 7.57714 11.8767 6.85952C11.4323 6.1419 10.8385 5.52842 10.1357 5.06082C9.43294 4.59322 8.63769 4.28246 7.80405 4.1497C6.97042 4.01695 6.11796 4.06529 5.30469 4.29146C4.49141 4.51763 3.7364 4.91631 3.09102 5.46038C2.44565 6.00444 1.92505 6.68113 1.56464 7.44439C1.20424 8.20766 1.01249 9.03959 1.00244 9.8836C1.00302 10.796 1.21604 11.6957 1.62463 12.5115C2.03321 13.3273 2.62615 14.0367 3.35647 14.5837C4.08679 15.1307 4.93443 15.5001 5.83228 15.6627C6.73013 15.8254 7.65352 15.7767 8.52932 15.5207C7.89959 15.011 7.35981 14.3813 6.91 13.6917H6.88001C6.31793 13.6844 5.76441 13.5529 5.25919 13.3065C4.75397 13.0601 4.30956 12.7049 3.95787 12.2664C3.60617 11.8279 3.35592 11.3171 3.22505 10.7704C3.09419 10.2238 3.08597 9.65498 3.20098 9.1048C3.31598 8.55462 3.55137 8.03672 3.89024 7.58826C4.22911 7.13981 4.66307 6.77192 5.16096 6.511C5.65885 6.25009 6.20833 6.10262 6.76997 6.07917C7.3316 6.05572 7.89146 6.15688 8.40937 6.37539C7.61939 7.43703 7.21084 8.73418 7.24986 10.0569C7.28888 11.3796 7.77318 12.6504 8.62437 13.6636C9.47556 14.6768 10.6438 15.3732 11.94 15.6399C13.2363 15.9067 14.5846 15.7282 15.7668 15.1334C16.9489 14.5386 17.8958 13.5623 18.454 12.3626C19.0122 11.1628 19.1491 9.80972 18.8426 8.52244C18.5361 7.23515 17.8041 6.08897 16.7651 5.26942C15.726 4.44987 14.4408 4.00492 13.1174 4.0066Z" fill={ICON_COLOR} />
    </svg>
  );
}

const TASKS = [
  { id: '1', title: 'Brand your site', description: 'Add your logo, colors, and site styles in two simple steps.' },
  { id: '2', title: 'Add a product', description: 'Add your first product so you can test your storefront.' },
  { id: '3', title: 'Enable person accounts', description: 'Turn on person accounts so your customers can checkout as guests.' },
  { id: '4', title: 'Set up checkout', description: 'Configure your payment provider and confirm taxes and shipping settings.' },
];

function App() {
  const [agentPanelOpen, setAgentPanelOpen] = useState(true);
  const [composerValue, setComposerValue] = useState('');
  const [commerceNavExpanded, setCommerceNavExpanded] = useState(true);
  const [merchandisingOpen, setMerchandisingOpen] = useState(false);
  const [merchandisingActive, setMerchandisingActive] = useState<'Products' | 'Categories' | 'Pricing' | 'Inventory'>('Products');
  const [activeSection, setActiveSection] = useState<'home' | 'merchandising'>('home');
  const [actionCenterOpen, setActionCenterOpen] = useState(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [editContext, setEditContext] = useState<EditContext>(null);
  const [pendingQuickActionPayload, setPendingQuickActionPayload] = useState<Record<string, unknown> | null>(null);
  const dailyBriefShownRef = useRef(false);
  const agentScrollRef = useRef<HTMLDivElement>(null);

  const idGen = () => nextMsgId();

  // Daily brief: show only after first navigation from the Figma initial screen
  useEffect(() => {
    if (activeSection !== 'home' || dailyBriefShownRef.current || messages.length > 0) return;
    // Keep first screen empty so Figma initial design shows; brief injects on first send
  }, [activeSection, messages.length]);

  useEffect(() => {
    if (agentScrollRef.current && messages.length > 0) {
      agentScrollRef.current.scrollTop = agentScrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const sendUserMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const isFirstNavigation = messages.length === 0 && !dailyBriefShownRef.current;
    const { userMessage, agentMessages: agentMsgs, clearEditContext } = getResponseForUserMessage(
      trimmed,
      idGen,
      { editContext }
    );
    if (clearEditContext) setEditContext(null);
    if (isFirstNavigation) {
      dailyBriefShownRef.current = true;
      const brief = getDailyBriefMessages(idGen);
      setMessages([...brief, userMessage, ...agentMsgs]);
    } else {
      setMessages((prev) => [...prev, userMessage, ...agentMsgs]);
    }
    setComposerValue('');
  };

  const handleViewInAgent = (riskSummary: RiskSummary, actionItems: ActionItem[]) => {
    setAgentPanelOpen(true);
    const msgs = getActionListMessages(
      riskSummary.totalAvailableActions,
      riskSummary.overallImpactPercent,
      actionItems,
      idGen
    );
    setMessages((prev) => [...prev, ...msgs]);
  };

  const handleQuickActionPill = (actionId: QuickActionId) => {
    const msg = getFormBlock(actionId, idGen);
    setMessages((prev) => [...prev, msg]);
  };

  const handleAction = (actionId: string, payload?: Record<string, unknown>) => {
    if (actionId === 'open_actions') {
      setActionCenterOpen(true);
      return;
    }
    if (actionId === 'open_report') {
      const reportMsgs = getReportMessages(idGen);
      setMessages((prev) => [...prev, ...reportMsgs]);
      return;
    }
    if (actionId === 'edit_winback' || actionId === 'edit_promotion_low_selling') {
      setEditContext(actionId === 'edit_winback' ? 'winback' : 'low_selling');
    } else if (
      ['edit_winback_back', 'edit_promotion_low_selling_back', 'confirm_winback', 'cancel_winback', 'confirm_promotion_low_selling', 'cancel_promotion_low_selling'].includes(actionId)
    ) {
      setEditContext(null);
    }

    const qaId = parseQuickActionId(actionId);
    if (qaId) {
      if (actionId.startsWith('qa_start_')) {
        const msg = getFormBlock(qaId, idGen);
        setMessages((prev) => [...prev, msg]);
        return;
      }
      if (actionId.startsWith('qa_form_submit_') && payload) {
        setPendingQuickActionPayload(payload);
        const msg = getPreviewAndConfirmBlocks(qaId, payload, idGen);
        setMessages((prev) => [...prev, msg]);
        return;
      }
      if (actionId.startsWith('qa_confirm_') && pendingQuickActionPayload) {
        executeAction(qaId, pendingQuickActionPayload).then(() => {
          const msgs = getSuccessAndSuggestionsBlocks(qaId, idGen);
          setMessages((prev) => [...prev, ...msgs]);
        });
        setPendingQuickActionPayload(null);
        return;
      }
      if (actionId.startsWith('qa_cancel_')) {
        setPendingQuickActionPayload(null);
        setMessages((prev) => [
          ...prev,
          { id: idGen(), role: 'agent', blocks: [{ type: 'textBubble', text: 'Cancelled.' }] },
        ]);
        return;
      }
    }

    const newMsgs = getResponseForButton(actionId, idGen);
    if (newMsgs.length > 0) setMessages((prev) => [...prev, ...newMsgs]);
  };

  const handleComposerSubmit = () => {
    sendUserMessage(composerValue);
  };

  const resetToInitialScreen = () => {
    setMessages([]);
    setEditContext(null);
    setPendingQuickActionPayload(null);
    dailyBriefShownRef.current = false;
  };

  return (
    <div className="figma-app flex flex-col h-screen overflow-hidden">
      {/* Top nav — Figma 50:25089 (tokens only) */}
      <header className="flex-shrink-0 flex flex-col z-[100] figma-nav-top">
        {/* Row 1: Logo, search, mascot, pill (star | chevron), +, mountain, help, settings, bell, profile */}
        <div className="flex items-center w-full figma-nav-top-row1">
          {/* Group 1: Logo */}
          <div
            className="flex-shrink-0 flex items-center justify-center overflow-hidden"
            style={{ width: 61, height: 42 }}
            aria-hidden
          >
            <img src="/logo.png" alt="" className="w-full h-full object-contain" />
          </div>
          {/* Group 2: Search bar — fills space between logo and icons */}
          <div className="flex-1 min-w-0 flex justify-center px-2">
            <div className="flex items-center w-full figma-nav-top-search" style={{ maxWidth: 400 }}>
              <Search className="flex-shrink-0 text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
              <input
                type="search"
                placeholder="Search..."
                className="flex-1 min-w-0 border-0 bg-transparent focus:outline-none text-[var(--slds-g-color-on-surface-3)] slds-font-scale-base"
                style={{ marginLeft: 'var(--slds-g-spacing-2)' }}
              />
            </div>
          </div>
          {/* Group 3: Icons — rightmost */}
          <div className="flex items-center flex-shrink-0 ml-auto" style={{ gap: 16 }}>
            <button type="button" className="flex items-center justify-center figma-nav-top-mascot overflow-hidden p-0" aria-label="Agentforce">
              <img src="/agentforce-icon.svg" alt="" width={24} height={24} className="object-contain" />
            </button>
            <button type="button" className="flex items-center justify-center figma-nav-top-icon-btn hover:bg-[var(--slds-g-color-surface-2)]" style={{ backgroundColor: 'transparent', width: 47, height: 24, minWidth: 47, minHeight: 24 }} aria-label="Favorites">
              <img src="/split-button.svg" alt="" style={{ width: 47, height: 24, display: 'block' }} className="object-contain" />
            </button>
            <button type="button" className="flex items-center justify-center figma-nav-top-icon-btn hover:bg-[var(--slds-g-color-surface-2)]" style={{ backgroundColor: 'transparent' }} aria-label="Add">
              <img src="/new-icon.svg" alt="" width={24} height={24} className="object-contain" />
            </button>
            <button type="button" className="flex items-center justify-center figma-nav-top-icon-btn hover:bg-[var(--slds-g-color-surface-2)]" style={{ backgroundColor: 'transparent' }} aria-label="Trail">
              <img src="/trailhead-icon.svg" alt="" width={24} height={24} className="object-contain" />
            </button>
            <button type="button" className="flex items-center justify-center figma-nav-top-icon-btn hover:bg-[var(--slds-g-color-surface-2)]" style={{ backgroundColor: 'transparent' }} aria-label="Help">
              <img src="/question-icon.svg" alt="" width={24} height={24} className="object-contain" />
            </button>
            <button type="button" className="flex items-center justify-center figma-nav-top-icon-btn hover:bg-[var(--slds-g-color-surface-2)]" style={{ backgroundColor: 'transparent' }} aria-label="Settings">
              <img src="/setup-icon.svg" alt="" width={24} height={24} className="object-contain" />
            </button>
            <button type="button" className="flex items-center justify-center figma-nav-top-icon-btn hover:bg-[var(--slds-g-color-surface-2)]" style={{ backgroundColor: 'transparent' }} aria-label="Notifications">
              <img src="/notification-icon.svg" alt="" width={24} height={24} className="object-contain" />
            </button>
            <img src="/avatar.svg" alt="User" className="rounded-full flex-shrink-0 object-cover" style={{ width: 32, height: 32 }} aria-hidden />
          </div>
        </div>
        {/* Row 2: App launcher, Commerce, Store (active) */}
        <div className="flex items-center w-full figma-nav-top-row2">
          <button type="button" className="flex items-center justify-center rounded text-[var(--slds-g-color-on-surface-1)] hover:bg-[var(--slds-g-color-surface-2)]" style={{ width: 'var(--slds-g-sizing-7)', height: 'var(--slds-g-sizing-7)' }} aria-label="App launcher">
            <img src="/waffle.svg" alt="" width={20} height={20} className="object-contain" />
          </button>
          <span className="figma-nav-top-commerce">Commerce</span>
          <button type="button" className="figma-nav-top-store">
            Store
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Commerce Nav — Figma 7523-18988 (expanded) / 7523-19016 (collapsed), 12px padding */}
        <div className="flex-shrink-0 flex flex-col self-stretch" style={{ padding: 12 }}>
          <aside
            className="figma-nav-panel overflow-hidden flex-1 min-h-0 flex flex-col min-h-0"
            style={{
              width: commerceNavExpanded ? 240 : 64,
              alignSelf: 'stretch',
              alignItems: 'flex-start',
              flexShrink: 0,
              borderRadius: 20,
              background: '#FFF',
            }}
          >
            {/* STORE — top section */}
            <div
              style={{
                padding: 'var(--slds-g-spacing-6)',
                paddingLeft: 12,
                paddingRight: 12,
                paddingBottom: 'var(--slds-g-spacing-6)',
                width: '100%',
                ...(commerceNavExpanded ? {} : { display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' as const }),
              }}
            >
              <span className="block uppercase slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)] slds-font-scale-neg-1" style={{ marginBottom: 'var(--slds-g-spacing-2)' }}>
                STORE
              </span>
              {commerceNavExpanded ? (
                <button
                  type="button"
                  className="flex items-center w-full text-left figma-dropdown hover:border-[var(--slds-g-color-accent-2)]"
                  style={{
                    height: 'var(--figma-layout-dropdown-height)',
                    paddingLeft: 'var(--slds-g-spacing-3)',
                    paddingRight: 'var(--slds-g-spacing-3)',
                    gap: 'var(--slds-g-spacing-2)',
                  }}
                >
                  <img src="/store.svg" alt="" className="flex-shrink-0" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  <span className="flex-1 text-[var(--slds-g-color-on-surface-2)] slds-font-scale-1 truncate">Alpine B2B</span>
                  <ChevronDown className="flex-shrink-0 text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                </button>
              ) : (
                <button
                  type="button"
                  className="flex items-center justify-center w-full figma-dropdown hover:border-[var(--slds-g-color-accent-2)]"
                  style={{
                    height: 'var(--figma-layout-dropdown-height)',
                    minWidth: 'var(--slds-g-sizing-7)',
                  }}
                  aria-label="Store selector"
                >
                  <img src="/store.svg" alt="" className="flex-shrink-0" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                </button>
              )}
            </div>

            {/* Primary nav */}
            <nav className="flex flex-col flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden">
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); setActiveSection('home'); }}
                className={`flex items-center slds-font-scale-1 slds-font-weight-6 ${activeSection === 'home' ? 'figma-nav-active' : 'text-[var(--slds-g-color-on-surface-2)] hover:bg-[var(--slds-g-color-surface-2)]'}`}
                style={{
                  paddingLeft: commerceNavExpanded ? 'var(--slds-g-spacing-4)' : 'var(--slds-g-spacing-3)',
                  paddingRight: 'var(--slds-g-spacing-4)',
                  paddingTop: 'var(--slds-g-spacing-2)',
                  paddingBottom: 'var(--slds-g-spacing-2)',
                  gap: 'var(--slds-g-spacing-2)',
                  justifyContent: commerceNavExpanded ? undefined : 'center',
                }}
              >
                <img src="/home.svg" alt="" className="flex-shrink-0" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                {commerceNavExpanded && <span>Home</span>}
                {commerceNavExpanded && <ChevronRight className="ml-auto" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />}
              </a>
              {/* Merchandising — click toggles secondary menu (Figma 7523-19212) */}
              <div className="w-full">
                <button
                  type="button"
                  onClick={() => setMerchandisingOpen((o) => !o)}
                  className="flex items-center w-full text-left text-[var(--slds-g-color-on-surface-2)] hover:bg-[var(--slds-g-color-surface-2)] slds-font-scale-1"
                  style={{
                    paddingLeft: commerceNavExpanded ? 'var(--slds-g-spacing-4)' : 'var(--slds-g-spacing-3)',
                    paddingRight: 'var(--slds-g-spacing-4)',
                    paddingTop: 'var(--slds-g-spacing-2)',
                    paddingBottom: 'var(--slds-g-spacing-2)',
                    gap: 'var(--slds-g-spacing-2)',
                    justifyContent: commerceNavExpanded ? undefined : 'center',
                  }}
                >
                  <img src={iconShoppingBag} alt="" className="flex-shrink-0" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  {commerceNavExpanded && <span>Merchandising</span>}
                  {commerceNavExpanded && (merchandisingOpen ? (
                    <ChevronUp className="ml-auto text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  ) : (
                    <ChevronDown className="ml-auto text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  ))}
                </button>
                {commerceNavExpanded && merchandisingOpen && (
                  <div className="flex flex-col w-full">
                    {(['Products', 'Categories', 'Pricing', 'Inventory'] as const).map((item) => (
                      <a
                        key={item}
                        href="#"
                        onClick={(e) => { e.preventDefault(); setActiveSection('merchandising'); setMerchandisingActive(item); }}
                        className={`flex items-center slds-font-scale-1 ${activeSection === 'merchandising' && merchandisingActive === item ? 'figma-nav-active' : 'text-[var(--slds-g-color-on-surface-2)]'}`}
                        style={{
                          paddingLeft: 'calc(var(--slds-g-spacing-4) + var(--slds-g-spacing-4))',
                          paddingRight: 'var(--slds-g-spacing-4)',
                          paddingTop: 'var(--slds-g-spacing-2)',
                          paddingBottom: 'var(--slds-g-spacing-2)',
                          gap: 'var(--slds-g-spacing-2)',
                        }}
                      >
                        <span>{item}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
              {[
                { label: 'Customers', icon: Users, iconSrc: '/user.svg', chevron: 'down' as const },
                { label: 'Promotions', icon: Target, iconSrc: '/campaign.svg', chevron: 'right' as const },
                { label: 'Orders', icon: FileText, iconSrc: iconOrders, chevron: 'right' as const },
                { label: 'Insights', icon: BarChart3, iconSrc: iconGraph, chevron: 'right' as const },
              ].map(({ label, icon: Icon, iconSrc, chevron }) => (
                <a
                  key={label}
                  href="#"
                  className="flex items-center text-[var(--slds-g-color-on-surface-2)] hover:bg-[var(--slds-g-color-surface-2)] slds-font-scale-1"
                  style={{
                    paddingLeft: commerceNavExpanded ? 'var(--slds-g-spacing-4)' : 'var(--slds-g-spacing-3)',
                    paddingRight: 'var(--slds-g-spacing-4)',
                    paddingTop: 'var(--slds-g-spacing-2)',
                    paddingBottom: 'var(--slds-g-spacing-2)',
                    gap: 'var(--slds-g-spacing-2)',
                    justifyContent: commerceNavExpanded ? undefined : 'center',
                  }}
                >
                  {iconSrc ? (
                    <img src={iconSrc} alt="" className="flex-shrink-0" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  ) : (
                    <Icon className="flex-shrink-0 text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  )}
                  {commerceNavExpanded && <span>{label}</span>}
                  {commerceNavExpanded && (chevron === 'down' ? (
                    <ChevronDown className="ml-auto text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  ) : (
                    <ChevronRight className="ml-auto text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  ))}
                </a>
              ))}
            </nav>

            {/* Divider + Settings group + Collapse/Expand — left edge aligned with Home/Merchandising etc.; no extra right padding when expanded so chevrons align with nav items */}
            <div
              className="border-t flex flex-col w-full flex-shrink-0 items-stretch text-left"
              style={{
                borderColor: 'var(--slds-g-color-border-1)',
                paddingTop: 'var(--slds-g-spacing-6)',
                paddingRight: 0,
                paddingBottom: 0,
                paddingLeft: 0,
                gap: 0,
                ...(commerceNavExpanded ? {} : { marginTop: 'auto' }),
              }}
            >
              <a
                href="#"
                className="flex items-center w-full text-left text-[var(--slds-g-color-on-surface-2)] hover:bg-[var(--slds-g-color-surface-2)] slds-font-scale-1"
                style={{
                  paddingTop: 'var(--slds-g-spacing-2)',
                  paddingBottom: 'var(--slds-g-spacing-2)',
                  paddingLeft: commerceNavExpanded ? 'var(--slds-g-spacing-4)' : 'var(--slds-g-spacing-3)',
                  paddingRight: 'var(--slds-g-spacing-4)',
                  gap: 'var(--slds-g-spacing-2)',
                  justifyContent: commerceNavExpanded ? undefined : 'center',
                  ...(commerceNavExpanded ? {} : { minHeight: 40 }),
                }}
              >
                <SettingsIcon />
                {commerceNavExpanded && <span>Settings</span>}
                {commerceNavExpanded && <ChevronDown className="ml-auto text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />}
              </a>
              <a
                href="#"
                className="flex items-center w-full text-left text-[var(--slds-g-color-on-surface-2)] hover:bg-[var(--slds-g-color-surface-2)] slds-font-scale-1"
                style={{
                  paddingTop: 'var(--slds-g-spacing-2)',
                  paddingBottom: 'var(--slds-g-spacing-2)',
                  paddingLeft: commerceNavExpanded ? 'var(--slds-g-spacing-4)' : 'var(--slds-g-spacing-3)',
                  paddingRight: 'var(--slds-g-spacing-4)',
                  gap: 'var(--slds-g-spacing-2)',
                  justifyContent: commerceNavExpanded ? 'flex-start' : 'center',
                  ...(commerceNavExpanded ? {} : { minHeight: 40 }),
                }}
              >
                <LayoutIcon />
                {commerceNavExpanded && <span>Website Design</span>}
              </a>
              <a
                href="#"
                className="flex items-center w-full text-left text-[var(--slds-g-color-on-surface-2)] hover:bg-[var(--slds-g-color-surface-2)] slds-font-scale-1"
                style={{
                  paddingTop: 'var(--slds-g-spacing-2)',
                  paddingBottom: 'var(--slds-g-spacing-2)',
                  paddingLeft: commerceNavExpanded ? 'var(--slds-g-spacing-4)' : 'var(--slds-g-spacing-3)',
                  paddingRight: 'var(--slds-g-spacing-4)',
                  gap: 'var(--slds-g-spacing-2)',
                  justifyContent: commerceNavExpanded ? 'flex-start' : 'center',
                  ...(commerceNavExpanded ? {} : { minHeight: 40 }),
                }}
              >
                <ContentManagerIcon />
                {commerceNavExpanded && <span>Content Manager</span>}
                {commerceNavExpanded && <ExternalLink className="ml-auto text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />}
              </a>
              <div style={{ paddingTop: '18px', backgroundColor: '#FFF' }} aria-hidden />
              <div
                style={{
                  height: 1,
                  backgroundColor: '#C9C9C9',
                  width: commerceNavExpanded
                    ? 'calc(100% + var(--slds-g-spacing-6))'
                    : 'calc(100% + 2 * var(--slds-g-spacing-6))',
                  marginRight: 'calc(-1 * var(--slds-g-spacing-6))',
                  ...(commerceNavExpanded ? {} : { marginLeft: 'calc(-1 * var(--slds-g-spacing-6))' }),
                }}
                aria-hidden
              />
              <div style={{ height: '56px', display: 'flex', alignItems: 'center' }}>
                <button
                  type="button"
                  className="flex items-center text-left text-[var(--slds-g-color-on-surface-2)] figma-btn-collapse slds-font-scale-1 w-full"
                  style={{
                    paddingTop: 'var(--slds-g-spacing-2)',
                    paddingBottom: 'var(--slds-g-spacing-2)',
                    paddingLeft: commerceNavExpanded ? 'var(--slds-g-spacing-4)' : 'var(--slds-g-spacing-3)',
                    paddingRight: 'var(--slds-g-spacing-4)',
                    gap: 'var(--slds-g-spacing-2)',
                    justifyContent: commerceNavExpanded ? 'flex-start' : 'center',
                  }}
                  onClick={() => setCommerceNavExpanded(!commerceNavExpanded)}
                  aria-label={commerceNavExpanded ? 'Collapse' : 'Expand'}
                >
                  {commerceNavExpanded ? (
                    <>
                      <img src="/arrow-left.svg" alt="" className="flex-shrink-0" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                      <span>Collapse</span>
                    </>
                  ) : (
                    <img src="/arrow-left.svg" alt="" className="flex-shrink-0" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} aria-hidden />
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Main content — Figma MCP: surface-2, spacing-6; Home = dashboard, else tasks/feedback */}
        <main
          className="flex-1 min-w-0 overflow-y-auto"
          style={{ backgroundColor: 'var(--slds-g-color-surface-2)', padding: 'var(--slds-g-spacing-6)' }}
        >
          {activeSection === 'home' ? (
            <HomeDashboard
              storeName="Alpine B2B"
              onViewInAgent={handleViewInAgent}
            />
          ) : (
            <>
              <header className="flex items-center flex-wrap" style={{ marginBottom: 'var(--slds-g-spacing-6)', gap: 'var(--slds-g-spacing-3)' }}>
                <h1 className="slds-font-scale-5 slds-font-weight-4 text-[var(--slds-g-color-on-surface-2)]">
                  Alpine B2B
                </h1>
                <span
                  className="rounded-full slds-font-scale-neg-1 slds-font-weight-4 text-[var(--slds-g-color-on-surface-1)]"
                  style={{
                    padding: 'var(--slds-g-spacing-1) var(--slds-g-spacing-2)',
                    backgroundColor: 'var(--slds-g-color-surface-2)',
                    border: 'var(--slds-g-sizing-border-1) solid var(--slds-g-color-border-1)',
                    borderRadius: 'var(--slds-g-radius-border-circle)',
                  }}
                >
                  Under Construction
                </span>
                <button
                  type="button"
                  className="ml-auto slds-font-scale-base slds-font-weight-6 rounded-[var(--slds-g-radius-border-1)] border text-[var(--slds-g-color-on-surface-1)]"
                  style={{
                    height: 'calc(var(--slds-g-spacing-6) + var(--slds-g-spacing-2))',
                    paddingLeft: 'var(--slds-g-spacing-4)',
                    paddingRight: 'var(--slds-g-spacing-4)',
                    backgroundColor: 'var(--slds-g-color-surface-1)',
                    borderColor: 'var(--slds-g-color-border-1)',
                  }}
                >
                  Activate
                </button>
              </header>

              <section style={{ marginBottom: 'var(--slds-g-spacing-6)' }}>
                <h2 className="slds-font-scale-2 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)]" style={{ marginBottom: 'var(--slds-g-spacing-4)' }}>
                  Your Tasks
                </h2>
                <ul className="flex flex-col figma-card figma-shadow-card overflow-hidden">
                  {TASKS.map((task, index) => (
                    <li
                      key={task.id}
                      className={`flex items-center justify-between hover:bg-[#fafafa] ${index < TASKS.length - 1 ? 'border-b' : ''}`}
                      style={{
                        minHeight: 'var(--figma-layout-task-row-min-height)',
                        padding: 'var(--slds-g-spacing-4)',
                        paddingRight: 'var(--slds-g-spacing-6)',
                        gap: 'var(--slds-g-spacing-4)',
                        borderBottomWidth: 'var(--slds-g-sizing-border-1)',
                        borderBottomColor: 'var(--slds-g-color-border-1)',
                      }}
                    >
                      <div className="flex-1 min-w-0">
                        <h3 className="slds-font-scale-2 slds-font-weight-6">
                          <a href="#" className="text-[var(--slds-g-color-accent-2)] underline hover:no-underline">{task.title}</a>
                        </h3>
                        <p className="text-[var(--slds-g-color-on-surface-1)] slds-font-scale-base" style={{ marginTop: 'var(--slds-g-spacing-1)' }}>
                          {task.description}
                        </p>
                      </div>
                      <div className="flex items-center flex-shrink-0" style={{ gap: 'var(--slds-g-spacing-2)' }}>
                        <button type="button" className="flex items-center justify-center text-[var(--slds-g-color-accent-2)]" style={{ width: 'calc(var(--slds-g-spacing-6) + var(--slds-g-spacing-1))', height: 'calc(var(--slds-g-spacing-6) + var(--slds-g-spacing-1))' }} aria-label="Favorite">
                          <Star style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} fill="currentColor" />
                        </button>
                        <button type="button" className="flex items-center justify-center rounded-full bg-[var(--slds-g-color-surface-2)] text-[var(--slds-g-color-on-surface-1)]" style={{ width: 'calc(2 * var(--slds-g-sizing-5))', height: 'calc(2 * var(--slds-g-sizing-5))' }} aria-label="Open">
                          <ChevronRight style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="figma-card figma-shadow-card overflow-hidden">
                <div
                  className="flex items-center"
                  style={{
                    padding: 'var(--slds-g-spacing-4)',
                    gap: 'var(--slds-g-spacing-6)',
                  }}
                >
                  <div
                    className="flex-shrink-0 rounded-full flex items-center justify-center bg-[var(--slds-g-color-brand-base-95)]"
                    style={{ width: 'calc(var(--slds-g-sizing-5) + var(--slds-g-spacing-6))', height: 'calc(var(--slds-g-sizing-5) + var(--slds-g-spacing-6))' }}
                  >
                    <MessageCircle className="text-[var(--slds-g-color-accent-2)]" style={{ width: 'calc(var(--slds-g-sizing-5) + var(--slds-g-spacing-1))', height: 'calc(var(--slds-g-sizing-5) + var(--slds-g-spacing-1))' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="slds-font-scale-2 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)]">
                      We want your feedback!
                    </p>
                    <p className="text-[var(--slds-g-color-on-surface-1)] slds-font-scale-base" style={{ marginTop: 'var(--slds-g-spacing-1)' }}>
                      Have you been successful in setting up your store?
                    </p>
                  </div>
                  <div className="flex items-center flex-shrink-0" style={{ gap: 'var(--slds-g-spacing-2)' }} role="group" aria-label="Rate your experience">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button key={i} type="button" className="text-[var(--slds-g-color-on-surface-1)] hover:opacity-80 focus:outline-none" style={{ fontSize: 'var(--slds-g-font-scale-3)' }} aria-label={`${i} star`}>
                        ☆
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}

          {actionCenterOpen && (
            <div
              className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30"
              onClick={() => setActionCenterOpen(false)}
              role="dialog"
              aria-label="Action Center"
            >
              <div
                className="figma-card overflow-hidden max-h-[80vh] overflow-y-auto"
                style={{
                  width: 'min(90vw, 560px)',
                  padding: 'var(--slds-g-spacing-6)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between" style={{ marginBottom: 'var(--slds-g-spacing-6)' }}>
                  <h2 className="slds-font-scale-3 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)]">All Actions</h2>
                  <button
                    type="button"
                    onClick={() => setActionCenterOpen(false)}
                    className="p-2 text-[var(--slds-g-color-on-surface-1)] hover:text-[var(--slds-g-color-accent-2)]"
                    aria-label="Close"
                  >
                    <X style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                  </button>
                </div>
                <p className="slds-font-scale-1 text-[var(--slds-g-color-on-surface-1)]">
                  Action Center (Phase 7). 11 available actions.
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Right Agentforce panel — 398px width, full height, surface-container-1, Shadow/Elevation/3 - left */}
        {agentPanelOpen ? (
          <aside
            className="flex-shrink-0 z-50 figma-panel-agentforce overflow-hidden self-stretch min-h-0 flex flex-col"
            style={{
              width: 398,
              minWidth: 398,
              maxWidth: 398,
            }}
          >
            <div
              className="flex-shrink-0 flex items-center justify-between bg-[var(--slds-g-color-surface-1)] w-full min-w-0"
              style={{
                height: 52,
                minHeight: 52,
                paddingLeft: 'var(--slds-g-spacing-6)',
                paddingRight: 'var(--slds-g-spacing-6)',
                gap: 'var(--slds-g-spacing-4)',
                borderBottomWidth: 'var(--slds-g-sizing-border-1)',
                borderBottomStyle: 'solid',
                borderBottomColor: 'var(--slds-g-color-border-1)',
              }}
            >
              <div className="flex items-center min-w-0 flex-1 justify-start text-left" style={{ gap: 'var(--slds-g-spacing-2)' }}>
                <button
                  type="button"
                  onClick={resetToInitialScreen}
                  className="slds-font-scale-2 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)] truncate bg-transparent border-0 p-0 cursor-pointer text-left hover:text-[var(--slds-g-color-accent-2)] min-w-0"
                  aria-label="Back to Let's Chat"
                >
                  Agentforce
                </button>
                <button
                  type="button"
                  className="flex items-center justify-center flex-shrink-0 rounded-full bg-[var(--slds-g-color-accent-2)] text-white slds-font-weight-6"
                  style={{ width: 16, height: 16, fontSize: 10 }}
                  aria-label="Information"
                >
                  i
                </button>
              </div>
              <div className="flex items-center flex-shrink-0 justify-end" style={{ gap: 'var(--slds-g-spacing-2)' }}>
                <button type="button" className="p-1 text-[var(--slds-g-color-on-surface-1)] hover:text-[var(--slds-g-color-accent-2)]" aria-label="Pin">
                  <Pin style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                </button>
                <button type="button" className="p-1 text-[var(--slds-g-color-on-surface-1)] hover:text-[var(--slds-g-color-accent-2)]" aria-label="Maximize">
                  <Maximize2 style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                </button>
                <button type="button" className="p-1 pr-0 text-[var(--slds-g-color-on-surface-1)] hover:text-[var(--slds-g-color-accent-2)]" aria-label="Close panel" onClick={() => setAgentPanelOpen(false)}>
                  <X style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                </button>
              </div>
            </div>
            <QuickActionsPanel onPillClick={handleQuickActionPill} />
            <div
              ref={agentScrollRef}
              className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col items-stretch w-full min-w-0 figma-agentforce-middle"
              style={{ padding: 'var(--slds-g-spacing-6)' }}
            >
              {messages.length === 0 ? (
                <>
                  <div className="flex justify-center w-full" style={{ marginBottom: 'var(--slds-g-spacing-6)' }}>
                    <img
                      src="/illustrations-lets-chat.svg"
                      alt=""
                      className="flex-shrink-0 w-full h-auto object-contain"
                      style={{ maxWidth: 320, maxHeight: 200 }}
                      aria-hidden
                    />
                  </div>
                  <h3 className="slds-font-scale-3 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)] mb-3 text-center w-full">
                    Let's Chat!
                  </h3>
                  <p className="text-[var(--slds-g-color-on-surface-1)] text-left slds-font-scale-base w-full mb-6">
                    Hi, I'm Agentforce! I can do things like search for information, summarize records, and draft and revise emails. What can I help you with?
                  </p>
                  <div className="w-full flex flex-col" style={{ gap: 'var(--slds-g-spacing-3)' }}>
                    {INITIAL_SUGGESTED_ACTIONS.map((label) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => sendUserMessage(label)}
                        className="w-full flex items-center justify-between figma-btn-pill hover:bg-[var(--slds-g-color-brand-base-95)] slds-font-scale-1 slds-font-weight-4 text-[var(--slds-g-color-on-surface-2)]"
                        style={{
                          height: 'var(--figma-layout-btn-height)',
                          paddingLeft: 'var(--slds-g-spacing-4)',
                          paddingRight: 'var(--slds-g-spacing-4)',
                          gap: 'var(--slds-g-spacing-2)',
                        }}
                      >
                        <span>{label}</span>
                        <ChevronRight className="flex-shrink-0 text-[var(--slds-g-color-accent-2)]" style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col w-full" style={{ gap: 'var(--slds-g-spacing-4)' }}>
                    {messages.map((msg) => (
                      <div key={msg.id} className="w-full">
                        <MerchantAgentChatMessage role={msg.role} showActions={msg.role === 'agent'}>
                          <div className="flex flex-col gap-2">
                            {msg.blocks.map((block, i) => (
                              <BlockRenderer
                                key={i}
                                block={block}
                                onAction={handleAction}
                              />
                            ))}
                          </div>
                        </MerchantAgentChatMessage>
                      </div>
                    ))}
                  </div>
                  <div className="flex-shrink-0 mt-4 w-full agent-recommendations">
                    <p className="slds-font-scale-1 slds-font-weight-6 text-[var(--slds-g-color-on-surface-2)] mb-3">
                      Recommendations
                    </p>
                    <ul className="list-none pl-0 m-0 flex flex-col agent-recommendations-list">
                      {RECOMMENDATIONS.map((prompt) => (
                        <li key={prompt} className="agent-recommendations-item">
                          <button
                            type="button"
                            onClick={() => sendUserMessage(prompt)}
                            className="agent-recommendations-link"
                          >
                            <span className="agent-recommendations-icon" aria-hidden>
                              <ChevronRight style={{ width: 14, height: 14 }} strokeWidth={2.5} />
                            </span>
                            <span className="agent-recommendations-text">{prompt}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
            <div
              className="flex-shrink-0 bg-[var(--slds-g-color-surface-2)] w-full min-w-0"
              style={{
                padding: 'var(--slds-g-spacing-6)',
                borderTopWidth: 'var(--slds-g-sizing-border-1)',
                borderTopStyle: 'solid',
                borderTopColor: 'var(--slds-g-color-border-1)',
              }}
            >
              <div
                className="flex items-center figma-input-composer w-full"
                style={{
                  height: 'var(--figma-layout-input-height)',
                  paddingLeft: 'var(--slds-g-spacing-4)',
                  paddingRight: 'var(--slds-g-spacing-4)',
                  gap: 0,
                }}
              >
                <button
                  type="button"
                  className="flex items-center justify-center rounded-full bg-[var(--slds-g-color-surface-2)] text-[var(--slds-g-color-on-surface-1)] hover:bg-[var(--slds-g-color-border-1)] hover:text-[var(--slds-g-color-accent-2)]"
                  style={{ width: 'calc(2 * var(--slds-g-sizing-5))', height: 'calc(2 * var(--slds-g-sizing-5))' }}
                  aria-label="Attach"
                >
                  +
                </button>
                <input
                  type="text"
                  placeholder="Describe your task or ask a question..."
                  className="flex-1 min-w-0 border-0 bg-transparent focus:outline-none text-[var(--slds-g-color-on-surface-2)] slds-font-scale-1"
                  style={{ height: '100%' }}
                  value={composerValue}
                  onChange={(e) => setComposerValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleComposerSubmit();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleComposerSubmit}
                  className="flex items-center justify-center text-[var(--slds-g-color-on-surface-1)] hover:text-[var(--slds-g-color-accent-2)]"
                  style={{ width: 'calc(2 * var(--slds-g-sizing-5))', height: 'calc(2 * var(--slds-g-sizing-5))' }}
                  aria-label="Send"
                >
                  <Send style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                </button>
                <button type="button" className="flex items-center justify-center text-[var(--slds-g-color-on-surface-1)] hover:text-[var(--slds-g-color-accent-2)]" style={{ width: 'calc(2 * var(--slds-g-sizing-5))', height: 'calc(2 * var(--slds-g-sizing-5))' }} aria-label="Voice input">
                  <Mic style={{ width: 'var(--slds-g-sizing-5)', height: 'var(--slds-g-sizing-5)' }} />
                </button>
              </div>
            </div>
          </aside>
        ) : (
          <div className="w-12 flex-shrink-0 flex items-center justify-center border-l bg-[var(--slds-g-color-surface-2)]" style={{ borderColor: 'var(--slds-g-color-border-1)' }}>
            <button type="button" className="p-2 text-[var(--slds-g-color-on-surface-1)] hover:text-[var(--slds-g-color-accent-2)] text-xl" aria-label="Expand panel" onClick={() => setAgentPanelOpen(true)}>
              &gt;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

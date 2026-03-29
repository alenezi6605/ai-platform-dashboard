import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, CheckCircle, Zap, Bot } from 'lucide-react';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

// TODO: wire to GET /api/v1/companies/:id/stats
const MOCK_STATS = {
  messagesToday: 248,
  messagesYesterday: 193,
  resolutionRate: 87,
  avgResponseTime: '1.4s',
  activeAgents: 3,
  totalAgents: 5,
};

// TODO: wire to GET /api/v1/agents
const MOCK_AGENTS = [
  { id: '1', name: 'Support Agent', status: 'active', channel: 'Web Chat', messages: 142 },
  { id: '2', name: 'Sales Assistant', status: 'active', channel: 'WhatsApp', messages: 87 },
  { id: '3', name: 'FAQ Bot', status: 'idle', channel: 'API', messages: 19 },
  { id: '4', name: 'Onboarding Guide', status: 'inactive', channel: 'Web Chat', messages: 0 },
];

// TODO: wire to GET /api/v1/conversations?limit=5
const MOCK_CONVS = [
  { id: 'CONV-0042', agentName: 'Support Agent', channel: 'Web Chat', time: '2m ago', timeAr: 'منذ دقيقتين' },
  { id: 'CONV-0041', agentName: 'Sales Assistant', channel: 'WhatsApp', time: '8m ago', timeAr: 'منذ 8 دقائق' },
  { id: 'CONV-0040', agentName: 'FAQ Bot', channel: 'API', time: '15m ago', timeAr: 'منذ 15 دقيقة' },
  { id: 'CONV-0039', agentName: 'Support Agent', channel: 'Web Chat', time: '1h ago', timeAr: 'منذ ساعة' },
];

function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setValue(target); clearInterval(timer); }
      else setValue(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

function MetricCard({ icon: Icon, label, value, sub, delta }) {
  return (
    <div className="card card--no-hover" style={{ minWidth: 200 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{
          width: 36, height: 36,
          background: '#F7F0E2',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={20} color="#C19B4D" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#6B6B6B', letterSpacing: '0.02em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#0E0E0E', letterSpacing: '-0.03em', marginBottom: 4 }}>
        {value}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#6B6B6B' }}>{sub}</span>
        {delta !== undefined && (
          <span style={{ fontSize: 11, fontWeight: 600, color: delta >= 0 ? '#2A9E6A' : '#D94F4F' }}>
            {delta >= 0 ? '+' : ''}{delta}%
          </span>
        )}
      </div>
    </div>
  );
}

function TokenBar({ used, total, resetsOn, lang, t }) {
  const pct = Math.round((used / total) * 100);
  const fillColor = pct > 95 ? '#D94F4F' : pct > 80 ? '#E8A020' : '#C19B4D';
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t2 = setTimeout(() => setWidth(pct), 50);
    return () => clearTimeout(t2);
  }, [pct]);

  return (
    <div className="card card--no-hover" style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#0E0E0E', marginBottom: 4 }}>
            {t('dashboard.tokenBudget')}
          </p>
          <p style={{ fontSize: 13, color: '#6B6B6B' }}>
            {t('dashboard.tokenUsed', { n: used.toLocaleString(), total: total.toLocaleString() })}
          </p>
        </div>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#9A9A9A', whiteSpace: 'nowrap', flexShrink: 0 }}>
          {t('dashboard.tokenResets', { date: resetsOn })}
        </span>
      </div>
      <div style={{ marginTop: 16, height: 8, background: '#F5F3EE', borderRadius: 9999, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${width}%`,
          background: fillColor,
          borderRadius: 9999,
          transition: 'width 0.6s ease',
        }} />
      </div>
      <p style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: '#0E0E0E', textAlign: 'end' }}>
        {t('dashboard.tokenPercent', { n: pct })}
      </p>
    </div>
  );
}

export default function OverviewPage() {
  const { t, lang, isRTL } = useLanguage();
  const { company } = useAuth();
  const navigate = useNavigate();
  const countMessages = useCountUp(MOCK_STATS.messagesToday);
  const delta = Math.round(((MOCK_STATS.messagesToday - MOCK_STATS.messagesYesterday) / MOCK_STATS.messagesYesterday) * 100);

  return (
    <>
      <PageHeader title={t('dashboard.title')} />
      <div className="page-body">
        {/* Section label */}
        <div className="section-label" style={{ marginBottom: 20 }}>
          <span>{t('dashboard.sectionLabel')}</span>
        </div>

        {/* Metric cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 16,
        }}
          className="metrics-grid"
        >
          <MetricCard
            icon={MessageSquare}
            label={t('dashboard.messages')}
            value={countMessages}
            sub={t('dashboard.messagesVs', { n: MOCK_STATS.messagesYesterday })}
            delta={delta}
          />
          <MetricCard
            icon={CheckCircle}
            label={t('dashboard.resolutionRate')}
            value={`${MOCK_STATS.resolutionRate}%`}
            sub={t('dashboard.resolutionSub')}
          />
          <MetricCard
            icon={Zap}
            label={t('dashboard.avgResponseTime')}
            value={MOCK_STATS.avgResponseTime}
            sub={t('dashboard.avgResponseSub')}
          />
          <MetricCard
            icon={Bot}
            label={t('dashboard.activeAgents')}
            value={
              <span>
                {MOCK_STATS.activeAgents}
                <span style={{ fontSize: 18, fontWeight: 700, color: '#9A9A9A' }}>
                  {' / '}{MOCK_STATS.totalAgents}
                </span>
              </span>
            }
            sub={t('dashboard.activeAgentsSub')}
          />
        </div>

        {/* Two column */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 16, alignItems: 'stretch' }}
          className="two-col-section"
        >
          {/* Agent Status */}
          <div className="card card--no-hover">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <p className="card-title">{t('dashboard.agentStatus')}</p>
              <button
                onClick={() => navigate('/dashboard/agents')}
                style={{ fontSize: 13, fontWeight: 500, color: '#C19B4D' }}
                onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
              >
                {t('dashboard.viewAll')}
              </button>
            </div>
            {MOCK_AGENTS.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <Bot size={32} color="#E8E4DE" strokeWidth={1.75} aria-hidden="true" />
                <p style={{ marginTop: 10, fontSize: 14, color: '#6B6B6B' }}>{t('dashboard.noAgents')}</p>
                <button
                  onClick={() => navigate('/dashboard/agents/new')}
                  style={{ marginTop: 8, fontSize: 13, fontWeight: 600, color: '#C19B4D' }}
                >
                  {t('dashboard.createAgent')}
                </button>
              </div>
            ) : (
              MOCK_AGENTS.map((agent, i) => (
                <div
                  key={agent.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    height: 52,
                    borderBottom: i < MOCK_AGENTS.length - 1 ? '1px solid #F0EDE8' : 'none',
                    cursor: 'pointer',
                    padding: '0 4px',
                    borderRadius: 6,
                    transition: 'background 0.15s',
                  }}
                  onClick={() => navigate(`/dashboard/agents/${agent.id}`)}
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#FAFAF8'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                    background: agent.status === 'active' ? '#2A9E6A' : agent.status === 'idle' ? '#E8A020' : '#9A9A9A',
                  }} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#0E0E0E', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {agent.name}
                  </span>
                  <span className="tag">{agent.channel}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#6B6B6B', whiteSpace: 'nowrap' }}>
                    {agent.messages}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Recent Conversations */}
          <div className="card card--no-hover">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <p className="card-title">{t('dashboard.recentConversations')}</p>
              <button
                onClick={() => navigate('/dashboard/conversations')}
                style={{ fontSize: 13, fontWeight: 500, color: '#C19B4D' }}
                onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
              >
                {t('dashboard.viewAll')}
              </button>
            </div>
            {MOCK_CONVS.length === 0 ? (
              <p style={{ fontSize: 14, color: '#6B6B6B', padding: '24px 0', textAlign: 'center' }}>
                {t('dashboard.noConversations')}
              </p>
            ) : (
              MOCK_CONVS.map((conv, i) => {
                const initials = conv.agentName.charAt(0).toUpperCase();
                return (
                  <div
                    key={conv.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      height: 56,
                      borderBottom: i < MOCK_CONVS.length - 1 ? '1px solid #F0EDE8' : 'none',
                      cursor: 'pointer',
                      padding: '0 4px',
                      borderRadius: 6,
                      transition: 'background 0.15s',
                    }}
                    onClick={() => navigate(`/dashboard/conversations/${conv.id}`)}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#FAFAF8'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <div style={{
                      width: 32, height: 32, borderRadius: 9999, background: '#F0E8D4',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, color: '#C19B4D', flexShrink: 0,
                    }}>
                      {initials}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#0E0E0E' }}>#{conv.id}</p>
                      <p style={{ fontSize: 11, color: '#9A9A9A' }}>{conv.agentName}</p>
                    </div>
                    <span className="tag">{conv.channel}</span>
                    <span style={{ fontSize: 11, fontWeight: 500, color: '#9A9A9A', whiteSpace: 'nowrap' }}>
                      {lang === 'ar' ? conv.timeAr : conv.time}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Token bar */}
        {company?.tokenBudget && (
          <TokenBar
            used={company.tokenBudget.used}
            total={company.tokenBudget.monthly}
            resetsOn={company.tokenBudget.resetsOn}
            lang={lang}
            t={t}
          />
        )}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .two-col-section { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 767px) {
          .metrics-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 479px) {
          .metrics-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}

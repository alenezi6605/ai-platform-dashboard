import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, MessageSquare, Clock, MoreVertical } from 'lucide-react';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import EmptyState from '../components/shared/EmptyState';
import ConfirmationModal from '../components/shared/ConfirmationModal';
import { useLanguage } from '../context/LanguageContext';

// TODO: wire to GET /api/v1/agents
const MOCK_AGENTS = [
  {
    id: '1', name: 'Support Agent', description: 'Handles general customer support queries for web chat.',
    status: 'active', channel: 'Web Chat', messages: 142, lastActive: '2h ago', lastActiveAr: 'منذ ساعتين',
  },
  {
    id: '2', name: 'Sales Assistant', description: 'Qualifies leads and answers product questions via WhatsApp.',
    status: 'active', channel: 'WhatsApp', messages: 87, lastActive: '30m ago', lastActiveAr: 'منذ 30 دقيقة',
  },
  {
    id: '3', name: 'FAQ Bot', description: 'Answers frequently asked questions via the REST API.',
    status: 'idle', channel: 'API', messages: 19, lastActive: '3h ago', lastActiveAr: 'منذ 3 ساعات',
  },
  {
    id: '4', name: 'Onboarding Guide', description: null,
    status: 'inactive', channel: 'Web Chat', messages: 0, lastActive: null, lastActiveAr: null,
  },
];

function AgentCard({ agent, onEdit, onDelete, onDeactivate }) {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className="card"
      style={{ cursor: 'pointer', position: 'relative' }}
      onClick={() => navigate(`/dashboard/agents/${agent.id}`)}
    >
      {/* Row 1 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{
          width: 40, height: 40, borderRadius: 9999, background: '#F0E8D4',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 700, color: '#C19B4D', flexShrink: 0,
        }}>
          {agent.name.charAt(0).toUpperCase()}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StatusBadge status={agent.status} />
          {/* Kebab */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
              aria-label="Agent options"
              style={{
                width: 28, height: 28,
                borderRadius: 'var(--radius-md)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#6B6B6B',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#F5F3EE'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <MoreVertical size={16} strokeWidth={1.75} />
            </button>
            {menuOpen && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                  onClick={(e) => { e.stopPropagation(); setMenuOpen(false); }}
                />
                <div style={{
                  position: 'absolute',
                  top: 32, right: 0,
                  background: '#fff',
                  border: '1px solid #E8E4DE',
                  borderRadius: 10,
                  boxShadow: '0 8px 24px rgba(14,14,14,0.10)',
                  zIndex: 20,
                  minWidth: 130,
                  overflow: 'hidden',
                }}>
                  {[
                    { label: t('agents.edit'), action: () => { setMenuOpen(false); onEdit(agent); } },
                    { label: t('agents.deactivate'), action: () => { setMenuOpen(false); onDeactivate(agent); } },
                    { label: t('agents.delete'), action: () => { setMenuOpen(false); onDelete(agent); }, danger: true },
                  ].map(({ label, action, danger }) => (
                    <button
                      key={label}
                      onClick={(e) => { e.stopPropagation(); action(); }}
                      style={{
                        display: 'block', width: '100%', textAlign: 'start',
                        padding: '10px 16px', fontSize: 13, fontWeight: 500,
                        color: danger ? '#D94F4F' : '#0E0E0E',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = '#F5F3EE'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Row 2 — Name */}
      <p style={{ fontSize: 16, fontWeight: 700, color: '#0E0E0E', marginTop: 12 }}>
        {agent.name}
      </p>

      {/* Row 3 — Description */}
      {agent.description && (
        <p className="truncate-2" style={{ fontSize: 13, color: '#6B6B6B', marginTop: 4 }}>
          {agent.description}
        </p>
      )}

      {/* Row 4 — Channel */}
      <div style={{ marginTop: 10 }}>
        <span className="tag">{agent.channel}</span>
      </div>

      {/* Divider */}
      <div style={{ borderTop: '1px solid #F0EDE8', margin: '16px 0' }} />

      {/* Stats */}
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <MessageSquare size={14} color="#9A9A9A" strokeWidth={1.75} aria-hidden="true" />
          <span style={{ fontSize: 13, fontWeight: 600, color: '#0E0E0E' }}>{agent.messages}</span>
          <span style={{ fontSize: 13, color: '#9A9A9A' }}>{t('agents.messages')}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Clock size={14} color="#9A9A9A" strokeWidth={1.75} aria-hidden="true" />
          <span style={{ fontSize: 13, color: '#6B6B6B' }}>
            {agent.lastActive
              ? (lang === 'ar' ? t('agents.lastActive', { time: agent.lastActiveAr }) : t('agents.lastActive', { time: agent.lastActive }))
              : t('agents.neverActive')}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AgentsPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [agents, setAgents] = useState(MOCK_AGENTS);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleDelete = (agent) => setDeleteTarget(agent);
  const confirmDelete = () => {
    setAgents((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <>
      <PageHeader
        title={t('agents.title')}
        action={
          <button
            className="btn btn--primary"
            onClick={() => navigate('/dashboard/agents/new')}
          >
            {t('agents.newAgent')}
          </button>
        }
      />
      <div className="page-body">
        <div className="section-label" style={{ marginBottom: 20 }}>
          <span>{t('agents.sectionLabel')}</span>
        </div>

        {agents.length === 0 ? (
          <EmptyState
            icon={Bot}
            title={t('agents.emptyTitle')}
            sub={t('agents.emptySub')}
            cta={
              <button
                className="btn btn--primary"
                onClick={() => navigate('/dashboard/agents/new')}
              >
                {t('agents.emptyCta')}
              </button>
            }
          />
        ) : (
          <div className="agents-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {agents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onEdit={(a) => navigate(`/dashboard/agents/${a.id}`)}
                onDelete={handleDelete}
                onDeactivate={(a) => setAgents((prev) =>
                  prev.map((ag) => ag.id === a.id ? { ...ag, status: 'inactive' } : ag)
                )}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <style>{`
        @media (max-width: 900px) {
          .agents-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 599px) {
          .agents-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}

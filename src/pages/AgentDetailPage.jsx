import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Shield, Pencil, Trash2, X } from 'lucide-react';
import PageHeader from '../components/shared/PageHeader';
import ToggleSwitch from '../components/shared/ToggleSwitch';
import ConfirmationModal from '../components/shared/ConfirmationModal';
import EmptyState from '../components/shared/EmptyState';
import { useLanguage } from '../context/LanguageContext';
import ToastContainer from '../components/shared/Toast';
import { useToast } from '../hooks/useToast';

// TODO: wire to GET /api/v1/agents/:id
const MOCK_AGENT = {
  id: '1',
  name: 'Support Agent',
  description: 'Handles general customer support queries for web chat.',
  instructions: 'You are a helpful assistant for Al-Noor Enterprises. You respond in a professional, friendly tone. Always greet users warmly and try to resolve their issue within 3 turns.',
  status: 'active',
  channel: 'Web Chat',
  model: 'gpt-4o',
  rules: [
    { id: 'r1', type: 'behavior', content: 'Always respond in the language the user writes in.' },
    { id: 'r2', type: 'restriction', content: 'Never discuss competitor products.' },
    { id: 'r3', type: 'persona', content: 'Introduce yourself as "Support" on first message.' },
    { id: 'r4', type: 'escalation', content: 'If user asks for a human agent, escalate immediately.' },
  ],
  memory: [
    { id: 'm1', key: 'company_name', value: 'Al-Noor Enterprises' },
    { id: 'm2', key: 'support_hours', value: 'Sunday to Thursday, 8AM to 6PM' },
  ],
};

const RULE_TYPES = ['behavior', 'restriction', 'persona', 'escalation'];
const RULE_COLORS = {
  behavior:    { bg: '#EAF7F1', text: '#2A9E6A' },
  restriction: { bg: 'rgba(217,79,79,0.08)', text: '#D94F4F' },
  persona:     { bg: '#F7F0E2', text: '#A07E37' },
  escalation:  { bg: '#FEF4E2', text: '#E8A020' },
};

const RULE_TAB_KEYS = ['all', 'behavior', 'restriction', 'persona', 'escalation'];

function RuleTypeBadge({ type }) {
  const cfg = RULE_COLORS[type] || { bg: '#F5F3EE', text: '#6B6B6B' };
  return (
    <span style={{
      background: cfg.bg, color: cfg.text,
      fontSize: 9, fontWeight: 700, letterSpacing: '0.06em',
      textTransform: 'uppercase', padding: '3px 8px', borderRadius: 9999,
      whiteSpace: 'nowrap', flexShrink: 0,
    }}>
      {type}
    </span>
  );
}

export default function AgentDetailPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const { toasts, addToast, removeToast } = useToast();

  const [agent, setAgent] = useState(isNew ? {
    name: '', description: '', instructions: '',
    status: 'active', channel: 'Web Chat', model: 'gpt-4o',
    rules: [], memory: [],
  } : { ...MOCK_AGENT });

  const [isDirty, setIsDirty] = useState(isNew);
  const [activeRuleTab, setActiveRuleTab] = useState('all');
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [ruleForm, setRuleForm] = useState({ type: 'behavior', content: '' });
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const update = (key, val) => { setAgent((p) => ({ ...p, [key]: val })); setIsDirty(true); };

  const handleSave = async () => {
    setSaving(true);
    // TODO: PUT /api/v1/agents/:id or POST /api/v1/agents
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    setIsDirty(false);
    addToast(t('shared.toastSuccess'), 'success');
    if (isNew) navigate('/dashboard/agents');
  };

  const filteredRules = activeRuleTab === 'all'
    ? agent.rules
    : agent.rules.filter((r) => r.type === activeRuleTab);

  const addRule = () => {
    if (!ruleForm.content.trim()) return;
    if (editingRuleId) {
      setAgent((p) => ({
        ...p,
        rules: p.rules.map((r) => r.id === editingRuleId ? { ...r, ...ruleForm } : r),
      }));
      setEditingRuleId(null);
    } else {
      setAgent((p) => ({
        ...p,
        rules: [...p.rules, { id: `r${Date.now()}`, ...ruleForm }],
      }));
    }
    setRuleForm({ type: 'behavior', content: '' });
    setShowRuleForm(false);
    setIsDirty(true);
  };

  const deleteRule = (rid) => {
    setAgent((p) => ({ ...p, rules: p.rules.filter((r) => r.id !== rid) }));
    setIsDirty(true);
  };

  const deleteMemory = (mid) => {
    setAgent((p) => ({ ...p, memory: p.memory.filter((m) => m.id !== mid) }));
    setIsDirty(true);
  };

  const confirmDeleteAgent = () => {
    // TODO: DELETE /api/v1/agents/:id
    navigate('/dashboard/agents');
  };

  return (
    <>
      <PageHeader
        title={isNew ? 'New Agent' : agent.name}
        backTo="/dashboard/agents"
        backLabel={t('agentDetail.back')}
        action={isDirty ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn--ghost" onClick={() => { setIsDirty(false); navigate('/dashboard/agents'); }}>
              {t('agentDetail.cancel')}
            </button>
            <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
              {saving ? '...' : t('agentDetail.save')}
            </button>
          </div>
        ) : null}
      />

      <div className="page-body">
        <div className="agent-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16, alignItems: 'start' }}>

          {/* LEFT COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Basic Info */}
            <div className="card card--no-hover">
              <p className="card-title" style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #F0EDE8' }}>
                {t('agentDetail.basicInfo')}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">{t('agentDetail.nameLabel')}</label>
                  <input
                    className="form-input"
                    value={agent.name}
                    onChange={(e) => update('name', e.target.value)}
                    placeholder={t('agentDetail.namePlaceholder')}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('agentDetail.descLabel')}</label>
                  <textarea
                    className="form-textarea"
                    value={agent.description}
                    onChange={(e) => update('description', e.target.value)}
                    placeholder={t('agentDetail.descPlaceholder')}
                    style={{ height: 80 }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('agentDetail.instructionsLabel')}</label>
                  <p style={{ fontSize: 12, color: '#9A9A9A', marginBottom: 8 }}>
                    {t('agentDetail.instructionsSub')}
                  </p>
                  <textarea
                    className="form-textarea"
                    value={agent.instructions}
                    onChange={(e) => update('instructions', e.target.value)}
                    placeholder={t('agentDetail.instructionsPlaceholder')}
                    style={{ height: 140 }}
                  />
                </div>
              </div>
            </div>

            {/* Rules */}
            <div className="card card--no-hover">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <p className="card-title">{t('agentDetail.rulesTitle')}</p>
                <button
                  className="btn btn--ghost btn--sm"
                  onClick={() => { setShowRuleForm(true); setEditingRuleId(null); setRuleForm({ type: 'behavior', content: '' }); }}
                >
                  {t('agentDetail.addRule')}
                </button>
              </div>

              {/* Tab strip */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                {RULE_TAB_KEYS.map((tab) => {
                  const active = activeRuleTab === tab;
                  const labelKey = `agentDetail.ruleTabs.${tab}`;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveRuleTab(tab)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 9999,
                        fontSize: 11, fontWeight: 600, letterSpacing: '0.04em',
                        border: active ? '1px solid rgba(193,155,77,0.4)' : '1px solid transparent',
                        background: active ? '#F7F0E2' : '#F5F3EE',
                        color: active ? '#C19B4D' : '#6B6B6B',
                        cursor: 'pointer',
                      }}
                    >
                      {t(labelKey)}
                    </button>
                  );
                })}
              </div>

              {/* Add / Edit rule form */}
              {showRuleForm && (
                <div style={{
                  background: '#FAFAF8', border: '1px solid #E8E4DE',
                  borderRadius: 'var(--radius-lg)', padding: 16, marginBottom: 12,
                }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <select
                      className="form-select"
                      value={ruleForm.type}
                      onChange={(e) => setRuleForm((p) => ({ ...p, type: e.target.value }))}
                      style={{ maxWidth: 160 }}
                    >
                      {RULE_TYPES.map((rt) => (
                        <option key={rt} value={rt}>{t(`agentDetail.ruleTabs.${rt}`)}</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    className="form-textarea"
                    value={ruleForm.content}
                    onChange={(e) => setRuleForm((p) => ({ ...p, content: e.target.value }))}
                    placeholder={t('agentDetail.ruleContentPlaceholder')}
                    style={{ height: 80, marginBottom: 8 }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn--primary btn--sm" onClick={addRule}>
                      {t('agentDetail.addRuleBtn')}
                    </button>
                    <button className="btn btn--ghost btn--sm" onClick={() => { setShowRuleForm(false); setEditingRuleId(null); }}>
                      {t('shared.cancel')}
                    </button>
                  </div>
                </div>
              )}

              {filteredRules.length === 0 ? (
                <EmptyState icon={Shield} title={t('agentDetail.rulesEmptyTitle')} sub={t('agentDetail.rulesEmptySub')} />
              ) : (
                filteredRules.map((rule) => (
                  <div
                    key={rule.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '12px 0', borderBottom: '1px solid #F0EDE8',
                    }}
                  >
                    <RuleTypeBadge type={rule.type} />
                    <p style={{ fontSize: 14, color: '#0E0E0E', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {rule.content}
                    </p>
                    <button
                      onClick={() => { setEditingRuleId(rule.id); setRuleForm({ type: rule.type, content: rule.content }); setShowRuleForm(true); }}
                      style={{ color: '#9A9A9A', padding: 4 }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#C19B4D'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#9A9A9A'; }}
                      aria-label="Edit rule"
                    >
                      <Pencil size={16} strokeWidth={1.75} />
                    </button>
                    <button
                      onClick={() => deleteRule(rule.id)}
                      style={{ color: '#9A9A9A', padding: 4 }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#D94F4F'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#9A9A9A'; }}
                      aria-label="Delete rule"
                    >
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Memory entries */}
            <div className="card card--no-hover">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <p className="card-title">{t('agentDetail.memoryTitle')}</p>
                <button className="btn btn--ghost btn--sm">{t('agentDetail.addMemory')}</button>
              </div>
              {agent.memory.length === 0 ? (
                <p style={{ fontSize: 13, color: '#9A9A9A', padding: '16px 0' }}>{t('memory.emptyTitle')}</p>
              ) : (
                agent.memory.map((entry, i) => (
                  <div
                    key={entry.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 0', borderBottom: i < agent.memory.length - 1 ? '1px solid #F0EDE8' : 'none',
                    }}
                  >
                    <span style={{
                      background: '#F5F3EE', padding: '2px 8px', borderRadius: 4,
                      fontSize: 13, fontWeight: 600, color: '#0E0E0E', flexShrink: 0,
                    }}>{entry.key}</span>
                    <span style={{ fontSize: 14, color: '#6B6B6B', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {entry.value}
                    </span>
                    <button
                      onClick={() => deleteMemory(entry.id)}
                      style={{ color: '#9A9A9A', padding: 4 }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#D94F4F'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#9A9A9A'; }}
                      aria-label="Delete memory entry"
                    >
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Channel */}
            <div className="card card--no-hover">
              <p className="card-title" style={{ marginBottom: 12 }}>{t('agentDetail.channelTitle')}</p>
              <p style={{ fontSize: 12, color: '#9A9A9A', marginBottom: 10 }}>{t('agentDetail.channelSub')}</p>
              <select
                className="form-select"
                value={agent.channel}
                onChange={(e) => update('channel', e.target.value)}
              >
                {['Web Chat', 'WhatsApp', 'API'].map((ch) => (
                  <option key={ch} value={ch}>{ch}</option>
                ))}
              </select>
            </div>

            {/* Model */}
            <div className="card card--no-hover">
              <p className="card-title" style={{ marginBottom: 12 }}>{t('agentDetail.modelTitle')}</p>
              <p style={{ fontSize: 12, color: '#9A9A9A', marginBottom: 10 }}>{t('agentDetail.modelSub')}</p>
              {/* TODO: wire to GET /api/v1/models */}
              <select
                className="form-select"
                value={agent.model}
                onChange={(e) => update('model', e.target.value)}
              >
                {['gpt-4o', 'gpt-4o-mini', 'claude-3-5-sonnet', 'claude-3-haiku'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div className="card card--no-hover">
              <p className="card-title" style={{ marginBottom: 16 }}>{t('agentDetail.statusTitle')}</p>
              <ToggleSwitch
                id="agent-status-toggle"
                checked={agent.status === 'active'}
                onChange={(val) => update('status', val ? 'active' : 'inactive')}
                label={agent.status === 'active' ? t('agentDetail.statusActive') : t('agentDetail.statusInactive')}
              />
            </div>

            {/* Danger Zone */}
            {!isNew && (
              <div
                className="card card--no-hover"
                style={{
                  borderColor: 'rgba(217,79,79,0.3)',
                  background: 'rgba(217,79,79,0.02)',
                }}
              >
                <p className="card-title" style={{ marginBottom: 16, color: '#D94F4F' }}>
                  {t('agentDetail.dangerZone')}
                </p>
                <button
                  className="btn btn--danger-ghost btn--full"
                  style={{ borderRadius: 'var(--radius-lg)' }}
                  onClick={() => setDeleteTarget(agent)}
                >
                  {t('agentDetail.deleteAgent')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteAgent}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <style>{`
        @media (max-width: 900px) {
          .agent-detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}

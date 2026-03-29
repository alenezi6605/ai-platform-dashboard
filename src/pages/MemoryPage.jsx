import { useState } from 'react';
import { Brain, Pencil, Trash2, X } from 'lucide-react';
import PageHeader from '../components/shared/PageHeader';
import EmptyState from '../components/shared/EmptyState';
import ConfirmationModal from '../components/shared/ConfirmationModal';
import ToastContainer from '../components/shared/Toast';
import { useToast } from '../hooks/useToast';
import { useLanguage } from '../context/LanguageContext';

// TODO: wire to GET /api/v1/memory
const MOCK_MEMORY = [
  { id: 'm1', key: 'company_name', value: 'Al-Noor Enterprises', scope: 'company', agentId: null, agentName: null, created: '2026-03-15' },
  { id: 'm2', key: 'support_hours', value: 'Sunday to Thursday, 8AM to 6PM', scope: 'company', agentId: null, agentName: null, created: '2026-03-15' },
  { id: 'm3', key: 'default_greeting', value: 'Hello! How can I assist you today?', scope: 'agent', agentId: '1', agentName: 'Support Agent', created: '2026-03-20' },
  { id: 'm4', key: 'escalation_email', value: 'support@alnoor.kw', scope: 'company', agentId: null, agentName: null, created: '2026-03-22' },
  { id: 'm5', key: 'sales_pitch', value: 'Focus on value, not price. Highlight 3-year warranty.', scope: 'agent', agentId: '2', agentName: 'Sales Assistant', created: '2026-03-25' },
];

const MOCK_AGENTS = [
  { id: '1', name: 'Support Agent' },
  { id: '2', name: 'Sales Assistant' },
  { id: '3', name: 'FAQ Bot' },
];

const SCOPE_TABS = ['all', 'company', 'agent'];

const TH = ({ children, width }) => (
  <th style={{
    width, textAlign: 'start', padding: '0 16px',
    fontSize: 11, fontWeight: 700, letterSpacing: '0.06em',
    textTransform: 'uppercase', color: '#6B6B6B',
  }}>
    {children}
  </th>
);

function SlidePanelOverlay({ onClose }) {
  return (
    <div
      className="overlay"
      onClick={onClose}
      style={{ zIndex: 90 }}
      aria-hidden="true"
    />
  );
}

export default function MemoryPage() {
  const { t, isRTL } = useLanguage();
  const { toasts, addToast, removeToast } = useToast();

  const [entries, setEntries] = useState(MOCK_MEMORY);
  const [scopeFilter, setScopeFilter] = useState('all');
  const [panelOpen, setPanelOpen] = useState(false);
  const [editEntry, setEditEntry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({ key: '', value: '', scope: 'company', agentId: '' });

  const filtered = entries.filter((e) => {
    if (scopeFilter === 'all') return true;
    return e.scope === scopeFilter;
  });

  const openAdd = () => {
    setEditEntry(null);
    setForm({ key: '', value: '', scope: 'company', agentId: '' });
    setPanelOpen(true);
  };

  const openEdit = (entry) => {
    setEditEntry(entry);
    setForm({ key: entry.key, value: entry.value, scope: entry.scope, agentId: entry.agentId || '' });
    setPanelOpen(true);
  };

  const handleSave = async () => {
    // TODO: POST or PUT /api/v1/memory
    if (editEntry) {
      setEntries((prev) => prev.map((e) => e.id === editEntry.id
        ? {
            ...e,
            key: form.key, value: form.value, scope: form.scope,
            agentId: form.scope === 'agent' ? form.agentId : null,
            agentName: form.scope === 'agent' ? (MOCK_AGENTS.find((a) => a.id === form.agentId)?.name || null) : null,
          }
        : e
      ));
    } else {
      const newEntry = {
        id: `m${Date.now()}`,
        key: form.key, value: form.value, scope: form.scope,
        agentId: form.scope === 'agent' ? form.agentId : null,
        agentName: form.scope === 'agent' ? (MOCK_AGENTS.find((a) => a.id === form.agentId)?.name || null) : null,
        created: new Date().toISOString().split('T')[0],
      };
      setEntries((prev) => [...prev, newEntry]);
    }
    setPanelOpen(false);
    addToast(t('shared.toastSuccess'), 'success');
  };

  const confirmDelete = () => {
    setEntries((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const formatDate = (d) => {
    const date = new Date(d);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <>
      <PageHeader
        title={t('memory.title')}
        action={
          <button className="btn btn--primary" onClick={openAdd}>
            {t('memory.addEntry')}
          </button>
        }
      />

      <div className="page-body">
        <div className="section-label" style={{ marginBottom: 16 }}>
          <span>{t('memory.sectionLabel')}</span>
        </div>

        {/* Scope tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
          {SCOPE_TABS.map((tab) => {
            const active = scopeFilter === tab;
            const labelMap = { all: t('memory.scopeAll'), company: t('memory.scopeCompany'), agent: t('memory.scopeAgent') };
            return (
              <button
                key={tab}
                onClick={() => setScopeFilter(tab)}
                style={{
                  padding: '5px 14px', borderRadius: 9999,
                  fontSize: 12, fontWeight: 600,
                  border: active ? '1px solid rgba(193,155,77,0.4)' : '1px solid transparent',
                  background: active ? '#F7F0E2' : '#F5F3EE',
                  color: active ? '#C19B4D' : '#6B6B6B',
                  cursor: 'pointer',
                }}
              >
                {labelMap[tab]}
              </button>
            );
          })}
        </div>

        {/* Table */}
        <div style={{
          background: '#fff', border: '1px solid #E8E4DE',
          borderRadius: 'var(--radius-xl)', overflow: 'hidden',
        }}>
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table style={{ width: '100%', minWidth: 700, borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#FAFAF8', borderBottom: '1px solid #E8E4DE', height: 40 }}>
                  <TH width={200}>{t('memory.tableKey')}</TH>
                  <TH>{t('memory.tableValue')}</TH>
                  <TH width={140}>{t('memory.tableScope')}</TH>
                  <TH width={140}>{t('memory.tableAgent')}</TH>
                  <TH width={140}>{t('memory.tableCreated')}</TH>
                  <TH width={80}>{t('memory.tableActions')}</TH>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        icon={Brain}
                        title={t('memory.emptyTitle')}
                        sub={t('memory.emptySub')}
                      />
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry, i) => (
                    <tr
                      key={entry.id}
                      style={{
                        height: 52, borderBottom: i < filtered.length - 1 ? '1px solid #F0EDE8' : 'none',
                      }}
                    >
                      <td style={{ padding: '0 16px' }}>
                        <span style={{
                          background: '#F5F3EE', padding: '2px 8px', borderRadius: 4,
                          fontSize: 13, fontWeight: 600, color: '#0E0E0E',
                        }}>{entry.key}</span>
                      </td>
                      <td style={{ padding: '0 16px', maxWidth: 0 }}>
                        <span
                          title={entry.value}
                          style={{ fontSize: 14, color: '#0E0E0E', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                        >
                          {entry.value}
                        </span>
                      </td>
                      <td style={{ padding: '0 16px' }}>
                        <span style={{
                          background: entry.scope === 'company' ? '#F7F0E2' : '#EAF7F1',
                          color: entry.scope === 'company' ? '#A07E37' : '#2A9E6A',
                          fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 9999,
                        }}>
                          {entry.scope === 'company' ? t('memory.scopeCompanyBadge') : t('memory.scopeAgentBadge')}
                        </span>
                      </td>
                      <td style={{ padding: '0 16px', fontSize: 13, color: '#6B6B6B' }}>
                        {entry.agentName || '—'}
                      </td>
                      <td style={{ padding: '0 16px', fontSize: 13, color: '#9A9A9A' }}>
                        {formatDate(entry.created)}
                      </td>
                      <td style={{ padding: '0 16px' }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            onClick={() => openEdit(entry)}
                            style={{ color: '#9A9A9A', padding: 4 }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#C19B4D'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#9A9A9A'; }}
                            aria-label="Edit entry"
                          >
                            <Pencil size={16} strokeWidth={1.75} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(entry)}
                            style={{ color: '#9A9A9A', padding: 4 }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#D94F4F'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#9A9A9A'; }}
                            aria-label="Delete entry"
                          >
                            <Trash2 size={16} strokeWidth={1.75} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Slide-in panel */}
      {panelOpen && <SlidePanelOverlay onClose={() => setPanelOpen(false)} />}
      <div style={{
        position: 'fixed',
        top: 0,
        [isRTL ? 'left' : 'right']: panelOpen ? 0 : -420,
        width: 400,
        height: '100vh',
        background: '#fff',
        borderLeft: isRTL ? 'none' : '1px solid #E8E4DE',
        borderRight: isRTL ? '1px solid #E8E4DE' : 'none',
        boxShadow: 'var(--shadow-xl)',
        zIndex: 110,
        display: 'flex',
        flexDirection: 'column',
        transition: `${isRTL ? 'left' : 'right'} 0.25s ease-out`,
      }}>
        {/* Panel header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid #E8E4DE',
        }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0E0E0E' }}>
            {editEntry ? t('memory.panelEditTitle') : t('memory.panelAddTitle')}
          </h2>
          <button
            onClick={() => setPanelOpen(false)}
            style={{ color: '#6B6B6B' }}
            aria-label="Close panel"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        {/* Panel body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Key */}
          <div className="form-group">
            <label className="form-label">{t('memory.keyLabel')}</label>
            <input
              className="form-input"
              value={form.key}
              onChange={(e) => setForm((p) => ({ ...p, key: e.target.value }))}
              placeholder={t('memory.keyPlaceholder')}
            />
            <p className="form-helper">{t('memory.keyHelper')}</p>
          </div>

          {/* Value */}
          <div className="form-group">
            <label className="form-label">{t('memory.valueLabel')}</label>
            <textarea
              className="form-textarea"
              value={form.value}
              onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
              placeholder={t('memory.valuePlaceholder')}
              style={{ height: 100 }}
            />
          </div>

          {/* Scope */}
          <div className="form-group">
            <label className="form-label">{t('memory.scopeLabel')}</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { val: 'company', label: t('memory.scopeCompanyLabel'), sub: t('memory.scopeCompanySub') },
                { val: 'agent', label: t('memory.scopeAgentLabel'), sub: t('memory.scopeAgentSub') },
              ].map(({ val, label, sub }) => {
                const selected = form.scope === val;
                return (
                  <button
                    key={val}
                    onClick={() => setForm((p) => ({ ...p, scope: val }))}
                    style={{
                      border: selected ? '1px solid #C19B4D' : '1px solid #E8E4DE',
                      background: selected ? '#F7F0E2' : '#fff',
                      borderRadius: 'var(--radius-lg)',
                      padding: '12px 16px',
                      textAlign: 'start',
                      cursor: 'pointer',
                    }}
                  >
                    <p style={{ fontSize: 14, fontWeight: 600, color: '#0E0E0E', marginBottom: 2 }}>{label}</p>
                    <p style={{ fontSize: 12, color: '#9A9A9A' }}>{sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Agent selector */}
          {form.scope === 'agent' && (
            <div className="form-group">
              <label className="form-label">{t('memory.agentSelector')}</label>
              <select
                className="form-select"
                value={form.agentId}
                onChange={(e) => setForm((p) => ({ ...p, agentId: e.target.value }))}
              >
                <option value="">{t('memory.agentPlaceholder')}</option>
                {MOCK_AGENTS.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Panel footer */}
        <div style={{
          borderTop: '1px solid #E8E4DE', padding: '20px 24px',
          display: 'flex', gap: 8,
        }}>
          <button className="btn btn--primary" style={{ flex: 1 }} onClick={handleSave}>
            {t('memory.saveEntry')}
          </button>
          <button className="btn btn--ghost" onClick={() => setPanelOpen(false)}>
            {t('shared.cancel')}
          </button>
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

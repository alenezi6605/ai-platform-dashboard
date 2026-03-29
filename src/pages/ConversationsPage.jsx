import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import EmptyState from '../components/shared/EmptyState';
import { useLanguage } from '../context/LanguageContext';

// TODO: wire to GET /api/v1/conversations
const MOCK_CONVERSATIONS = [
  { id: 'CONV-0042', agentId: '1', agentName: 'Support Agent', channel: 'Web Chat', messages: 12, lastMessage: '2m ago', lastMessageAr: 'منذ دقيقتين', status: 'active' },
  { id: 'CONV-0041', agentId: '2', agentName: 'Sales Assistant', channel: 'WhatsApp', messages: 5, lastMessage: '8m ago', lastMessageAr: 'منذ 8 دقائق', status: 'active' },
  { id: 'CONV-0040', agentId: '3', agentName: 'FAQ Bot', channel: 'API', messages: 3, lastMessage: '15m ago', lastMessageAr: 'منذ 15 دقيقة', status: 'inactive' },
  { id: 'CONV-0039', agentId: '1', agentName: 'Support Agent', channel: 'Web Chat', messages: 8, lastMessage: '1h ago', lastMessageAr: 'منذ ساعة', status: 'inactive' },
  { id: 'CONV-0038', agentId: '2', agentName: 'Sales Assistant', channel: 'WhatsApp', messages: 21, lastMessage: '2h ago', lastMessageAr: 'منذ ساعتين', status: 'idle' },
  { id: 'CONV-0037', agentId: '3', agentName: 'FAQ Bot', channel: 'API', messages: 4, lastMessage: '3h ago', lastMessageAr: 'منذ 3 ساعات', status: 'inactive' },
  { id: 'CONV-0036', agentId: '1', agentName: 'Support Agent', channel: 'Web Chat', messages: 7, lastMessage: '5h ago', lastMessageAr: 'منذ 5 ساعات', status: 'inactive' },
  { id: 'CONV-0035', agentId: '4', agentName: 'Onboarding Guide', channel: 'Web Chat', messages: 2, lastMessage: '1d ago', lastMessageAr: 'منذ يوم', status: 'inactive' },
];

const PAGE_SIZE = 10;

const TH = ({ children, width }) => (
  <th style={{
    width, textAlign: 'start', padding: '0 12px',
    fontSize: 11, fontWeight: 700, letterSpacing: '0.06em',
    textTransform: 'uppercase', color: '#6B6B6B',
  }}>
    {children}
  </th>
);

export default function ConversationsPage() {
  const { t, lang, isRTL } = useLanguage();
  const navigate = useNavigate();

  const [agentFilter, setAgentFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return MOCK_CONVERSATIONS.filter((c) => {
      if (agentFilter !== 'all' && c.agentId !== agentFilter) return false;
      if (channelFilter !== 'all' && c.channel !== channelFilter) return false;
      if (searchQuery && !c.id.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [agentFilter, channelFilter, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasFilters = agentFilter !== 'all' || channelFilter !== 'all' || searchQuery;

  const clearFilters = () => { setAgentFilter('all'); setChannelFilter('all'); setSearchQuery(''); setPage(1); };

  const agents = [...new Map(MOCK_CONVERSATIONS.map((c) => [c.agentId, c.agentName])).entries()];

  return (
    <>
      <PageHeader title={t('conversations.title')} />
      <div className="page-body">
        {/* Filter bar */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
          {/* Agent filter */}
          <select
            className="form-select"
            style={{ width: 160, height: 38 }}
            value={agentFilter}
            onChange={(e) => { setAgentFilter(e.target.value); setPage(1); }}
          >
            <option value="all">{t('conversations.allAgents')}</option>
            {agents.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>

          {/* Channel filter */}
          <select
            className="form-select"
            style={{ width: 140, height: 38 }}
            value={channelFilter}
            onChange={(e) => { setChannelFilter(e.target.value); setPage(1); }}
          >
            <option value="all">{t('conversations.filterChannel')}</option>
            {['Web Chat', 'WhatsApp', 'API'].map((ch) => (
              <option key={ch} value={ch}>{ch}</option>
            ))}
          </select>

          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search
              size={16}
              strokeWidth={1.75}
              color="#9A9A9A"
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '50%', transform: 'translateY(-50%)',
                [isRTL ? 'right' : 'left']: 12,
                pointerEvents: 'none',
              }}
            />
            <input
              className="form-input"
              style={{
                height: 38,
                paddingLeft: isRTL ? 14 : 36,
                paddingRight: isRTL ? 36 : 14,
              }}
              placeholder={t('conversations.filterSearch')}
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            />
          </div>

          {hasFilters && (
            <button
              onClick={clearFilters}
              style={{ fontSize: 13, fontWeight: 500, color: '#C19B4D', whiteSpace: 'nowrap' }}
              onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
              onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
            >
              {t('conversations.clearFilters')}
            </button>
          )}
        </div>

        {/* Table */}
        <div style={{
          background: '#fff',
          border: '1px solid #E8E4DE',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
        }}>
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table style={{ width: '100%', minWidth: 600, borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#FAFAF8', borderBottom: '1px solid #E8E4DE', height: 40 }}>
                  <TH width={120}>{t('conversations.tableId')}</TH>
                  <TH width={160}>{t('conversations.tableAgent')}</TH>
                  <TH width={120}>{t('conversations.tableChannel')}</TH>
                  <TH width={100}>{t('conversations.tableMessages')}</TH>
                  <TH width={140}>{t('conversations.tableLastMessage')}</TH>
                  <TH width={120}>{t('conversations.tableStatus')}</TH>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        icon={MessageSquare}
                        title={t('conversations.emptyTitle')}
                        sub={t('conversations.emptySub')}
                      />
                    </td>
                  </tr>
                ) : (
                  paginated.map((conv, i) => (
                    <tr
                      key={conv.id}
                      style={{
                        height: 52,
                        borderBottom: i < paginated.length - 1 ? '1px solid #F0EDE8' : 'none',
                        cursor: 'pointer',
                        transition: 'background 0.15s',
                      }}
                      onClick={() => navigate(`/dashboard/conversations/${conv.id}`)}
                      onMouseEnter={(e) => { e.currentTarget.style.background = '#FAFAF8'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <td style={{ padding: '0 12px', fontSize: 13, fontWeight: 600, color: '#0E0E0E' }}>
                        #{conv.id}
                      </td>
                      <td style={{ padding: '0 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{
                            width: 24, height: 24, borderRadius: 9999,
                            background: '#F0E8D4', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#C19B4D', flexShrink: 0,
                          }}>
                            {conv.agentName.charAt(0)}
                          </div>
                          <span style={{ fontSize: 14, fontWeight: 500, color: '#0E0E0E' }}>{conv.agentName}</span>
                        </div>
                      </td>
                      <td style={{ padding: '0 12px' }}>
                        <span className="tag">{conv.channel}</span>
                      </td>
                      <td style={{ padding: '0 12px', fontSize: 14, fontWeight: 500, color: '#0E0E0E' }}>
                        {conv.messages}
                      </td>
                      <td style={{ padding: '0 12px', fontSize: 13, color: '#9A9A9A' }}>
                        {lang === 'ar' ? conv.lastMessageAr : conv.lastMessage}
                      </td>
                      <td style={{ padding: '0 12px' }}>
                        <StatusBadge status={conv.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, justifyContent: 'center' }}>
            <span style={{ fontSize: 13, color: '#6B6B6B', [isRTL ? 'marginLeft' : 'marginRight']: 'auto' }}>
              {t('conversations.pagination', {
                n: ((page - 1) * PAGE_SIZE) + 1,
                m: Math.min(page * PAGE_SIZE, filtered.length),
                total: filtered.length,
              })}
            </span>
            <button
              className="btn btn--ghost btn--sm"
              style={{ width: 32, height: 32, padding: 0, borderRadius: 'var(--radius-md)' }}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Previous page"
            >
              {isRTL ? <ChevronRight size={16} strokeWidth={1.75} /> : <ChevronLeft size={16} strokeWidth={1.75} />}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                style={{
                  width: 32, height: 32,
                  borderRadius: 'var(--radius-md)',
                  fontSize: 13, fontWeight: 600,
                  background: p === page ? '#F7F0E2' : 'transparent',
                  color: p === page ? '#C19B4D' : '#6B6B6B',
                  border: '1px solid transparent',
                  cursor: 'pointer',
                }}
              >
                {p}
              </button>
            ))}
            <button
              className="btn btn--ghost btn--sm"
              style={{ width: 32, height: 32, padding: 0, borderRadius: 'var(--radius-md)' }}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              aria-label="Next page"
            >
              {isRTL ? <ChevronLeft size={16} strokeWidth={1.75} /> : <ChevronRight size={16} strokeWidth={1.75} />}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

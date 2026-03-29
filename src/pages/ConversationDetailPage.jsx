import { useParams } from 'react-router-dom';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import { useLanguage } from '../context/LanguageContext';

// TODO: wire to GET /api/v1/conversations/:id
const MOCK_DETAIL = {
  id: 'CONV-0042',
  agentName: 'Support Agent',
  channel: 'Web Chat',
  started: '2026-03-29 10:34 AM',
  lastMessage: '2 min ago',
  lastMessageAr: 'منذ دقيقتين',
  status: 'active',
  tokens: { input: 1240, output: 980, total: 2220 },
  messages: [
    { id: 1, role: 'user', content: 'Hi, I need help with my recent order.', time: '10:34 AM' },
    { id: 2, role: 'agent', content: "Hello! I'd be happy to help you with your order. Could you please provide your order number?", time: '10:34 AM' },
    { id: 3, role: 'user', content: 'Order #ORD-7842. I placed it 3 days ago but haven\'t received a confirmation email.', time: '10:35 AM' },
    { id: 4, role: 'agent', content: "I've located your order #ORD-7842. It was confirmed on March 26th and is currently processing. A confirmation email was sent to the address on file. Please check your spam folder.", time: '10:35 AM' },
    { id: 5, role: 'user', content: 'Found it! Thank you so much.', time: '10:36 AM' },
    { id: 6, role: 'agent', content: "Great! Is there anything else I can help you with today?", time: '10:36 AM' },
    { id: 7, role: 'system', content: null, time: '10:38 AM' },
  ],
  rules: [
    { type: 'behavior', content: 'Always respond in the language the user writes in.' },
    { type: 'persona', content: 'Introduce yourself as "Support" on first message.' },
  ],
  memory: [
    { key: 'company_name', value: 'Al-Noor Enterprises' },
    { key: 'support_hours', value: 'Sunday to Thursday, 8AM to 6PM' },
  ],
};

const RULE_COLORS = {
  behavior:    { bg: '#EAF7F1', text: '#2A9E6A' },
  restriction: { bg: 'rgba(217,79,79,0.08)', text: '#D94F4F' },
  persona:     { bg: '#F7F0E2', text: '#A07E37' },
  escalation:  { bg: '#FEF4E2', text: '#E8A020' },
};

function DetailRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #F0EDE8' }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: '#9A9A9A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </span>
      <div style={{ fontSize: 14, fontWeight: 500, color: '#0E0E0E' }}>
        {value}
      </div>
    </div>
  );
}

export default function ConversationDetailPage() {
  const { id } = useParams();
  const { t, lang, isRTL } = useLanguage();
  const conv = MOCK_DETAIL; // TODO: fetch by id

  const messageCount = conv.messages.filter((m) => m.role !== 'system').length;

  return (
    <>
      <PageHeader
        title={`${lang === 'ar' ? 'محادثة' : 'Conversation'} #${conv.id}`}
        backTo="/dashboard/conversations"
        backLabel={t('conversationDetail.back')}
        action={
          <div style={{ display: 'flex', gap: 6 }}>
            <span className="tag">{conv.agentName}</span>
            <span className="tag">{conv.channel}</span>
          </div>
        }
      />

      <div className="page-body">
        <div className="conv-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16, alignItems: 'start' }}>

          {/* Message Thread */}
          <div style={{
            background: '#fff', border: '1px solid #E8E4DE',
            borderRadius: 'var(--radius-xl)', overflow: 'hidden',
            display: 'flex', flexDirection: 'column',
          }}>
            {/* Thread header */}
            <div style={{
              height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0 24px', borderBottom: '1px solid #E8E4DE',
            }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#0E0E0E' }}>
                {t('conversationDetail.threadTitle')}
              </span>
              <span style={{ fontSize: 13, color: '#9A9A9A' }}>
                {t('conversationDetail.messageCount', { n: messageCount })}
              </span>
            </div>

            {/* Thread body */}
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {conv.messages.map((msg) => {
                if (msg.role === 'system') {
                  return (
                    <div key={msg.id} style={{ display: 'flex', justifyContent: 'center' }}>
                      <div style={{
                        background: '#FEF4E2', border: '1px solid rgba(232,160,32,0.3)',
                        borderRadius: 'var(--radius-md)', padding: '8px 16px',
                        fontSize: 12, fontWeight: 500, color: '#E8A020',
                      }}>
                        {t('conversationDetail.escalation')}
                      </div>
                    </div>
                  );
                }

                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isUser ? (isRTL ? 'flex-start' : 'flex-end') : (isRTL ? 'flex-end' : 'flex-start'),
                    }}
                  >
                    {/* Role label */}
                    <span style={{ fontSize: 11, fontWeight: 600, color: isUser ? '#9A9A9A' : '#C19B4D', marginBottom: 4 }}>
                      {isUser ? t('conversationDetail.userRole') : conv.agentName}
                    </span>
                    {/* Bubble */}
                    <div style={{
                      maxWidth: '70%',
                      background: isUser ? '#F0E8D4' : '#fff',
                      border: isUser ? 'none' : '1px solid #E8E4DE',
                      borderRadius: isUser
                        ? (isRTL ? '16px 16px 16px 4px' : '16px 16px 4px 16px')
                        : (isRTL ? '4px 16px 16px 16px' : '16px 16px 16px 4px'),
                      padding: '12px 16px',
                      fontSize: 14, color: '#0E0E0E',
                    }}>
                      {msg.content}
                    </div>
                    {/* Timestamp */}
                    <span style={{ fontSize: 11, color: '#9A9A9A', marginTop: 4 }}>{msg.time}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Details */}
            <div className="card card--no-hover" style={{ padding: 20 }}>
              <p className="card-title" style={{ marginBottom: 8 }}>
                {lang === 'ar' ? 'التفاصيل' : 'Details'}
              </p>
              <DetailRow label={t('conversationDetail.detailId')} value={`#${conv.id}`} />
              <DetailRow label={t('conversationDetail.detailAgent')} value={conv.agentName} />
              <DetailRow label={t('conversationDetail.detailChannel')} value={conv.channel} />
              <DetailRow label={t('conversationDetail.detailStarted')} value={conv.started} />
              <DetailRow
                label={t('conversationDetail.detailLastMessage')}
                value={lang === 'ar' ? conv.lastMessageAr : conv.lastMessage}
              />
              <DetailRow label={t('conversationDetail.detailStatus')} value={<StatusBadge status={conv.status} />} />
            </div>

            {/* Token Usage */}
            <div className="card card--no-hover" style={{ padding: 20 }}>
              <p className="card-title" style={{ marginBottom: 8 }}>{t('conversationDetail.tokenTitle')}</p>
              <DetailRow label={t('conversationDetail.tokenInput')} value={conv.tokens.input.toLocaleString()} />
              <DetailRow label={t('conversationDetail.tokenOutput')} value={conv.tokens.output.toLocaleString()} />
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#9A9A9A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {t('conversationDetail.tokenTotal')}
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#0E0E0E' }}>
                  {conv.tokens.total.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Active Context */}
            <div className="card card--no-hover" style={{ padding: 20 }}>
              <p className="card-title" style={{ marginBottom: 4 }}>{t('conversationDetail.contextTitle')}</p>
              <p style={{ fontSize: 12, color: '#9A9A9A', marginBottom: 12 }}>
                {t('conversationDetail.contextSub')}
              </p>

              {/* Rules */}
              {conv.rules.length > 0 && (
                <>
                  <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#C19B4D', marginBottom: 8 }}>
                    {t('conversationDetail.contextRules')}
                  </p>
                  {conv.rules.map((rule, i) => {
                    const cfg = RULE_COLORS[rule.type] || { bg: '#F5F3EE', text: '#6B6B6B' };
                    return (
                      <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 6 }}>
                        <span style={{
                          background: cfg.bg, color: cfg.text,
                          fontSize: 9, fontWeight: 700, letterSpacing: '0.06em',
                          textTransform: 'uppercase', padding: '3px 8px', borderRadius: 9999,
                          whiteSpace: 'nowrap', flexShrink: 0,
                        }}>
                          {rule.type}
                        </span>
                        <span style={{ fontSize: 12, color: '#6B6B6B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {rule.content}
                        </span>
                      </div>
                    );
                  })}
                </>
              )}

              {/* Memory */}
              {conv.memory.length > 0 && (
                <>
                  <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#C19B4D', marginTop: 12, marginBottom: 8 }}>
                    {t('conversationDetail.contextMemory')}
                  </p>
                  {conv.memory.map((m, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                      <span style={{
                        background: '#F5F3EE', padding: '2px 8px', borderRadius: 4,
                        fontSize: 11, fontWeight: 600, color: '#0E0E0E', flexShrink: 0,
                      }}>{m.key}</span>
                      <span style={{ fontSize: 12, color: '#6B6B6B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {m.value}
                      </span>
                    </div>
                  ))}
                </>
              )}

              {conv.rules.length === 0 && conv.memory.length === 0 && (
                <p style={{ fontSize: 13, color: '#9A9A9A' }}>{t('conversationDetail.contextEmpty')}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .conv-detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}

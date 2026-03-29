import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export default function PageHeader({ title, action, backTo, backLabel, children }) {
  const navigate = useNavigate();
  const { isRTL } = useLanguage();
  const BackIcon = isRTL ? ChevronRight : ChevronLeft;

  return (
    <div
      style={{
        height: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #E8E4DE',
        background: '#fff',
        padding: '0 32px',
        flexShrink: 0,
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        {backTo && (
          <button
            onClick={() => navigate(backTo)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 13,
              fontWeight: 500,
              color: '#6B6B6B',
              padding: '4px 8px',
              borderRadius: 6,
              transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#0E0E0E'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#6B6B6B'}
          >
            <BackIcon size={16} strokeWidth={1.75} aria-hidden="true" />
            {backLabel}
          </button>
        )}
        <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em', color: '#0E0E0E', truncate: true }}>
          {title}
        </h1>
        {children}
      </div>
      {action && (
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {action}
        </div>
      )}
    </div>
  );
}

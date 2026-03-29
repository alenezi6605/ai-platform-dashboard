import { useLanguage } from '../../context/LanguageContext';

const statusConfig = {
  active: {
    bg: '#EAF7F1',
    text: '#2A9E6A',
    dot: '#2A9E6A',
  },
  inactive: {
    bg: '#F5F3EE',
    text: '#9A9A9A',
    dot: '#9A9A9A',
  },
  idle: {
    bg: '#FEF4E2',
    text: '#E8A020',
    dot: '#E8A020',
  },
};

export default function StatusBadge({ status = 'active' }) {
  const { t } = useLanguage();
  const cfg = statusConfig[status] || statusConfig.inactive;

  const labelMap = {
    active: t('shared.statusActive'),
    inactive: t('shared.statusInactive'),
    idle: t('shared.statusIdle'),
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px',
        borderRadius: 9999,
        background: cfg.bg,
        color: cfg.text,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: cfg.dot,
          flexShrink: 0,
        }}
        aria-hidden="true"
      />
      {labelMap[status] || status}
    </span>
  );
}

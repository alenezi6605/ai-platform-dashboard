import { X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

function ToastItem({ toast, onRemove }) {
  const borderColor =
    toast.type === 'success' ? '#2A9E6A' :
    toast.type === 'error'   ? '#D94F4F' :
    '#C19B4D';

  const { isRTL } = useLanguage();

  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        position: 'relative',
        width: 320,
        background: '#fff',
        borderRadius: 12,
        boxShadow: '0 8px 24px rgba(14,14,14,0.10)',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        fontSize: 13,
        fontWeight: 500,
        color: '#0E0E0E',
        borderLeft: isRTL ? 'none' : `4px solid ${borderColor}`,
        borderRight: isRTL ? `4px solid ${borderColor}` : 'none',
        animation: 'toastIn 0.2s ease',
      }}
    >
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button
        onClick={() => onRemove(toast.id)}
        aria-label="Dismiss"
        style={{ color: '#9A9A9A', padding: 2, flexShrink: 0 }}
      >
        <X size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
}

export default function ToastContainer({ toasts, onRemove }) {
  const { isRTL } = useLanguage();

  return (
    <>
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          ...(isRTL ? { left: 24 } : { right: 24 }),
          zIndex: 300,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        {toasts.map((toast) => (
          <div key={toast.id} style={{ pointerEvents: 'auto' }}>
            <ToastItem toast={toast} onRemove={onRemove} />
          </div>
        ))}
      </div>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}

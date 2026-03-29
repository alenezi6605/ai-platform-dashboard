import { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
  cancelLabel,
  loading = false,
}) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="overlay"
        onClick={onClose}
        role="presentation"
        style={{ zIndex: 200 }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 201,
          padding: 16,
        }}
      >
        <div
          style={{
            background: '#fff',
            borderRadius: 24,
            padding: 32,
            maxWidth: 400,
            width: '100%',
            boxShadow: '0 16px 40px rgba(14,14,14,0.14)',
            animation: 'modalIn 0.18s ease',
          }}
        >
          <h2 id="modal-title" style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
            {title || t('shared.modalConfirm')}
          </h2>
          <p style={{ fontSize: 14, color: '#6B6B6B', marginBottom: 24 }}>
            {body || t('shared.modalBody')}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn--ghost btn--sm" onClick={onClose} disabled={loading}>
              {cancelLabel || t('shared.modalCancel')}
            </button>
            <button
              className="btn btn--sm"
              style={{ background: '#D94F4F', color: '#fff', borderColor: '#D94F4F', borderRadius: 9999 }}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? '...' : (confirmLabel || t('shared.modalDelete'))}
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.97); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </>
  );
}

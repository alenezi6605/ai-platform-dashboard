import { useState, useEffect } from 'react';
import { Eye, EyeOff, Copy, CheckCircle, RefreshCw } from 'lucide-react';
import PageHeader from '../components/shared/PageHeader';
import ConfirmationModal from '../components/shared/ConfirmationModal';
import ToastContainer from '../components/shared/Toast';
import { useToast } from '../hooks/useToast';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

function TokenBar({ used, total, t }) {
  const pct = Math.round((used / total) * 100);
  const fillColor = pct > 95 ? '#D94F4F' : pct > 80 ? '#E8A020' : '#C19B4D';
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setWidth(pct), 50);
    return () => clearTimeout(timer);
  }, [pct]);

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ height: 8, background: '#F5F3EE', borderRadius: 9999, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${width}%`,
          background: fillColor, borderRadius: 9999,
          transition: 'width 0.6s ease',
        }} />
      </div>
      <p style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: '#0E0E0E', textAlign: 'end' }}>
        {pct}% {t === 'ar' ? 'مستخدم' : 'used'}
      </p>
    </div>
  );
}

function DetailRow({ label, value, bold }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #F0EDE8' }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: '#9A9A9A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </span>
      <span style={{ fontSize: 14, fontWeight: bold ? 700 : 500, color: bold ? '#0E0E0E' : '#6B6B6B' }}>
        {value}
      </span>
    </div>
  );
}

export default function SettingsPage() {
  const { t, lang, setLang } = useLanguage();
  const { company, updateCompany } = useAuth();
  const { toasts, addToast, removeToast } = useToast();

  const [companyName, setCompanyName] = useState(company?.name || '');
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [regenOpen, setRegenOpen] = useState(false);
  const [newKey, setNewKey] = useState(null);
  const [copiedNew, setCopiedNew] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // TODO: PUT /api/v1/companies/:id
    await new Promise((r) => setTimeout(r, 600));
    updateCompany({ name: companyName });
    setSaving(false);
    setIsDirty(false);
    addToast(t('shared.toastSuccess'), 'success');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(company?.apiKey || '').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegen = async () => {
    setRegenOpen(false);
    // TODO: POST /api/v1/companies/:id/api-key/regenerate
    const generated = 'sk-noor-' + Math.random().toString(36).slice(2, 18);
    setNewKey(generated);
  };

  const handleCopyNew = () => {
    navigator.clipboard.writeText(newKey).catch(() => {});
    setCopiedNew(true);
    setTimeout(() => setCopiedNew(false), 2000);
  };

  const maskedKey = company?.apiKey
    ? `${company.apiKey.slice(0, 7)}${'•'.repeat(20)}`
    : '';

  const remaining = company?.tokenBudget
    ? company.tokenBudget.monthly - company.tokenBudget.used
    : 0;

  const remainingColor = (() => {
    const pct = company?.tokenBudget
      ? (remaining / company.tokenBudget.monthly) * 100
      : 100;
    return pct < 5 ? '#D94F4F' : pct < 20 ? '#E8A020' : '#2A9E6A';
  })();

  return (
    <>
      <PageHeader
        title={t('settings.title')}
        action={isDirty ? (
          <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
            {saving ? '...' : t('settings.save')}
          </button>
        ) : null}
      />

      <div className="page-body">
        <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Company Profile */}
          <div className="card card--no-hover">
            <div className="section-label" style={{ marginBottom: 16 }}>
              <span>{t('settings.profileSection')}</span>
            </div>
            <p className="card-title" style={{ marginBottom: 20 }}>{t('settings.profileCard')}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">{t('settings.companyName')}</label>
                <input
                  className="form-input"
                  value={companyName}
                  onChange={(e) => { setCompanyName(e.target.value); setIsDirty(true); }}
                  placeholder={t('settings.companyNamePlaceholder')}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t('settings.companyIdLabel')}</label>
                <input
                  className="form-input"
                  value={company?.id || ''}
                  readOnly
                />
                <p className="form-helper">{t('settings.companyIdHelper')}</p>
              </div>
            </div>
          </div>

          {/* API Key */}
          <div className="card card--no-hover">
            <p className="card-title" style={{ marginBottom: 20 }}>{t('settings.apiKeyCard')}</p>

            {/* New key banner */}
            {newKey && (
              <div style={{
                background: '#EAF7F1', border: '1px solid rgba(42,158,106,0.3)',
                borderRadius: 'var(--radius-lg)', padding: 16, marginBottom: 16,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <CheckCircle size={18} color="#2A9E6A" strokeWidth={1.75} aria-hidden="true" />
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#0E0E0E' }}>
                    {t('settings.newKeyRevealed')}
                  </p>
                </div>
                <div style={{
                  background: '#fff', border: '1px solid #E8E4DE', borderRadius: 8,
                  padding: '10px 14px', fontFamily: 'monospace', fontSize: 13, marginBottom: 10,
                  userSelect: 'all', wordBreak: 'break-all',
                }}>
                  {newKey}
                </div>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#E8A020', marginBottom: 10 }}>
                  {t('settings.keySecretWarning')}
                </p>
                <button className="btn btn--primary btn--sm" onClick={handleCopyNew}>
                  {copiedNew ? <><CheckCircle size={14} strokeWidth={1.75} aria-hidden="true" /> {t('settings.copied')}</> : t('settings.copyKey')}
                </button>
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">{t('settings.apiKeyLabel')}</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <input
                    className="form-input"
                    readOnly
                    value={showKey ? (company?.apiKey || '') : maskedKey}
                    style={{ fontFamily: 'monospace', letterSpacing: showKey ? 'normal' : '0.05em' }}
                  />
                  <button
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={showKey ? t('login.hidePassword') : t('login.showPassword')}
                    style={{
                      position: 'absolute', top: '50%',
                      right: 12, transform: 'translateY(-50%)',
                      color: '#9A9A9A',
                    }}
                  >
                    {showKey ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
                  </button>
                </div>
                <button className="btn btn--ghost btn--sm" onClick={handleCopy}>
                  {copied
                    ? <><CheckCircle size={14} strokeWidth={1.75} aria-hidden="true" /> {t('settings.copied')}</>
                    : <><Copy size={14} strokeWidth={1.75} aria-hidden="true" /> {t('settings.copy')}</>}
                </button>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #F0EDE8', margin: '16px 0' }} />
            <p style={{ fontSize: 13, color: '#6B6B6B', marginBottom: 12 }}>
              {t('settings.regenWarning')}
            </p>
            <button
              className="btn btn--danger-ghost btn--sm"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              onClick={() => setRegenOpen(true)}
            >
              <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
              {t('settings.regenBtn')}
            </button>
          </div>

          {/* Token Budget */}
          {company?.tokenBudget && (
            <div className="card card--no-hover">
              <p className="card-title" style={{ marginBottom: 16 }}>{t('settings.tokenCard')}</p>
              <DetailRow
                label={t('settings.monthlyBudget')}
                value={`${company.tokenBudget.monthly.toLocaleString()} tokens`}
              />
              <DetailRow
                label={t('settings.usedMonth')}
                value={`${company.tokenBudget.used.toLocaleString()} tokens`}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #F0EDE8' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#9A9A9A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {t('settings.remaining')}
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: remainingColor }}>
                  {remaining.toLocaleString()} tokens
                </span>
              </div>
              <DetailRow label={t('settings.resetsOn')} value={company.tokenBudget.resetsOn} />
              <TokenBar used={company.tokenBudget.used} total={company.tokenBudget.monthly} t={lang} />
              <p style={{ fontSize: 13, color: '#6B6B6B', marginTop: 12 }}>
                {t('settings.upgradeNote').replace(t('settings.contactUs'), '')}{' '}
                <a
                  href="mailto:hello@aiplatform.kw"
                  style={{ color: '#C19B4D', fontWeight: 500 }}
                  onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                >
                  {t('settings.contactUs')}
                </a>
              </p>
            </div>
          )}

          {/* Language */}
          <div className="card card--no-hover">
            <p className="card-title" style={{ marginBottom: 16 }}>{t('settings.languageCard')}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              {[
                { val: 'en', symbol: 'EN', label: 'English' },
                { val: 'ar', symbol: 'ع', label: 'العربي' },
              ].map(({ val, symbol, label }) => {
                const selected = lang === val;
                return (
                  <button
                    key={val}
                    onClick={() => setLang(val)}
                    style={{
                      border: selected ? '1px solid #C19B4D' : '1px solid #E8E4DE',
                      background: selected ? '#F7F0E2' : '#fff',
                      borderRadius: 'var(--radius-lg)',
                      padding: 16,
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    <p style={{
                      fontSize: 24, fontWeight: 700, color: selected ? '#C19B4D' : '#0E0E0E',
                      marginBottom: 4,
                      fontFamily: val === 'ar' ? 'Tajawal, sans-serif' : 'inherit',
                    }}>
                      {symbol}
                    </p>
                    <p style={{
                      fontSize: 14, fontWeight: 500, color: '#6B6B6B',
                      fontFamily: val === 'ar' ? 'Tajawal, sans-serif' : 'inherit',
                    }}>
                      {label}
                    </p>
                  </button>
                );
              })}
            </div>
            <p style={{ fontSize: 12, color: '#9A9A9A' }}>{t('settings.languageNote')}</p>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={regenOpen}
        onClose={() => setRegenOpen(false)}
        onConfirm={handleRegen}
        title={t('settings.regenModalTitle')}
        body={t('settings.regenModalBody')}
        confirmLabel={t('settings.regenConfirm')}
        cancelLabel={t('settings.regenCancel')}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

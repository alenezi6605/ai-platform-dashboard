import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { t, lang, setLang, isRTL } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const ok = await login(email, password);
      if (ok) {
        navigate('/dashboard');
      } else {
        setError(t('login.error'));
      }
    } catch {
      setError(t('login.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="dot-grid"
      style={{
        minHeight: '100vh',
        background: '#FAFAF8',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Lang toggle */}
      <button
        onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
        style={{
          position: 'fixed',
          top: 20,
          [isRTL ? 'left' : 'right']: 20,
          fontSize: 13,
          fontWeight: 600,
          color: '#C19B4D',
          padding: '6px 14px',
          borderRadius: 9999,
          border: '1.5px solid #C19B4D',
          background: 'transparent',
        }}
      >
        {lang === 'en' ? 'العربي' : 'EN'}
      </button>

      {/* Card */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #E8E4DE',
          borderRadius: 24,
          padding: 40,
          width: '100%',
          maxWidth: 420,
          margin: '0 16px',
          boxShadow: '0 8px 24px rgba(14,14,14,0.10)',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 28 }}>
          <svg width="32" height="32" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="#C19B4D" />
            <path d="M7 20V9l7 5 7-5v11M7 9l7 5 7-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <span style={{ fontSize: 17, fontWeight: 700, color: '#0E0E0E' }}>AI Platform</span>
        </div>

        {/* Heading */}
        <h1
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: '#0E0E0E',
            letterSpacing: '-0.02em',
            textAlign: 'center',
            marginBottom: 6,
          }}
        >
          {t('login.heading')}
        </h1>
        <p style={{ fontSize: 14, color: '#6B6B6B', textAlign: 'center', marginBottom: 32 }}>
          {t('login.subheading')}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor="email">
              {t('login.emailLabel')}
            </label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder={t('login.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="form-group" style={{ marginBottom: 8, position: 'relative' }}>
            <label className="form-label" htmlFor="password">
              {t('login.passwordLabel')}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                style={{ paddingRight: isRTL ? 14 : 44, paddingLeft: isRTL ? 44 : 14 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                style={{
                  position: 'absolute',
                  top: '50%',
                  [isRTL ? 'left' : 'right']: 12,
                  transform: 'translateY(-50%)',
                  color: '#9A9A9A',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword
                  ? <EyeOff size={18} strokeWidth={1.75} />
                  : <Eye size={18} strokeWidth={1.75} />}
              </button>
            </div>
          </div>

          {/* Forgot password */}
          <div style={{ textAlign: isRTL ? 'left' : 'right', marginBottom: 24 }}>
            <button
              type="button"
              style={{ fontSize: 13, fontWeight: 500, color: '#C19B4D' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#A07E37'; e.currentTarget.style.textDecoration = 'underline'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#C19B4D'; e.currentTarget.style.textDecoration = 'none'; }}
            >
              {t('login.forgotPassword')}
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn--full"
            style={{
              background: '#C19B4D',
              color: '#fff',
              borderColor: '#C19B4D',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.background = '#A07E37';
                e.currentTarget.style.borderColor = '#A07E37';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(193,155,77,.35)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#C19B4D';
              e.currentTarget.style.borderColor = '#C19B4D';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span className="spinner-dot" />
                <span className="spinner-dot" style={{ animationDelay: '0.15s' }} />
                <span className="spinner-dot" style={{ animationDelay: '0.3s' }} />
              </span>
            ) : t('login.cta')}
          </button>

          {/* Error */}
          {error && (
            <div
              role="alert"
              style={{
                marginTop: 12,
                background: 'rgba(217,79,79,0.06)',
                border: '1px solid rgba(217,79,79,0.3)',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 13,
                fontWeight: 500,
                color: '#D94F4F',
              }}
            >
              {error}
            </div>
          )}
        </form>

        {/* Footer note */}
        <p style={{ fontSize: 12, color: '#9A9A9A', textAlign: 'center', marginTop: 28 }}>
          {t('login.footerNote')}
        </p>
      </div>

      <style>{`
        .spinner-dot {
          width: 6px;
          height: 6px;
          background: rgba(255,255,255,0.8);
          border-radius: 50%;
          animation: spinPulse 0.6s ease-in-out infinite;
        }
        @keyframes spinPulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

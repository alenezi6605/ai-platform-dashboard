import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Bot, MessageSquare, Brain, Settings, LogOut, X, Terminal,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { key: 'dashboard', icon: LayoutDashboard, route: '/dashboard', exact: true },
  { key: 'agents',    icon: Bot,             route: '/dashboard/agents' },
  { key: 'conversations', icon: MessageSquare, route: '/dashboard/conversations' },
  { key: 'memory',    icon: Brain,           route: '/dashboard/memory' },
  { key: 'claudeCode', icon: Terminal,        route: '/dashboard/claude-code' },
  { key: 'settings',  icon: Settings,        route: '/dashboard/settings' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { t, isRTL } = useLanguage();
  const { company, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="overlay"
          onClick={onClose}
          style={{ zIndex: 90 }}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          [isRTL ? 'right' : 'left']: 0,
          width: 'var(--sidebar-width)',
          height: '100vh',
          background: '#fff',
          borderRight: isRTL ? 'none' : '1px solid #E8E4DE',
          borderLeft: isRTL ? '1px solid #E8E4DE' : 'none',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          transform: isOpen ? 'translateX(0)' : (isRTL ? 'translateX(100%)' : 'translateX(-100%)'),
          transition: 'transform 0.25s ease-out',
          boxShadow: isOpen ? 'var(--shadow-xl)' : 'none',
        }}
        aria-label="Navigation sidebar"
      >
        {/* Header */}
        <div
          style={{
            height: 68,
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            borderBottom: '1px solid #E8E4DE',
            gap: 10,
            flexShrink: 0,
          }}
        >
          {/* Logo mark */}
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="#C19B4D" />
            <path d="M7 20V9l7 5 7-5v11M7 9l7 5 7-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#0E0E0E', letterSpacing: '-0.01em' }}>
            AI Platform
          </span>
          {/* Mobile close */}
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="sidebar-close-btn"
            style={{
              marginLeft: isRTL ? 0 : 'auto',
              marginRight: isRTL ? 'auto' : 0,
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'var(--radius-md)',
              color: '#6B6B6B',
            }}
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
          {NAV_ITEMS.map(({ key, icon: Icon, route }) => (
            <NavLink
              key={key}
              to={route}
              end={route === '/dashboard'}
              onClick={onClose}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                height: 40,
                padding: '10px 16px',
                borderRadius: 'var(--radius-md)',
                fontSize: 14,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#C19B4D' : '#6B6B6B',
                background: isActive ? '#F7F0E2' : 'transparent',
                borderLeft: (!isRTL && isActive) ? '3px solid #C19B4D' : (!isRTL ? '3px solid transparent' : 'none'),
                borderRight: (isRTL && isActive) ? '3px solid #C19B4D' : (isRTL ? '3px solid transparent' : 'none'),
                boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                textDecoration: 'none',
                marginBottom: 2,
                transition: 'background 0.15s ease, color 0.15s ease',
              })}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                if (!el.classList.contains('active')) {
                  el.style.background = '#F5F3EE';
                  el.style.color = '#0E0E0E';
                }
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                if (!el.classList.contains('active')) {
                  el.style.background = 'transparent';
                  el.style.color = '#6B6B6B';
                }
              }}
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              {t(`nav.${key}`)}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div
          style={{
            borderTop: '1px solid #E8E4DE',
            padding: '16px 20px',
            flexShrink: 0,
          }}
        >
          <p
            className="truncate"
            style={{ fontSize: 13, fontWeight: 600, color: '#0E0E0E', marginBottom: 2 }}
          >
            {company?.name || 'Company'}
          </p>
          <p style={{ fontSize: 11, color: '#9A9A9A', marginBottom: 10 }}>
            {t('nav.companyAdmin')}
          </p>
          <button
            onClick={handleSignOut}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 500,
              color: '#D94F4F',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
          >
            <LogOut size={14} strokeWidth={1.75} aria-hidden="true" />
            {t('nav.signOut')}
          </button>
        </div>
      </aside>

      <style>{`
        @media (min-width: 768px) {
          .sidebar-close-btn { display: none !important; }
        }
      `}</style>
    </>
  );
}

import { useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import { useLanguage } from '../../context/LanguageContext';

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isRTL } = useLanguage();

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content — offset by sidebar width on desktop */}
      <main
        className="main-content"
        style={{
          marginLeft: isRTL ? 0 : 'var(--sidebar-width)',
          marginRight: isRTL ? 'var(--sidebar-width)' : 0,
        }}
      >
        {/* Mobile hamburger */}
        <button
          className="hamburger-btn"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation"
          style={{
            position: 'fixed',
            top: 14,
            [isRTL ? 'right' : 'left']: 16,
            zIndex: 80,
            width: 32,
            height: 32,
            display: 'none',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--radius-md)',
            background: 'transparent',
            color: '#0E0E0E',
          }}
        >
          <Menu size={20} strokeWidth={1.75} />
        </button>

        {children}
      </main>

      <style>{`
        @media (max-width: 767px) {
          .main-content {
            margin-left: 0 !important;
            margin-right: 0 !important;
          }
          .hamburger-btn {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}

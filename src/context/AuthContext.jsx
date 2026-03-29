import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      setIsAuthenticated(true);
      // Company data will be fetched from API once that endpoint is wired
      // For now restore a minimal stub so dashboard renders
      const saved = localStorage.getItem('auth_company');
      if (saved) {
        try { setCompany(JSON.parse(saved)); } catch { /* ignore */ }
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // POST /api/auth/login — username field maps to the email input
    const response = await api.post('/api/auth/login', {
      Username: email,
      Password: password,
    });

    const { accessToken } = response.data?.data ?? response.data;
    if (!accessToken) return false;

    localStorage.setItem('auth_token', accessToken);

    const companyData = {
      id: null,
      name: 'Admin',
      role: 'admin',
      apiKey: null,
      tokenBudget: null,
    };
    localStorage.setItem('auth_company', JSON.stringify(companyData));

    setIsAuthenticated(true);
    setCompany(companyData);
    return true;
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_company');
    setIsAuthenticated(false);
    setCompany(null);
  };

  const updateCompany = (updates) => {
    setCompany((prev) => {
      const updated = { ...prev, ...updates };
      localStorage.setItem('auth_company', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, company, loading, login, logout, updateCompany }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

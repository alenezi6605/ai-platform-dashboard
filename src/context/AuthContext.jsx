import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Mock company data — TODO: wire to GET /api/v1/companies/:id
const MOCK_COMPANY = {
  id: 'comp_01J8XKZFP7MQ9WN3RTBV6DCEH2',
  name: 'Al-Noor Enterprises',
  role: 'admin',
  apiKey: 'sk-noor-a3f8d2c1b9e74a0f8d3c1b9e74a0f8d3',
  tokenBudget: { monthly: 5000000, used: 3120000, resetsOn: '2026-04-01' },
};

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      setIsAuthenticated(true);
      setCompany(MOCK_COMPANY);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // TODO: POST /api/v1/auth/login
    // Mock login — accept any credentials for demo
    await new Promise((r) => setTimeout(r, 1000));
    if (email && password) {
      const token = 'mock_token_' + Date.now();
      localStorage.setItem('auth_token', token);
      setIsAuthenticated(true);
      setCompany(MOCK_COMPANY);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setIsAuthenticated(false);
    setCompany(null);
  };

  const updateCompany = (updates) => {
    setCompany((prev) => ({ ...prev, ...updates }));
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

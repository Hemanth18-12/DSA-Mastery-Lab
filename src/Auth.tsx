import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from './api';
import { flushProgress, loadProgress, useStore } from './store';
import { useTheme } from './theme';
export type User = {
  id: string;
  name: string;
  email: string | null;
  avatarUrl: string | null;
  username: string | null;
  createdAt: string;
};
type AuthState = {
  user: User | null;
  loading: boolean;
  configured: boolean;
  missing: string[];
  error: string;
  expired: boolean;
  refresh: () => Promise<void>;
  signOut: (all?: boolean) => Promise<void>;
};
const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  configured: false,
  missing: [],
  error: '',
  expired: false,
  refresh: async () => {},
  signOut: async () => {},
});
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }: { children: ReactNode }) {
  const requestVersion = useRef(0);
  const { setTheme } = useTheme();
  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(true),
    [configured, setConfigured] = useState(false),
    [missing, setMissing] = useState<string[]>([]),
    [error, setError] = useState(''),
    [expired, setExpired] = useState(false);
  const refresh = async () => {
    const request = ++requestVersion.current;
    try {
      const data = await api<{
        user: User | null;
        configured: boolean;
        missing?: string[];
        expired?: boolean;
      }>('/auth/session');
      if (request !== requestVersion.current) return;
      setConfigured(data.configured);
      setMissing(data.missing ?? []);
      setExpired(data.expired ?? false);
      if (data.user) {
        if (useStore.getState().accountId !== data.user.id)
          await loadProgress(data.user.id, () => request === requestVersion.current);
        if (request !== requestVersion.current) return;
        setTheme(useStore.getState().profiles[0].theme);
        setUser(data.user);
      } else {
        setUser(null);
        useStore.getState().clear(true);
      }
      setError('');
    } catch (e) {
      if (request !== requestVersion.current) return;
      setError((e as Error).message);
      if (!useStore.getState().accountId) setUser(null);
    } finally {
      if (request === requestVersion.current) setLoading(false);
    }
  };
  useEffect(() => {
    void refresh();
    const expired = () => {
      requestVersion.current++;
      setExpired(true);
      setUser(null);
      useStore.getState().clear(true);
      setLoading(false);
    };
    window.addEventListener('dsa-session-expired', expired);
    const visible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', visible);
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 4 * 60000);
    return () => {
      window.removeEventListener('dsa-session-expired', expired);
      document.removeEventListener('visibilitychange', visible);
      clearInterval(interval);
    };
  }, []);
  const signOut = async (all = false) => {
    requestVersion.current++;
    await flushProgress();
    await api(all ? '/auth/logout-all' : '/auth/logout', { method: 'POST' });
    setUser(null);
    useStore.getState().clear();
    setExpired(false);
  };
  return (
    <AuthContext.Provider
      value={{ user, loading, configured, missing, error, expired, refresh, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function Protected({ children }: { children: ReactNode }) {
  const auth = useAuth(),
    location = useLocation();
  const onboard = useStore((s) => s.profiles[0].onboardingComplete);
  if (auth.loading)
    return (
      <div className="auth-loading" role="status">
        Opening your learning space…
      </div>
    );
  if (!auth.user)
    return (
      <Navigate
        replace
        to={`${auth.expired ? '/session-expired' : '/signin'}?returnTo=${encodeURIComponent(location.pathname + location.search)}`}
      />
    );
  if (!onboard && location.pathname !== '/onboarding') return <Navigate replace to="/onboarding" />;
  return children;
}

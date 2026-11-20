import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authApi, type LoginCredentials } from '../api/auth.api';
import type { ProfilUser, User, UserRole } from '../types/api.types';

interface AuthContextValue {
  user: User | null;
  profile: ProfilUser | null;
  role: UserRole | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ role: UserRole; user: User }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<ProfilUser | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function cleanupLegacyDemoStorage(): void {
  localStorage.removeItem('repo_demo_mode');
  localStorage.removeItem('repo_skripsi_demo_db_v2');
  const existingToken = localStorage.getItem('auth_token');
  if (existingToken && existingToken.startsWith('demo-sanctum-token-')) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_role');
    localStorage.removeItem('auth_user');
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  cleanupLegacyDemoStorage();

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('auth_token'));
  const [role, setRole] = useState<UserRole | null>(
    () => (localStorage.getItem('auth_role') as UserRole | null) || null
  );
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem('auth_user');
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState<ProfilUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const clearAuthStorage = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_role');
    localStorage.removeItem('auth_user');
    setToken(null);
    setRole(null);
    setUser(null);
    setProfile(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuthStorage();
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [clearAuthStorage]);

  const refreshProfile = useCallback(async (): Promise<ProfilUser | null> => {
    if (!localStorage.getItem('auth_token')) return null;
    try {
      const data = await authApi.getProfile();
      setProfile(data);
      if (data) {
        const updatedUser: User = {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
        };
        setUser(updatedUser);
        setRole(data.role);
        localStorage.setItem('auth_user', JSON.stringify(updatedUser));
        localStorage.setItem('auth_role', data.role);
      }
      return data;
    } catch {
      return null;
    }
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<{ role: UserRole; user: User }> => {
      setIsLoading(true);
      try {
        const res = await authApi.login(credentials);
        const { token: newToken, role: newRole, user: newUser } = res.data;

        localStorage.setItem('auth_token', newToken);
        localStorage.setItem('auth_role', newRole);
        localStorage.setItem('auth_user', JSON.stringify(newUser));

        setToken(newToken);
        setRole(newRole);
        setUser(newUser);

        return { role: newRole, user: newUser };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } catch {
      // Ignore logout network error and still clear local session
    } finally {
      clearAuthStorage();
      setIsLoading(false);
    }
  }, [clearAuthStorage]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      role,
      token,
      isAuthenticated: Boolean(token && role && user),
      isLoading,
      login,
      logout,
      refreshProfile,
    }),
    [user, profile, role, token, isLoading, login, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}

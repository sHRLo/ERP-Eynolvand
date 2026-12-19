"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  clearAuth,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  saveAuth,
  type StoredUser,
} from "../lib/auth-storage";
import {
  staffLogin,
  staffLogout,
  staffMe,
} from "../services/staff";

interface AuthContextValue {
  user: StoredUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = getStoredUser();
    const token = getAccessToken();
    if (stored && token) {
      setUser(stored);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (username: string, password: string) => {
      const tokens = await staffLogin({ username, password });

      // save tokens first so /me can use them
      const tempUser: StoredUser = {
        user_id: 0,
        username,
        first_name: null,
        last_name: null,
        role_code: null,
        role_name: null,
        is_superadmin: false,
        permissions: [],
      };
      saveAuth(
        tokens.access_token,
        tokens.refresh_token,
        tempUser,
      );

      try {
        const me = await staffMe();
        const storedUser: StoredUser = {
          user_id: me.user_id,
          username: me.username,
          first_name: me.first_name,
          last_name: me.last_name,
          role_code: me.role_code,
          role_name: me.role_name,
          is_superadmin: me.is_superadmin,
          permissions: me.permissions,
        };
        saveAuth(
          tokens.access_token,
          tokens.refresh_token,
          storedUser,
        );
        setUser(storedUser);
      } catch (err) {
        clearAuth();
        throw err;
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    const refresh = getRefreshToken();
    if (refresh) {
      try {
        await staffLogout(refresh);
      } catch {
        // ignore
      }
    }
    clearAuth();
    setUser(null);
    router.push("/login");
  }, [router]);

  const hasPermission = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (user.is_superadmin) return true;
      return user.permissions.includes(permission);
    },
    [user],
  );

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      logout,
      hasPermission,
    }),
    [user, isLoading, login, logout, hasPermission],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error(
      "useAuth must be used within AuthProvider",
    );
  }
  return ctx;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AUTH_STORAGE_KEY = "canteenhub_auth";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  roles: string[];
};

type AuthContextType = {
  token: string | null;
  user: AuthUser | null;
  isLoading: boolean;
  login: (token: string, user: AuthUser, rememberMe?: boolean) => void;
  updateUser: (updates: Partial<AuthUser>) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      // A session-only login takes priority over a remembered login.
      const savedAuth =
        sessionStorage.getItem(AUTH_STORAGE_KEY) ??
        localStorage.getItem(AUTH_STORAGE_KEY);

      if (savedAuth) {
        const parsed = JSON.parse(savedAuth);

        if (parsed.token && parsed.user) {
          setToken(parsed.token);
          setUser(parsed.user);
        } else {
          localStorage.removeItem(AUTH_STORAGE_KEY);
          sessionStorage.removeItem(AUTH_STORAGE_KEY);
        }
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(
    (newToken: string, newUser: AuthUser, rememberMe = true) => {
      const storage = rememberMe ? localStorage : sessionStorage;

      // Ensure only one saved session exists.
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);

      storage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          token: newToken,
          user: newUser,
        })
      );

      setToken(newToken);
      setUser(newUser);
    },
    []
  );

  const updateUser = useCallback((updates: Partial<AuthUser>) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;

      const updatedUser = {
        ...currentUser,
        ...updates,
      };

      const storage = sessionStorage.getItem(AUTH_STORAGE_KEY)
        ? sessionStorage
        : localStorage;

      const savedAuth = storage.getItem(AUTH_STORAGE_KEY);

      if (savedAuth) {
        try {
          const parsed = JSON.parse(savedAuth);

          storage.setItem(
            AUTH_STORAGE_KEY,
            JSON.stringify({
              ...parsed,
              user: updatedUser,
            })
          );
        } catch {
          // Keep the updated in-memory user if stored data is invalid.
        }
      }

      return updatedUser;
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isLoading,
      login,
      updateUser,
      logout,
    }),
    [token, user, isLoading, login, updateUser, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}

import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

export type AuthStatus = 'onboarding' | 'login' | 'authenticated';

interface AuthStoreValue {
  status: AuthStatus;
  completeOnboarding: () => void;
  loginWithGoogle: () => void;
  logout: () => void;
}

const AuthStoreContext = createContext<AuthStoreValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('onboarding');

  const value = useMemo<AuthStoreValue>(
    () => ({
      status,
      completeOnboarding: () => setStatus('login'),
      // Mocked — no real Google OAuth call yet (needs a Client ID from Google Cloud Console).
      loginWithGoogle: () => setStatus('authenticated'),
      logout: () => setStatus('login'),
    }),
    [status],
  );

  return <AuthStoreContext.Provider value={value}>{children}</AuthStoreContext.Provider>;
}

export function useAuthStore(): AuthStoreValue {
  const ctx = useContext(AuthStoreContext);
  if (!ctx) throw new Error('useAuthStore must be used within an AuthProvider');
  return ctx;
}

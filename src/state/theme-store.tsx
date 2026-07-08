import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeStoreValue {
  preference: ThemePreference;
  setPreference: (value: ThemePreference) => void;
}

const ThemeStoreContext = createContext<ThemeStoreValue | null>(null);

export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>('system');
  const value = useMemo(() => ({ preference, setPreference }), [preference]);

  return <ThemeStoreContext.Provider value={value}>{children}</ThemeStoreContext.Provider>;
}

export function useThemePreference(): ThemeStoreValue {
  const ctx = useContext(ThemeStoreContext);
  if (!ctx) throw new Error('useThemePreference must be used within a ThemePreferenceProvider');
  return ctx;
}

import { useColorScheme as useSystemColorScheme } from 'react-native';

import { useThemePreference } from '@/state/theme-store';

export function useColorScheme() {
  const { preference } = useThemePreference();
  const system = useSystemColorScheme();

  return preference === 'system' ? system : preference;
}

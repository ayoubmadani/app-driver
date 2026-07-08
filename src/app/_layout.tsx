import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { LoginView } from '@/components/login-view';
import { OnboardingView } from '@/components/onboarding-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuthStore } from '@/state/auth-store';
import { DriverProvider } from '@/state/driver-store';
import { LanguageProvider } from '@/state/language-store';
import { ThemePreferenceProvider } from '@/state/theme-store';

SplashScreen.preventAutoHideAsync();

function RootLayoutContent() {
  const colorScheme = useColorScheme();
  const { status } = useAuthStore();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      {status === 'onboarding' && <OnboardingView />}
      {status === 'login' && <LoginView />}
      {status === 'authenticated' && (
        <DriverProvider>
          <AppTabs />
        </DriverProvider>
      )}
    </ThemeProvider>
  );
}

export default function TabLayout() {
  return (
    <LanguageProvider>
      <ThemePreferenceProvider>
        <AuthProvider>
          <RootLayoutContent />
        </AuthProvider>
      </ThemePreferenceProvider>
    </LanguageProvider>
  );
}

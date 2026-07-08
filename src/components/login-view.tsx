import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/state/auth-store';

export function LoginView() {
  const { loginWithGoogle } = useAuthStore();
  const { t } = useTranslation();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.brand}>
          <ThemedText style={styles.logo}>🚴</ThemedText>
          <ThemedText type="title" style={styles.brandTitle}>
            Delever Driver
          </ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={styles.brandSubtitle}>
            {t('login.subtitle')}
          </ThemedText>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.googleButton} onPress={loginWithGoogle}>
            <View style={styles.googleMark}>
              <ThemedText type="smallBold" style={styles.googleMarkText}>
                G
              </ThemedText>
            </View>
            <ThemedText type="default" style={styles.googleButtonText}>
              {t('login.continueWithGoogle')}
            </ThemedText>
          </Pressable>
          <ThemedText type="small" themeColor="textSecondary" style={styles.demoNote}>
            {t('login.demoNote')}
          </ThemedText>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    justifyContent: 'space-between',
  },
  brand: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  logo: {
    fontSize: 64,
    lineHeight: 76,
  },
  brandTitle: {
    textAlign: 'center',
  },
  brandSubtitle: {
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.three,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
  },
  googleMark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
  },
  googleMarkText: {
    color: '#ffffff',
    fontSize: 12,
  },
  googleButtonText: {
    color: '#1a1a1a',
  },
  demoNote: {
    textAlign: 'center',
  },
});

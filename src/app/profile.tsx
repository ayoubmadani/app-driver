import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StatusBadge } from '@/components/status-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/state/auth-store';
import { useDriverStore } from '@/state/driver-store';
import { Language, useLanguage } from '@/state/language-store';
import { ThemePreference, useThemePreference } from '@/state/theme-store';

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function ThemeToggle() {
  const { preference, setPreference } = useThemePreference();
  const { t } = useTranslation();

  const themeOptions: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: t('profile.themeSystem') },
    { value: 'light', label: t('profile.themeLight') },
    { value: 'dark', label: t('profile.themeDark') },
  ];

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedText type="smallBold">{t('profile.appearance')}</ThemedText>
      <View style={styles.themeToggleRow}>
        {themeOptions.map((option) => {
          const active = preference === option.value;
          return (
            <Pressable key={option.value} style={styles.themeOption} onPress={() => setPreference(option.value)}>
              <ThemedView
                type={active ? 'backgroundSelected' : 'background'}
                style={styles.themeOptionInner}>
                <ThemedText type="small" themeColor={active ? 'text' : 'textSecondary'}>
                  {option.label}
                </ThemedText>
              </ThemedView>
            </Pressable>
          );
        })}
      </View>
    </ThemedView>
  );
}

const languageOptions: { value: Language; label: string }[] = [
  { value: 'fr', label: 'Français' },
  { value: 'ar', label: 'العربية' },
  { value: 'en', label: 'English' },
];

function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation();

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedText type="smallBold">{t('profile.language')}</ThemedText>
      <View style={styles.themeToggleRow}>
        {languageOptions.map((option) => {
          const active = language === option.value;
          return (
            <Pressable key={option.value} style={styles.themeOption} onPress={() => setLanguage(option.value)}>
              <ThemedView
                type={active ? 'backgroundSelected' : 'background'}
                style={styles.themeOptionInner}>
                <ThemedText type="small" themeColor={active ? 'text' : 'textSecondary'}>
                  {option.label}
                </ThemedText>
              </ThemedView>
            </Pressable>
          );
        })}
      </View>
    </ThemedView>
  );
}

export default function ProfileScreen() {
  const { driver } = useDriverStore();
  const { logout } = useAuthStore();
  const { t } = useTranslation();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            {driver.avatar_url ? (
              <Image source={{ uri: driver.avatar_url }} style={styles.avatar} />
            ) : (
              <ThemedView type="backgroundSelected" style={[styles.avatar, styles.avatarFallback]}>
                <ThemedText type="subtitle">{initials(driver.name)}</ThemedText>
              </ThemedView>
            )}
            <ThemedText type="subtitle">{driver.name}</ThemedText>
            <StatusBadge kind="driver" status={driver.status} />
          </View>

          <ThemedView type="backgroundElement" style={styles.card}>
            <View style={styles.row}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('profile.phone')}
              </ThemedText>
              <ThemedText type="default">{driver.phone}</ThemedText>
            </View>
            <View style={styles.row}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('profile.rating')}
              </ThemedText>
              <ThemedText type="default">★ {driver.rating.toFixed(1)}</ThemedText>
            </View>
            <View style={styles.row}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('profile.walletBalance')}
              </ThemedText>
              <ThemedText type="default">{driver.wallet_balance.toFixed(2)} MAD</ThemedText>
            </View>
          </ThemedView>

          <ThemeToggle />

          <LanguageToggle />

          <Pressable style={styles.logoutButton} onPress={logout}>
            <ThemedText type="default" style={styles.logoutButtonText}>
              {t('profile.logout')}
            </ThemedText>
          </Pressable>
        </ScrollView>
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
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.four,
  },
  header: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  themeToggleRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  themeOption: {
    flex: 1,
  },
  themeOptionInner: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  logoutButton: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d03b3b',
  },
  logoutButtonText: {
    color: '#d03b3b',
  },
});

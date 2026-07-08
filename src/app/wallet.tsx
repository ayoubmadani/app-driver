import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useDriverStore } from '@/state/driver-store';

const successColor = { light: '#006300', dark: '#0ca30c' };

const dateLocale: Record<string, string> = {
  fr: 'fr-FR',
  ar: 'ar-MA',
  en: 'en-US',
};

export default function WalletScreen() {
  const { driver, transactions } = useDriverStore();
  const scheme = useColorScheme();
  const { t, i18n } = useTranslation();
  const amountColor = successColor[scheme === 'dark' ? 'dark' : 'light'];

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <ThemedText type="subtitle">{t('wallet.title')}</ThemedText>

          <ThemedView type="backgroundElement" style={styles.balanceCard}>
            <ThemedText type="small" themeColor="textSecondary">
              {t('wallet.balanceLabel')}
            </ThemedText>
            <ThemedText type="title">{driver.wallet_balance.toFixed(2)} MAD</ThemedText>
          </ThemedView>

          <View style={styles.section}>
            <ThemedText type="smallBold">{t('wallet.historyTitle')}</ThemedText>
            {sorted.length === 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                {t('wallet.noTransactions')}
              </ThemedText>
            ) : (
              sorted.map((txn) => (
                <ThemedView key={txn.id} type="backgroundElement" style={styles.txnRow}>
                  <View style={styles.txnTextGroup}>
                    <ThemedText type="default" numberOfLines={1}>
                      {txn.label}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {new Date(txn.created_at).toLocaleString(dateLocale[i18n.language] ?? 'fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </ThemedText>
                  </View>
                  <ThemedText type="smallBold" style={{ color: amountColor }}>
                    +{txn.amount.toFixed(2)} MAD
                  </ThemedText>
                </ThemedView>
              ))
            )}
          </View>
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
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.four,
  },
  balanceCard: {
    borderRadius: Spacing.four,
    padding: Spacing.four,
    gap: Spacing.one,
  },
  section: {
    gap: Spacing.two,
  },
  txnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  txnTextGroup: {
    flexShrink: 1,
    gap: Spacing.half,
  },
});

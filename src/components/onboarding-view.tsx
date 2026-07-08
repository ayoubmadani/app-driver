import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/state/auth-store';

const slides = [
  { emoji: '📦', titleKey: 'onboarding.slide1Title', bodyKey: 'onboarding.slide1Body' },
  { emoji: '🛵', titleKey: 'onboarding.slide2Title', bodyKey: 'onboarding.slide2Body' },
  { emoji: '💰', titleKey: 'onboarding.slide3Title', bodyKey: 'onboarding.slide3Body' },
] as const;

export function OnboardingView() {
  const [index, setIndex] = useState(0);
  const { completeOnboarding } = useAuthStore();
  const { t } = useTranslation();
  const slide = slides[index];
  const isLast = index === slides.length - 1;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topRow}>
          <Pressable onPress={completeOnboarding}>
            <ThemedText type="small" themeColor="textSecondary">
              {t('onboarding.skip')}
            </ThemedText>
          </Pressable>
        </View>

        <View style={styles.content}>
          <ThemedText style={styles.emoji}>{slide.emoji}</ThemedText>
          <ThemedText type="title" style={styles.title}>
            {t(slide.titleKey)}
          </ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={styles.body}>
            {t(slide.bodyKey)}
          </ThemedText>
        </View>

        <View style={styles.dotsRow}>
          {slides.map((s, i) => (
            <View key={s.titleKey} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>

        <Pressable style={styles.nextButton} onPress={() => (isLast ? completeOnboarding() : setIndex(index + 1))}>
          <ThemedText type="default" style={styles.nextButtonText}>
            {isLast ? t('onboarding.start') : t('onboarding.next')}
          </ThemedText>
        </Pressable>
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
    paddingBottom: Spacing.four,
  },
  topRow: {
    alignItems: 'flex-end',
    paddingTop: Spacing.two,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  emoji: {
    fontSize: 64,
    lineHeight: 76,
  },
  title: {
    textAlign: 'center',
  },
  body: {
    textAlign: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(128,128,128,0.3)',
  },
  dotActive: {
    backgroundColor: '#2a78d6',
  },
  nextButton: {
    backgroundColor: '#2a78d6',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#ffffff',
  },
});

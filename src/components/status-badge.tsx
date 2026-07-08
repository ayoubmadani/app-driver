import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from './themed-text';

import { Colors, Spacing } from '@/constants/theme';
import { driverStatusColors, orderStatusColors } from '@/constants/status-colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DriverStatus, OrderStatus } from '@/types/domain';

type Props = { kind: 'order'; status: OrderStatus } | { kind: 'driver'; status: DriverStatus };

export function StatusBadge(props: Props) {
  const scheme = useColorScheme();
  const { t } = useTranslation();
  const mode = scheme === 'dark' ? 'dark' : 'light';
  const colors = props.kind === 'order' ? orderStatusColors[props.status] : driverStatusColors[props.status];

  return (
    <View style={[styles.pill, { backgroundColor: Colors[mode].backgroundElement }]}>
      <View style={[styles.dot, { backgroundColor: colors[mode] }]} />
      <ThemedText type="small">{t(`status.${props.status}`)}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.one,
    paddingVertical: Spacing.half,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.four,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});

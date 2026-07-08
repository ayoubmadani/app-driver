import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { StatusBadge } from './status-badge';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { RouteColors } from '@/constants/route-colors';
import { Spacing } from '@/constants/theme';
import { LatLng, useMultiRoute, useRoute } from '@/hooks/use-route';
import { formatDistance, formatDuration } from '@/lib/format-route';
import { Order } from '@/types/domain';

interface OrderCardProps {
  order: Order;
  onPress?: () => void;
  /** Driver's current position — when given, shows ETA/distance for both legs of the trip. */
  driverLocation?: LatLng;
}

function LegsEta({ driverLocation, order }: { driverLocation: LatLng; order: Order }) {
  const { t } = useTranslation();
  const pickups = order.packages.map((p) => ({ lat: p.lat, lng: p.lng }));
  const delivery = { lat: order.delivery_lat, lng: order.delivery_lng };
  const toPickup = useRoute(driverLocation, pickups[0]);
  const toDelivery = useMultiRoute([...pickups, delivery]);
  const showToPickup = order.status === 'pending' || order.status === 'accepted';

  return (
    <View style={styles.etaGroup}>
      {showToPickup && (
        <ThemedText type="smallBold">
          {t('orders.total')} : {formatDuration(toPickup.durationSeconds + toDelivery.durationSeconds)} •{' '}
          {formatDistance(toPickup.distanceMeters + toDelivery.distanceMeters)}
        </ThemedText>
      )}
      {showToPickup && (
        <ThemedText type="small" style={styles.toPickupText}>
          {t('orders.toPickup')} : {formatDuration(toPickup.durationSeconds)} •{' '}
          {formatDistance(toPickup.distanceMeters)}
        </ThemedText>
      )}
      <ThemedText type="small" style={styles.toDeliveryText}>
        {t('orders.toDelivery')} : {formatDuration(toDelivery.durationSeconds)} •{' '}
        {formatDistance(toDelivery.distanceMeters)}
      </ThemedText>
    </View>
  );
}

export function OrderCard({ order, onPress, driverLocation }: OrderCardProps) {
  const { t } = useTranslation();
  const showEta = driverLocation && order.status !== 'delivered' && order.status !== 'cancelled';

  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <ThemedView type="backgroundElement" style={[styles.card, pressed && styles.pressed]}>
          <View style={styles.headerRow}>
            <ThemedText type="smallBold">{t(`orderType.${order.order_type}`)}</ThemedText>
            <StatusBadge kind="order" status={order.status} />
          </View>

          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
            {order.packages[0].label}
            {order.packages.length > 1 ? ` (+${order.packages.length - 1})` : ''} → {order.delivery_label}
          </ThemedText>

          {showEta && <LegsEta driverLocation={driverLocation} order={order} />}

          <View style={styles.footerRow}>
            <ThemedText type="small" themeColor="textSecondary">
              {order.customer_name}
            </ThemedText>
            <ThemedText type="smallBold">{order.delivery_fee.toFixed(2)} MAD</ThemedText>
          </View>
        </ThemedView>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  pressed: {
    opacity: 0.7,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  etaGroup: {
    gap: Spacing.half,
  },
  toPickupText: {
    color: RouteColors.toPickup,
  },
  toDeliveryText: {
    color: RouteColors.toDelivery,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.one,
  },
});

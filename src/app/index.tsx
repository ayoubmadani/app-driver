import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeMap } from '@/components/home-map';
import { StatusBadge } from '@/components/status-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { RouteColors } from '@/constants/route-colors';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useMultiRoute, useRoute } from '@/hooks/use-route';
import { formatDistance, formatDuration } from '@/lib/format-route';
import { useDriverStore } from '@/state/driver-store';

export default function HomeScreen() {
  const { driver, isOnline, orders, toggleOnline } = useDriverStore();
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const pendingPackages = orders.filter((order) => order.status === 'pending' && order.driver_id === null);
  const driverLocation = { lat: driver.current_lat, lng: driver.current_lng };
  const selectedOrder = pendingPackages.find((order) => order.order_id === selectedId) ?? null;

  const pickups = selectedOrder
    ? selectedOrder.packages.map((p) => ({ lat: p.lat, lng: p.lng }))
    : [driverLocation];
  const delivery = selectedOrder
    ? { lat: selectedOrder.delivery_lat, lng: selectedOrder.delivery_lng }
    : driverLocation;
  const toPickupRoute = useRoute(driverLocation, pickups[0]);
  const toDeliveryRoute = useMultiRoute([...pickups, delivery]);

  const goToOrder = (orderId: string) =>
    router.push({ pathname: '/orders/[id]', params: { id: orderId } });

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.mapWrapper}>
          <HomeMap
            driverLocation={driverLocation}
            packages={pendingPackages
              .filter((order) => order.order_id !== selectedId)
              .map((order) => ({
                id: order.order_id,
                lat: order.packages[0].lat,
                lng: order.packages[0].lng,
                fee: order.delivery_fee,
              }))}
            selected={
              selectedOrder
                ? {
                    pickups,
                    delivery,
                    toPickupCoordinates: toPickupRoute.coordinates,
                    toDeliveryCoordinates: toDeliveryRoute.coordinates,
                  }
                : undefined
            }
            onSelectPackage={(id) => setSelectedId((current) => (current === id ? null : id))}
          />

          <ThemedView type="backgroundElement" style={styles.mapTopOverlay}>
            <View style={styles.greetingRow}>
              <View>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('home.greeting')}
                </ThemedText>
                <ThemedText type="subtitle">{driver.name.split(' ')[0]}</ThemedText>
              </View>
              <StatusBadge kind="driver" status={driver.status} />
            </View>

            <View style={styles.onlineRow}>
              <ThemedText type="smallBold">{isOnline ? t('home.online') : t('home.offline')}</ThemedText>
              <Switch value={isOnline} onValueChange={toggleOnline} />
            </View>
          </ThemedView>

          {selectedOrder && (
            <ThemedView type="backgroundElement" style={styles.selectionCard}>
              <View style={styles.selectionHeader}>
                <View style={styles.selectionEtaRow}>
                  <View style={styles.selectionTitleRow}>
                    <ThemedText type="smallBold">{selectedOrder.delivery_fee.toFixed(2)} MAD</ThemedText>
                    <ThemedText type="smallBold">
                      {t('orders.total')} : {formatDuration(toPickupRoute.durationSeconds + toDeliveryRoute.durationSeconds)} •{' '}
                      {formatDistance(toPickupRoute.distanceMeters + toDeliveryRoute.distanceMeters)}
                    </ThemedText>
                  </View>
                  <ThemedText type="small" style={styles.toPickupText}>
                    {t('orders.toPickup')} : {formatDuration(toPickupRoute.durationSeconds)} •{' '}
                    {formatDistance(toPickupRoute.distanceMeters)}
                  </ThemedText>
                  <ThemedText type="small" style={styles.toDeliveryText}>
                    {t('orders.toDelivery')} : {formatDuration(toDeliveryRoute.durationSeconds)} •{' '}
                    {formatDistance(toDeliveryRoute.distanceMeters)}
                  </ThemedText>
                </View>
                <Pressable style={styles.closeButton} onPress={() => setSelectedId(null)} hitSlop={8}>
                  <ThemedText type="small">✕</ThemedText>
                </Pressable>
              </View>

              <Pressable style={styles.detailsButton} onPress={() => goToOrder(selectedOrder.order_id)}>
                <ThemedText type="default" style={styles.detailsButtonText}>
                  {t('orders.viewDetails')}
                </ThemedText>
              </Pressable>
            </ThemedView>
          )}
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
  },
  mapWrapper: {
    flex: 1,
    width: '100%',
  },
  mapTopOverlay: {
    position: 'absolute',
    top: Spacing.three,
    left: Spacing.three,
    right: Spacing.three,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  onlineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectionCard: {
    position: 'absolute',
    bottom: BottomTabInset,
    left: Spacing.three,
    right: Spacing.three,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  selectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  selectionEtaRow: {
    flexShrink: 1,
    minHeight: 90,
    gap: Spacing.one,
  },
  selectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  toPickupText: {
    color: RouteColors.toPickup,
  },
  toDeliveryText: {
    color: RouteColors.toDelivery,
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(128,128,128,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsButton: {
    backgroundColor: '#2a78d6',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  detailsButtonText: {
    color: '#ffffff',
  },
});

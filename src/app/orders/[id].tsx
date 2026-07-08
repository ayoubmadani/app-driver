import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OrderMap } from '@/components/order-map';
import { StatusBadge } from '@/components/status-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { RouteColors } from '@/constants/route-colors';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useMultiRoute, useRoute } from '@/hooks/use-route';
import { useTheme } from '@/hooks/use-theme';
import { formatDistance, formatDuration } from '@/lib/format-route';
import { useDriverStore } from '@/state/driver-store';

function mapsUrl(lat: number, lng: number): `https://${string}` {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

interface StopEta {
  durationSeconds: number;
  distanceMeters: number;
  label: string;
}

interface StopCardProps {
  color: string;
  title: string;
  address: string;
  subtitle?: string | null;
  phone?: string | null;
  eta?: StopEta;
  lat: number;
  lng: number;
  dimmed?: boolean;
}

function StopCard({ color, title, address, subtitle, phone, eta, lat, lng, dimmed }: StopCardProps) {
  const { t } = useTranslation();
  return (
    <View
      style={StyleSheet.flatten([
        styles.pickupLabelCard,
        { backgroundColor: color },
        dimmed && styles.deliveryLabelDisabled,
      ])}>
      <ThemedText type="smallBold" style={styles.pickupLabelText}>
        {title}
      </ThemedText>
      <ThemedText type="small" style={styles.pickupLabelAddress}>
        {address}
      </ThemedText>
      {subtitle && (
        <ThemedText type="small" style={styles.pickupLabelAddress}>
          {subtitle}
        </ThemedText>
      )}
      <View style={styles.actionRow}>
        <Pressable style={styles.actionButton} onPress={() => Linking.openURL(mapsUrl(lat, lng))}>
          <ThemedText type="small" style={styles.actionButtonText}>
            {t('orders.openMap')}
          </ThemedText>
        </Pressable>
        {phone && (
          <Pressable style={styles.actionButton} onPress={() => Linking.openURL(`tel:${phone}`)}>
            <ThemedText type="small" style={styles.actionButtonText}>
              {t('orders.call')}
            </ThemedText>
          </Pressable>
        )}
      </View>
      {eta && (
        <ThemedText type="small" style={styles.pickupLabelEta}>
          {eta.label} : {formatDuration(eta.durationSeconds)} • {formatDistance(eta.distanceMeters)}
        </ThemedText>
      )}
    </View>
  );
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { driver, orders, acceptOrder, markPickedUp, completeOrder, cancelOrder } = useDriverStore();
  const theme = useTheme();
  const { t } = useTranslation();
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);

  const order = orders.find((item) => item.order_id === id);
  const packages = order?.packages ?? [];
  const firstPickup = { lat: packages[0]?.lat ?? 0, lng: packages[0]?.lng ?? 0 };
  const delivery = { lat: order?.delivery_lat ?? 0, lng: order?.delivery_lng ?? 0 };
  const driverLocation = { lat: driver.current_lat, lng: driver.current_lng };
  const toPickupRoute = useRoute(driverLocation, firstPickup);
  const pickupsToDeliveryRoute = useMultiRoute(
    packages.length > 0 ? [...packages.map((p) => ({ lat: p.lat, lng: p.lng })), delivery] : [firstPickup, delivery],
  );

  if (!order) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['bottom']}>
          <View style={styles.notFound}>
            <ThemedText type="default">{t('orders.notFound')}</ThemedText>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  const isMine = order.driver_id === driver.driver_id;
  const showToPickupLeg = order.status === 'pending' || order.status === 'accepted';
  const driverIsBusy = driver.status === 'busy' && !isMine;
  const hasMultiplePackages = order.packages.length > 1;
  const lastLeg = pickupsToDeliveryRoute.legs[order.packages.length - 1] ?? pickupsToDeliveryRoute;
  const showPhones = order.status !== 'pending';

  const handleConfirmDelivery = () => {
    const ok = completeOrder(order.order_id, otp.trim());
    if (!ok) {
      setOtpError(t('orders.otpErrorMessage'));
      return;
    }
    setOtpError(null);
    setOtp('');
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.headerRow}>
            <ThemedText type="subtitle">{t(`orderType.${order.order_type}`)}</ThemedText>
            <StatusBadge kind="order" status={order.status} />
          </View>

          {showToPickupLeg && (
            <ThemedText type="smallBold">
              {t('orders.total')} :{' '}
              {formatDuration(toPickupRoute.durationSeconds + pickupsToDeliveryRoute.durationSeconds)} •{' '}
              {formatDistance(toPickupRoute.distanceMeters + pickupsToDeliveryRoute.distanceMeters)}
            </ThemedText>
          )}

          <OrderMap
            pickups={order.packages.map((p) => ({ lat: p.lat, lng: p.lng }))}
            delivery={delivery}
            coordinates={pickupsToDeliveryRoute.coordinates}
            driverLocation={showToPickupLeg ? driverLocation : undefined}
            toPickupCoordinates={showToPickupLeg ? toPickupRoute.coordinates : undefined}
          />

          {order.packages.map((pkg, index) => {
            let eta: StopEta | undefined;
            if (showToPickupLeg) {
              if (index === 0) {
                eta = { ...toPickupRoute, label: t('orders.toPickup') };
              } else {
                const leg = pickupsToDeliveryRoute.legs[index - 1];
                eta = leg && {
                  ...leg,
                  label: `${t('orders.package')} ${index} → ${t('orders.package')} ${index + 1}`,
                };
              }
            }
            return (
              <StopCard
                key={pkg.id}
                color={RouteColors.toPickup}
                title={hasMultiplePackages ? `${t('orders.pickupTitle')} ${index + 1}/${order.packages.length}` : t('orders.pickupTitle')}
                address={pkg.label}
                subtitle={[pkg.merchant_name, pkg.items_description].filter(Boolean).join(' — ') || null}
                phone={showPhones ? pkg.contact_phone : null}
                eta={eta}
                lat={pkg.lat}
                lng={pkg.lng}
              />
            );
          })}

          <StopCard
            color={RouteColors.toDelivery}
            title={t('orders.deliveryTitle')}
            address={order.delivery_label}
            phone={showPhones ? order.customer_phone : null}
            eta={{ ...lastLeg, label: t('orders.toDelivery') }}
            lat={order.delivery_lat}
            lng={order.delivery_lng}
            dimmed={showToPickupLeg}
          />

          <ThemedView type="backgroundElement" style={styles.card}>
            <View style={styles.infoRow}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('orders.client')}
              </ThemedText>
              <ThemedText type="default">{order.customer_name}</ThemedText>
            </View>
            {showPhones && (
              <View style={styles.infoRow}>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('orders.phone')}
                </ThemedText>
                <ThemedText type="default">{order.customer_phone}</ThemedText>
              </View>
            )}
            <View style={styles.infoRow}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('orders.deliveryFee')}
              </ThemedText>
              <ThemedText type="smallBold">{order.delivery_fee.toFixed(2)} MAD</ThemedText>
            </View>
          </ThemedView>

          {order.status === 'pending' && !isMine && driverIsBusy && (
            <ThemedView type="backgroundElement" style={styles.busyNotice}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('orders.busyMessage')}
              </ThemedText>
            </ThemedView>
          )}

          {order.status === 'pending' && !isMine && !driverIsBusy && (
            <Pressable style={styles.primaryButton} onPress={() => acceptOrder(order.order_id)}>
              <ThemedText type="default" style={styles.primaryButtonText}>
                {t('orders.acceptButton')}
              </ThemedText>
            </Pressable>
          )}

          {order.status === 'accepted' && isMine && (
            <>
              <Pressable style={styles.primaryButton} onPress={() => markPickedUp(order.order_id)}>
                <ThemedText type="default" style={styles.primaryButtonText}>
                  {t('orders.pickedUpButton')}
                </ThemedText>
              </Pressable>
              <Pressable style={styles.cancelButton} onPress={() => cancelOrder(order.order_id)}>
                <ThemedText type="default" style={styles.cancelButtonText}>
                  {t('orders.cancelButton')}
                </ThemedText>
              </Pressable>
            </>
          )}

          {order.status === 'picked_up' && isMine && (
            <View style={styles.otpSection}>
              <ThemedText type="smallBold">{t('orders.otpTitle')}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {t('orders.otpSubtitle')}
              </ThemedText>
              <TextInput
                value={otp}
                onChangeText={(value) => {
                  setOtp(value);
                  setOtpError(null);
                }}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="000000"
                placeholderTextColor={theme.textSecondary}
                style={[styles.otpInput, { color: theme.text, backgroundColor: theme.backgroundSelected }]}
              />
              {otpError && (
                <ThemedText type="small" style={styles.errorText}>
                  {otpError}
                </ThemedText>
              )}
              <Pressable
                style={[styles.primaryButton, otp.length !== 6 && styles.primaryButtonDisabled]}
                disabled={otp.length !== 6}
                onPress={handleConfirmDelivery}>
                <ThemedText type="default" style={styles.primaryButtonText}>
                  {t('orders.confirmButton')}
                </ThemedText>
              </Pressable>
              <Pressable style={styles.cancelButton} onPress={() => cancelOrder(order.order_id)}>
                <ThemedText type="default" style={styles.cancelButtonText}>
                  {t('orders.cancelButton')}
                </ThemedText>
              </Pressable>
            </View>
          )}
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
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  headerRow: {
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  pickupLabelCard: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.half,
  },
  pickupLabelText: {
    color: '#ffffff',
  },
  pickupLabelAddress: {
    color: 'rgba(255, 255, 255, 0.75)',
  },
  pickupLabelEta: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '700',
  },
  deliveryLabelDisabled: {
    opacity: 0.4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignSelf: 'stretch',
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  primaryButton: {
    backgroundColor: '#2a78d6',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  busyNotice: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    color: '#ffffff',
  },
  cancelButton: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d03b3b',
  },
  cancelButtonText: {
    color: '#d03b3b',
  },
  otpSection: {
    gap: Spacing.two,
  },
  otpInput: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    fontSize: 24,
    letterSpacing: 8,
    textAlign: 'center',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: '#d03b3b',
  },
});

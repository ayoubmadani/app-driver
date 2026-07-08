import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OrderCard } from '@/components/order-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useDriverStore } from '@/state/driver-store';
import { Order } from '@/types/domain';

const statusRank: Record<Order['status'], number> = {
  accepted: 0,
  picked_up: 0,
  delivered: 1,
  cancelled: 2,
  pending: 3,
};

export default function OrdersScreen() {
  const { driver, orders } = useDriverStore();
  const router = useRouter();
  const { t } = useTranslation();

  const newRequests = orders.filter((order) => order.status === 'pending' && order.driver_id === null);
  const myOrders = orders
    .filter((order) => order.driver_id === driver.driver_id && order.status !== 'pending')
    .sort((a, b) => statusRank[a.status] - statusRank[b.status]);

  const goToOrder = (orderId: string) =>
    router.push({ pathname: '/orders/[id]', params: { id: orderId } });

  const driverLocation = { lat: driver.current_lat, lng: driver.current_lng };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.section}>
            <ThemedText type="smallBold">{t('orders.newRequests')}</ThemedText>
            {newRequests.length === 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                {t('orders.noNewRequests')}
              </ThemedText>
            ) : (
              newRequests.map((order) => (
                <OrderCard
                  key={order.order_id}
                  order={order}
                  onPress={() => goToOrder(order.order_id)}
                  driverLocation={driverLocation}
                />
              ))
            )}
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold">{t('orders.myOrders')}</ThemedText>
            {myOrders.length === 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                {t('orders.noMyOrders')}
              </ThemedText>
            ) : (
              myOrders.map((order) => (
                <OrderCard
                  key={order.order_id}
                  order={order}
                  onPress={() => goToOrder(order.order_id)}
                  driverLocation={driverLocation}
                />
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
  section: {
    gap: Spacing.two,
  },
});

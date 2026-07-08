import { ComponentType, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LatLng } from '@/hooks/use-route';
import { Spacing } from '@/constants/theme';

interface OrderMapProps {
  pickups: LatLng[];
  delivery: LatLng;
  coordinates: [number, number][];
  driverLocation?: LatLng;
  toPickupCoordinates?: [number, number][];
}

/**
 * Leaflet touches `window` at import time, which crashes Expo Router's
 * server-side static export (no DOM there). Loading it inside an effect
 * means the import only ever runs in the browser, after hydration.
 */
export function OrderMap(props: OrderMapProps) {
  const [Impl, setImpl] = useState<ComponentType<OrderMapProps> | null>(null);

  useEffect(() => {
    let active = true;
    import('./order-map-leaflet.web').then((mod) => {
      if (active) setImpl(() => mod.LeafletOrderMap);
    });
    return () => {
      active = false;
    };
  }, []);

  return <View style={styles.container}>{Impl && <Impl {...props} />}</View>;
}

const styles = StyleSheet.create({
  container: {
    height: 220,
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
});

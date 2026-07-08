import { ComponentType, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LatLng } from '@/hooks/use-route';

export interface PackagePin {
  id: string;
  lat: number;
  lng: number;
  fee: number;
}

export interface SelectedPackageRoute {
  pickups: LatLng[];
  delivery: LatLng;
  toPickupCoordinates: [number, number][];
  toDeliveryCoordinates: [number, number][];
}

interface HomeMapProps {
  driverLocation: LatLng;
  packages: PackagePin[];
  selected?: SelectedPackageRoute;
  onSelectPackage: (id: string) => void;
}

/**
 * Leaflet touches `window` at import time, which crashes Expo Router's
 * server-side static export (no DOM there). Loading it inside an effect
 * means the import only ever runs in the browser, after hydration.
 */
export function HomeMap(props: HomeMapProps) {
  const [Impl, setImpl] = useState<ComponentType<HomeMapProps> | null>(null);

  useEffect(() => {
    let active = true;
    import('./home-map-leaflet.web').then((mod) => {
      if (active) setImpl(() => mod.HomeMapLeaflet);
    });
    return () => {
      active = false;
    };
  }, []);

  return <View style={styles.container}>{Impl && <Impl {...props} />}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

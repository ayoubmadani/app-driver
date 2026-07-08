import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { MapTiles } from '@/constants/map-tiles';
import { RouteColors } from '@/constants/route-colors';
import { Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LatLng } from '@/hooks/use-route';

interface OrderMapProps {
  pickups: LatLng[];
  delivery: LatLng;
  coordinates: [number, number][];
  driverLocation?: LatLng;
  toPickupCoordinates?: [number, number][];
}

function buildHtml(
  { pickups, delivery, coordinates, driverLocation, toPickupCoordinates }: OrderMapProps,
  tileUrl: string,
) {
  const routeJson = JSON.stringify(coordinates);
  const toPickupJson = JSON.stringify(toPickupCoordinates ?? []);
  const pickupsJson = JSON.stringify(pickups);
  const allPoints = toPickupCoordinates ? [...toPickupCoordinates, ...coordinates] : coordinates;
  const boundsJson = JSON.stringify(allPoints);

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>html,body,#map{height:100%;margin:0;padding:0;}</style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var route = ${routeJson};
    var toPickupRoute = ${toPickupJson};
    var pickups = ${pickupsJson};
    var map = L.map('map', { zoomControl: false, attributionControl: false });
    L.tileLayer('${tileUrl}').addTo(map);
    if (toPickupRoute.length > 1) {
      L.polyline(toPickupRoute, { color: '${RouteColors.toPickup}', weight: 5, dashArray: '1 8' }).addTo(map);
    }
    L.polyline(route, { color: '${RouteColors.toDelivery}', weight: 5 }).addTo(map);
    function dot(color) {
      return L.divIcon({
        className: '',
        html: '<div style="width:16px;height:16px;border-radius:8px;background:' + color + ';border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
    }
    ${
      driverLocation
        ? `L.marker([${driverLocation.lat}, ${driverLocation.lng}], { icon: dot('${RouteColors.toDelivery}') }).addTo(map);`
        : ''
    }
    pickups.forEach(function (pickup) {
      L.marker([pickup.lat, pickup.lng], { icon: dot('#0ca30c') }).addTo(map);
    });
    L.marker([${delivery.lat}, ${delivery.lng}], { icon: dot('#d03b3b') }).addTo(map);
    map.fitBounds(${boundsJson}, { padding: [32, 32] });
  </script>
</body>
</html>`;
}

export function OrderMap(props: OrderMapProps) {
  const scheme = useColorScheme();
  const tiles = MapTiles[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <View style={styles.container}>
      <WebView originWhitelist={['*']} source={{ html: buildHtml(props, tiles.url) }} style={styles.webview} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 220,
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
  },
});

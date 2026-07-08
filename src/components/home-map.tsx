import { StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

import { MapTiles } from '@/constants/map-tiles';
import { RouteColors } from '@/constants/route-colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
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

function buildHtml(
  driverLocation: LatLng,
  packages: PackagePin[],
  selected: SelectedPackageRoute | undefined,
  tileUrl: string,
) {
  const packagesJson = JSON.stringify(packages);
  const selectedJson = JSON.stringify(selected ?? null);
  const controlsBottom = selected ? 270 : 96;

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html,body,#map{height:100%;margin:0;padding:0;}
    .map-controls{position:absolute;bottom:${controlsBottom}px;right:16px;z-index:1000;display:flex;flex-direction:column;align-items:flex-end;gap:8px;}
    .map-controls button{border:none;background:#ffffff;box-shadow:0 1px 4px rgba(0,0,0,0.3);cursor:pointer;color:#1a1a1a;}
    .find-me-btn{width:44px;height:44px;border-radius:22px;font-size:18px;}
    .zoom-group{display:flex;flex-direction:column;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.3);}
    .zoom-group button{width:44px;height:40px;font-size:20px;box-shadow:none;}
    .zoom-divider{height:1px;background:rgba(0,0,0,0.1);}
  </style>
</head>
<body>
  <div id="map"></div>
  <div class="map-controls">
    <button type="button" class="find-me-btn" onclick="findMe()" aria-label="Find me">📍</button>
    <div class="zoom-group">
      <button type="button" onclick="map.zoomIn()" aria-label="Zoom in">+</button>
      <div class="zoom-divider"></div>
      <button type="button" onclick="map.zoomOut()" aria-label="Zoom out">&minus;</button>
    </div>
  </div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var packages = ${packagesJson};
    var selected = ${selectedJson};
    var map = L.map('map', { zoomControl: false, attributionControl: false });
    L.tileLayer('${tileUrl}').addTo(map);
    function dot(color, size) {
      size = size || 16;
      return L.divIcon({
        className: '',
        html: '<div style="width:' + size + 'px;height:' + size + 'px;border-radius:' + (size / 2) + 'px;background:' + color + ';border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
    }
    function priceIcon(fee) {
      var label = fee.toFixed(2) + ' MAD';
      return L.divIcon({
        className: '',
        html: '<div style="display:flex;flex-direction:column;align-items:center;width:70px;">' +
          '<div style="background:#fab219;color:#1a1a1a;font-weight:700;font-size:11px;padding:3px 8px;border-radius:10px;box-shadow:0 1px 3px rgba(0,0,0,0.3);white-space:nowrap;margin-bottom:3px;">' + label + '</div>' +
          '<div style="width:16px;height:16px;border-radius:8px;background:#fab219;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4);"></div>' +
          '</div>',
        iconSize: [70, 41],
        iconAnchor: [35, 33],
      });
    }
    var points = [[${driverLocation.lat}, ${driverLocation.lng}]];
    if (selected) {
      L.polyline(selected.toPickupCoordinates, { color: '${RouteColors.toPickup}', weight: 5, dashArray: '1 8' }).addTo(map);
      L.polyline(selected.toDeliveryCoordinates, { color: '${RouteColors.toDelivery}', weight: 5 }).addTo(map);
      selected.pickups.forEach(function (pickup) {
        L.marker([pickup.lat, pickup.lng], { icon: dot('#0ca30c') }).addTo(map);
        points.push([pickup.lat, pickup.lng]);
      });
      L.marker([selected.delivery.lat, selected.delivery.lng], { icon: dot('#d03b3b') }).addTo(map);
      points.push([selected.delivery.lat, selected.delivery.lng]);
    }
    L.marker([${driverLocation.lat}, ${driverLocation.lng}], { icon: dot('${RouteColors.toDelivery}', 18) }).addTo(map);
    packages.forEach(function (pkg) {
      points.push([pkg.lat, pkg.lng]);
      var marker = L.marker([pkg.lat, pkg.lng], { icon: priceIcon(pkg.fee) }).addTo(map);
      marker.on('click', function () {
        window.ReactNativeWebView.postMessage(pkg.id);
      });
    });
    if (points.length > 1) {
      map.fitBounds(points, { padding: [48, 48] });
    } else {
      map.setView(points[0], 14);
    }
    function findMe() {
      map.setView([${driverLocation.lat}, ${driverLocation.lng}], 15);
    }
  </script>
</body>
</html>`;
}

export function HomeMap({ driverLocation, packages, selected, onSelectPackage }: HomeMapProps) {
  const scheme = useColorScheme();
  const tiles = MapTiles[scheme === 'dark' ? 'dark' : 'light'];

  const handleMessage = (event: WebViewMessageEvent) => {
    onSelectPackage(event.nativeEvent.data);
  };

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={['*']}
        source={{ html: buildHtml(driverLocation, packages, selected, tiles.url) }}
        onMessage={handleMessage}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
});

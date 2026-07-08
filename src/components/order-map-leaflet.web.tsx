import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';

import { MapTiles } from '@/constants/map-tiles';
import { RouteColors } from '@/constants/route-colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LatLng } from '@/hooks/use-route';

function dotIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="width:16px;height:16px;border-radius:8px;background:${color};border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const pickupIcon = dotIcon('#0ca30c');
const deliveryIcon = dotIcon('#d03b3b');
const driverIcon = dotIcon(RouteColors.toDelivery);

function FitBounds({ coordinates }: { coordinates: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (coordinates.length < 2) return;
    map.fitBounds(coordinates, { padding: [32, 32] });
  }, [map, coordinates]);

  return null;
}

interface OrderMapProps {
  pickups: LatLng[];
  delivery: LatLng;
  coordinates: [number, number][];
  driverLocation?: LatLng;
  toPickupCoordinates?: [number, number][];
}

export function LeafletOrderMap({
  pickups,
  delivery,
  coordinates,
  driverLocation,
  toPickupCoordinates,
}: OrderMapProps) {
  const allPoints = toPickupCoordinates ? [...toPickupCoordinates, ...coordinates] : coordinates;
  const scheme = useColorScheme();
  const tiles = MapTiles[scheme === 'dark' ? 'dark' : 'light'];
  const center = pickups[0] ?? delivery;

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={13}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={false}>
      <TileLayer attribution={tiles.attribution} url={tiles.url} />
      {toPickupCoordinates && (
        <Polyline
          positions={toPickupCoordinates}
          pathOptions={{ color: RouteColors.toPickup, weight: 5, dashArray: '1 8' }}
        />
      )}
      <Polyline positions={coordinates} pathOptions={{ color: RouteColors.toDelivery, weight: 5 }} />
      {driverLocation && <Marker position={[driverLocation.lat, driverLocation.lng]} icon={driverIcon} />}
      {pickups.map((pickup, index) => (
        <Marker key={`${pickup.lat},${pickup.lng},${index}`} position={[pickup.lat, pickup.lng]} icon={pickupIcon} />
      ))}
      <Marker position={[delivery.lat, delivery.lng]} icon={deliveryIcon} />
      <FitBounds coordinates={allPoints} />
    </MapContainer>
  );
}

import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import { CSSProperties, useEffect } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';

import { MapTiles } from '@/constants/map-tiles';
import { RouteColors } from '@/constants/route-colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LatLng } from '@/hooks/use-route';

function dotIcon(color: string, size = 16) {
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;border-radius:${size / 2}px;background:${color};border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function packagePriceIcon(fee: number) {
  const label = `${fee.toFixed(2)} MAD`;
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;flex-direction:column;align-items:center;width:70px;">
      <div style="background:#fab219;color:#1a1a1a;font-weight:700;font-size:11px;padding:3px 8px;border-radius:10px;box-shadow:0 1px 3px rgba(0,0,0,0.3);white-space:nowrap;margin-bottom:3px;">${label}</div>
      <div style="width:16px;height:16px;border-radius:8px;background:#fab219;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4);"></div>
    </div>`,
    iconSize: [70, 41],
    iconAnchor: [35, 33],
  });
}

const driverIcon = dotIcon(RouteColors.toDelivery, 18);
const pickupIcon = dotIcon('#0ca30c');
const deliveryIcon = dotIcon('#d03b3b');

function FitToPoints({ points }: { points: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }
    map.fitBounds(points, { padding: [48, 48] });
  }, [map, points]);

  return null;
}

const shadow = '0 1px 4px rgba(0,0,0,0.3)';

const controlsWrapperStyle: CSSProperties = {
  position: 'absolute',
  bottom: 96,
  right: 16,
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: 8,
};

const findMeButtonStyle: CSSProperties = {
  width: 44,
  height: 44,
  borderRadius: 22,
  border: 'none',
  background: '#ffffff',
  boxShadow: shadow,
  fontSize: 18,
  cursor: 'pointer',
};

const zoomGroupStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  borderRadius: 8,
  overflow: 'hidden',
  boxShadow: shadow,
};

const zoomButtonStyle: CSSProperties = {
  width: 44,
  height: 40,
  border: 'none',
  background: '#ffffff',
  fontSize: 20,
  lineHeight: '20px',
  color: '#1a1a1a',
  cursor: 'pointer',
};

const zoomDividerStyle: CSSProperties = {
  height: 1,
  background: 'rgba(0,0,0,0.1)',
};

function MapControls({ driverLocation, raised }: { driverLocation: LatLng; raised: boolean }) {
  const map = useMap();

  return (
    <div style={{ ...controlsWrapperStyle, bottom: raised ? 270 : 96 }}>
      <button
        type="button"
        onClick={() => map.setView([driverLocation.lat, driverLocation.lng], 15)}
        style={findMeButtonStyle}
        aria-label="Find me">
        📍
      </button>
      <div style={zoomGroupStyle}>
        <button type="button" onClick={() => map.zoomIn()} style={zoomButtonStyle} aria-label="Zoom in">
          +
        </button>
        <div style={zoomDividerStyle} />
        <button type="button" onClick={() => map.zoomOut()} style={zoomButtonStyle} aria-label="Zoom out">
          −
        </button>
      </div>
    </div>
  );
}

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

export function HomeMapLeaflet({ driverLocation, packages, selected, onSelectPackage }: HomeMapProps) {
  const scheme = useColorScheme();
  const tiles = MapTiles[scheme === 'dark' ? 'dark' : 'light'];
  const points: [number, number][] = [
    [driverLocation.lat, driverLocation.lng],
    ...packages.map((p): [number, number] => [p.lat, p.lng]),
    ...(selected
      ? ([
          ...selected.pickups.map((p): [number, number] => [p.lat, p.lng]),
          [selected.delivery.lat, selected.delivery.lng],
        ] as [number, number][])
      : []),
  ];

  return (
    <MapContainer
      center={[driverLocation.lat, driverLocation.lng]}
      zoom={13}
      zoomControl={false}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={false}>
      <TileLayer attribution={tiles.attribution} url={tiles.url} />

      {selected && (
        <>
          <Polyline
            positions={selected.toPickupCoordinates}
            pathOptions={{ color: RouteColors.toPickup, weight: 5, dashArray: '1 8' }}
          />
          <Polyline
            positions={selected.toDeliveryCoordinates}
            pathOptions={{ color: RouteColors.toDelivery, weight: 5 }}
          />
          {selected.pickups.map((pickup, index) => (
            <Marker key={`${pickup.lat},${pickup.lng},${index}`} position={[pickup.lat, pickup.lng]} icon={pickupIcon} />
          ))}
          <Marker position={[selected.delivery.lat, selected.delivery.lng]} icon={deliveryIcon} />
        </>
      )}

      <Marker position={[driverLocation.lat, driverLocation.lng]} icon={driverIcon} />
      {packages.map((pkg) => (
        <Marker
          key={pkg.id}
          position={[pkg.lat, pkg.lng]}
          icon={packagePriceIcon(pkg.fee)}
          eventHandlers={{ click: () => onSelectPackage(pkg.id) }}
        />
      ))}
      <FitToPoints points={points} />
      <MapControls driverLocation={driverLocation} raised={Boolean(selected)} />
    </MapContainer>
  );
}

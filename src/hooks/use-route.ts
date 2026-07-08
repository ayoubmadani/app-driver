import { useEffect, useState } from 'react';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface RouteLeg {
  distanceMeters: number;
  durationSeconds: number;
}

export interface RouteInfo {
  /** [lat, lng] pairs describing the road route through every waypoint, in order. */
  coordinates: [number, number][];
  distanceMeters: number;
  durationSeconds: number;
  /** Per-leg breakdown, one entry per consecutive waypoint pair. */
  legs: RouteLeg[];
}

const AVERAGE_CITY_SPEED_MPS = 25 / 3.6;

function haversineMeters(a: LatLng, b: LatLng) {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function straightLineRoute(waypoints: LatLng[]): RouteInfo {
  const legs: RouteLeg[] = [];
  let distanceMeters = 0;
  for (let i = 1; i < waypoints.length; i++) {
    const legDistance = haversineMeters(waypoints[i - 1], waypoints[i]);
    distanceMeters += legDistance;
    legs.push({ distanceMeters: legDistance, durationSeconds: legDistance / AVERAGE_CITY_SPEED_MPS });
  }
  return {
    coordinates: waypoints.map((w): [number, number] => [w.lat, w.lng]),
    distanceMeters,
    durationSeconds: distanceMeters / AVERAGE_CITY_SPEED_MPS,
    legs,
  };
}

/** Road route through an ordered list of 2+ waypoints (OSRM supports multi-stop routing natively). */
export function useMultiRoute(waypoints: LatLng[]): RouteInfo {
  const key = waypoints.map((w) => `${w.lat.toFixed(6)},${w.lng.toFixed(6)}`).join(';');
  const [route, setRoute] = useState<RouteInfo>(() => straightLineRoute(waypoints));

  useEffect(() => {
    let cancelled = false;
    setRoute(straightLineRoute(waypoints));

    async function fetchRoute() {
      try {
        const coordsParam = waypoints.map((w) => `${w.lng},${w.lat}`).join(';');
        const url = `https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson`;
        const response = await fetch(url);
        const data = await response.json();
        const leg = data?.routes?.[0];
        const points: [number, number][] | undefined = leg?.geometry?.coordinates?.map(
          ([lng, lat]: [number, number]): [number, number] => [lat, lng],
        );
        const legs: RouteLeg[] | undefined = leg?.legs?.map((l: { distance: number; duration: number }) => ({
          distanceMeters: l.distance,
          durationSeconds: l.duration,
        }));
        if (!cancelled && points && points.length > 1 && legs) {
          setRoute({ coordinates: points, distanceMeters: leg.distance, durationSeconds: leg.duration, legs });
        }
      } catch {
        // Falls back to the straight-line estimate already set as the initial state.
      }
    }

    fetchRoute();
    return () => {
      cancelled = true;
    };
    // key derives from waypoints' coordinates — re-fetches whenever any point actually moves.
  }, [key]);

  return route;
}

/** Road route between exactly two points. */
export function useRoute(pickup: LatLng, delivery: LatLng): RouteInfo {
  return useMultiRoute([pickup, delivery]);
}

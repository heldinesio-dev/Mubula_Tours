/**
 * MUBULA TOURS — GEO UTILITIES (@mubula/shared)
 * 
 * Cálculo de distâncias geodésicas (Haversine), descodificação de trajetos (Polyline)
 * e integração OSRM com estimativas de tráfego adaptadas às estradas de Angola (EN-100, EN-230).
 */

export function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Raio da Terra em km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.asin(Math.sqrt(a));
  return R * c;
}

export function decodePolyline(str: string): [number, number][] {
  let index = 0;
  let lat = 0;
  let lng = 0;
  const coordinates: [number, number][] = [];
  const changes = { latitude: 0, longitude: 0 };

  while (index < str.length) {
    for (const unit of ['latitude', 'longitude'] as const) {
      let result = 0;
      let shift = 0;
      let byte: number;

      do {
        byte = str.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      changes[unit] = result & 1 ? ~(result >> 1) : result >> 1;
    }

    lat += changes.latitude;
    lng += changes.longitude;

    coordinates.push([lng / 1e5, lat / 1e5]);
  }

  return coordinates;
}

export async function fetchOSRMRoute(
  startLng: number,
  startLat: number,
  endLng: number,
  endLat: number
): Promise<{ coordinates: [number, number][]; distanceKm: number; durationHours: number }> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('OSRM network error');
    const data = await response.json();

    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      return {
        coordinates: route.geometry.coordinates as [number, number][],
        distanceKm: route.distance / 1000,
        durationHours: route.duration / 3600
      };
    }
  } catch (err) {
    console.warn('OSRM request failed, using haversine direct route:', err);
  }

  // Fallback para linha direta com multiplicador de curvatura real para estradas de Angola (~1.25x)
  const straightDist = haversineDistance(startLat, startLng, endLat, endLng);
  const roadDist = straightDist * 1.25;
  const avgSpeed = 70; // 70 km/h velocidade média de autocarro nas estradas nacionais
  const duration = roadDist / avgSpeed;

  return {
    coordinates: [
      [startLng, startLat],
      [endLng, endLat]
    ],
    distanceKm: roadDist,
    durationHours: duration
  };
}

export function getBounds(coords: [number, number][]): [[number, number], [number, number]] {
  if (!coords.length) {
    return [
      [11, -18.5],
      [24.5, -4]
    ];
  }

  let minLng = coords[0][0];
  let maxLng = coords[0][0];
  let minLat = coords[0][1];
  let maxLat = coords[0][1];

  for (const c of coords) {
    minLng = Math.min(minLng, c[0]);
    maxLng = Math.max(maxLng, c[0]);
    minLat = Math.min(minLat, c[1]);
    maxLat = Math.max(maxLat, c[1]);
  }

  return [
    [minLng, minLat],
    [maxLng, maxLat]
  ];
}

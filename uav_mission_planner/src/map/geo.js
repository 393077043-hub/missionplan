const TILE_SIZE = 256;
const EARTH_RADIUS_KM = 6371;

export function latLonToWorld(position, zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const latRad = toRadians(position.lat);
  return {
    x: ((position.lon + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + Math.sin(latRad)) / (1 - Math.sin(latRad))) / (4 * Math.PI)) * scale
  };
}

export function worldToLatLon(point, zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const lon = (point.x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * point.y) / scale;
  const lat = toDegrees(Math.atan(Math.sinh(n)));
  return { lat, lon };
}

export function haversineKm(a, b) {
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function routeDistanceKm(waypoints) {
  let total = 0;
  for (let i = 1; i < waypoints.length; i += 1) {
    total += haversineKm(waypoints[i - 1], waypoints[i]);
  }
  return total;
}

function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

function toDegrees(radians) {
  return radians * 180 / Math.PI;
}

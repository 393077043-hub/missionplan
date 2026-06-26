import { latLonToWorld, worldToLatLon } from './geo.js';

export function createMapViewport({ center, zoom, width, height }) {
  return { center, zoom, width, height };
}

export function latLonToCanvas(position, viewport) {
  const centerWorld = latLonToWorld(viewport.center, viewport.zoom);
  const pointWorld = latLonToWorld(position, viewport.zoom);
  return {
    x: viewport.width / 2 + (pointWorld.x - centerWorld.x),
    y: viewport.height / 2 + (pointWorld.y - centerWorld.y)
  };
}

export function canvasToLatLon(point, viewport) {
  const centerWorld = latLonToWorld(viewport.center, viewport.zoom);
  return worldToLatLon({
    x: centerWorld.x + point.x - viewport.width / 2,
    y: centerWorld.y + point.y - viewport.height / 2
  }, viewport.zoom);
}

export function hitTestWaypoints(taskPackage, viewport, point, radiusPx = 8) {
  for (const route of taskPackage.routes) {
    for (const waypoint of route.waypoints) {
      const canvasPoint = latLonToCanvas(waypoint, viewport);
      const distance = Math.hypot(point.x - canvasPoint.x, point.y - canvasPoint.y);
      if (distance <= radiusPx) {
        return { routeId: route.id, waypointId: waypoint.id };
      }
    }
  }
  return null;
}

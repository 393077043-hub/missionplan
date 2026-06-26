import test from 'node:test';
import assert from 'node:assert/strict';
import { createMapViewport, latLonToCanvas, canvasToLatLon, hitTestWaypoints } from '../src/map/mapState.js';
import { createSampleTaskPackage } from '../src/domain/samples.js';

test('converts route waypoint coordinates to canvas and back', () => {
  const viewport = createMapViewport({ center: { lat: 24.8, lon: 122.1 }, zoom: 10, width: 960, height: 640 });
  const original = { lat: 24.8, lon: 122.1 };
  const point = latLonToCanvas(original, viewport);
  const restored = canvasToLatLon(point, viewport);
  assert.equal(Number(restored.lat.toFixed(4)), 24.8);
  assert.equal(Number(restored.lon.toFixed(4)), 122.1);
});

test('hit tests waypoints near a canvas point', () => {
  const { taskPackage } = createSampleTaskPackage();
  const viewport = createMapViewport({ center: { lat: 24.8, lon: 122.1 }, zoom: 10, width: 960, height: 640 });
  const waypoint = taskPackage.routes[0].waypoints[1];
  const point = latLonToCanvas(waypoint, viewport);
  const hit = hitTestWaypoints(taskPackage, viewport, { x: point.x + 2, y: point.y + 2 }, 8);
  assert.equal(hit.routeId, 'route_recon');
  assert.equal(hit.waypointId, 'wp_002');
});
